# Firebase Cloud Sync setup

FORMA uses Firebase Authentication with Google sign-in and Cloud Firestore for optional cross-device synchronization. The published GitHub Pages site remains a static frontend; Firebase provides the remote data store.

This guide is intended for a new Firebase project, a fork, or a replacement configuration. The current FORMA repository already contains a Firebase Web App configuration in `js/firebase-config.js`. If you are using this repository's existing project, do not replace its configuration with values from an unrelated Firebase project.

## Before you begin

- A Firebase project with a registered Web App
- Google sign-in enabled in Firebase Authentication
- A Cloud Firestore database
- The Firestore rules from this repository
- The public Web App configuration for the matching Firebase project

Firebase's free-plan quotas and billing terms can change. Review the current [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) and [Firestore quotas](https://firebase.google.com/docs/firestore/quotas) before enabling the service. Do not rely on an old quota estimate.

## 1. Create or select a Firebase project

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Create a project or select the project intended for FORMA.
3. Open **Project settings** and register a Web App, for example, `FORMA Web`.
4. Copy the Web App configuration from **Your apps → SDK setup and configuration**.

The Web App configuration contains public client identifiers. It is safe for a browser application when Firestore Security Rules are correctly configured. It is not a substitute for security rules.

## 2. Enable Google sign-in

1. Open **Authentication → Sign-in method** or **Sign-in providers**.
2. Enable the **Google** provider and save the changes.
3. Open the Authentication settings and locate **Authorized domains**.
4. Add the hostname used by your FORMA deployment:
   - `prottoynishan11.github.io` for the published site
   - `localhost` for local development when using that hostname
   - Add `127.0.0.1` as well if you sign in through that address and the Firebase Console allows it

Use the exact host shown in the browser's address bar. Do not include a URL scheme or path in the authorized domain entry.

## 3. Create Cloud Firestore

1. Open **Firestore Database** and create a database.
2. Choose production mode.
3. Select a region appropriate for your users. The database location generally cannot be changed after creation, so review the available regions before confirming.
4. Open the **Rules** tab.
5. Replace the rules with the complete contents of [firestore.rules](firestore.rules), then publish.

The rules allow an authenticated user to read and change documents only beneath their own `users/{uid}/items` path. They also validate the allowed fields and item types.

**Do not use public rules**, such as `allow read, write: if true`.

## 4. Configure the web app

Open `js/firebase-config.js` and set the four public fields from the matching Firebase Web App:

- `apiKey`
- `authDomain`
- `projectId`
- `appId`

The application checks these fields before attempting Firebase initialization. A missing value or a value containing a setup placeholder leaves cloud sync disabled.

Do not add any of the following to this file or the repository:
- Firebase service-account JSON
- Admin SDK credentials
- Private keys
- OAuth client secrets
- Google account passwords

Commit the public Web App configuration for the site that you control. When using a fork, configure your own Firebase project rather than sharing another project's database.

## 5. Sign in on the first device

1. Open the published FORMA website or your local FORMA instance.
2. Open **Settings & backup → Cloud sync**.
3. Choose **Continue with Google**.
4. Sign in with the account you intend to use on your other devices.
5. Keep the page open until the status reports **Synced**.
6. Check that your workouts, exercises, routines, body-weight history, settings, and draft are present.

During the first synchronization, FORMA reconciles local records with cloud records by record ID. Keep a JSON backup before connecting an existing browser dataset to a cloud account.

## 6. Connect another device

1. Open the same FORMA deployment on the second device.
2. Sign in with the same Google account.
3. Wait for the sync status to report **Synced**.
4. Confirm that a recent workout or routine is visible on both devices.

Firestore listeners deliver updates while devices are connected. Persistent browser caching is enabled where supported, and pending changes can be sent after a connection is restored.

## How the data is organized

FORMA stores separate Firestore documents beneath:

```text
users/{uid}/items/{itemId}
```

Document types include workouts, exercises, routines, body-weight records, profile settings, and the current workout draft. Firestore Security Rules check that the signed-in UID matches the UID in the document path.

Each browser also keeps a local copy. Signing out stops cloud synchronization but does not delete that browser's local data. Use a personal device and a separate browser profile when different people need separate datasets.

## Important synchronization limits

- Cloud sync is intended to keep one person's records available across their devices. It is not a collaborative editing system.
- Avoid editing the same workout or other record on two devices at the same time. Concurrent changes to the same record can conflict.
- A cloud deletion or accidental edit can synchronize to another device. Keep periodic JSON backups.
- A browser that has not signed in cannot access the cloud copy. Its unsynchronized changes remain in that browser until the same account is connected.
- Cloud sync requires an internet connection for initial setup and remote updates. The local browser copy remains available while offline.

## Troubleshooting

| Message or symptom | What to check |
| --- | --- |
| **Setup required** | Confirm all four public fields in `js/firebase-config.js` are filled in for the intended Firebase Web App. |
| **auth/unauthorized-domain** | Add the exact browser hostname to Firebase Authentication's authorized domains. |
| **permission-denied** | Confirm that the published Firestore rules match this repository's `firestore.rules` and that the user is signed in. |
| **Sync error** | Check the browser console, network connection, Firebase project selection, and Firestore rules. |
| **Account mismatch** | The browser is linked to another Firebase UID. Sign back into that account or use a separate browser profile. |
| **Changes are not appearing** | Check that both devices use the same Google account and that each device reports **Synced**. Keep the app open while pending changes are sent. |

For additional context on the storage model and synchronization behaviour, see [ARCHITECTURE.md](ARCHITECTURE.md).