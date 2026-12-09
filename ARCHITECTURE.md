# FORMA architecture

This document describes the current implementation. For end-user setup, see [README.md](README.md). For Firebase configuration, see [CLOUD_SETUP.md](CLOUD_SETUP.md).

## 1. Application overview

FORMA is a browser-based application with a vanilla JavaScript frontend. It can run as a static site on GitHub Pages or locally with a small Python HTTP server and SQLite database.

```text
index.html
  ├── css/styles.css
  ├── js/analytics.js
  ├── js/sparky-exercise-catalog.js
  ├── js/app.js
  ├── js/exercise-encyclopedia-core.js
  ├── js/exercise-encyclopedia.js
  ├── js/feature-suite.js
  └── js/cloud-sync.js (ES module)
```

- `sparky-exercise-catalog.js` loads the static 1,908-record reference dataset and merges matching names, source IDs, media, and user overrides at display time. It does not add the full reference catalog to persistent app state.
- `app.js` owns the main UI, workout state, navigation, logging, routines, history, reports, and browser persistence. Logger and routine pickers resolve exercise definitions from the combined catalog while saved workouts continue to store their own exercise snapshots.
- `exercise-encyclopedia-core.js` provides compatible exercise metadata normalization, catalog filtering, and safe-deletion checks.
- `exercise-encyclopedia.js` adds the searchable Exercise Encyclopedia, optional muscle browser, detail/editor panels, favorites, archive/restore actions, glossary, legend, and movement guides. It renders integrated MP4 demonstrations, optional animated previews, credited media links, and the video-only filter. Personal catalog overrides are persisted through the existing cloud bridge.
- `exercise-encyclopedia-seed.js` idempotently merges three selected Workout.cool sample records into the existing catalog, enriching the original Face Pull entry without overwriting existing user notes or custom exercise data.
- `assets/exercise-muscle-map.svg` contains the adapted interactive front/back anatomy illustration. The Encyclopedia loads it as inline SVG so individual muscle groups can be clicked or keyboard-selected.
- `analytics.js` calculates range- and location-based training metrics from saved session data.
- `feature-suite.js` adds the training calendar, basic personal records, rest timer, sync-status indicator, analytics comparison panel, and downloadable report actions.
- `cloud-sync.js` initializes Firebase Authentication and Firestore when a valid web configuration is present.
- `server.py` provides the local HTTP API and SQLite persistence layer.
- `firestore.rules` limits cloud document access to the authenticated user's own UID.

The frontend state is stored under the browser local-storage key `forma-fitness-v1`.

## 5. Exercise encyclopedia and compatibility

The Exercise Encyclopedia extends the existing `exercises` array instead of introducing a second catalog. Existing fields (`id`, `name`, `muscle`, `equipment`, `location`, `type`, `measurement`, and `custom`) remain supported. Optional metadata includes `category`, `secondaryMuscles`, `aliases`, `movementType`, `difficulty`, `instructions`, `coachingCues`, `commonMistakes`, `regressions`, `progressions`, `videoUrl`, `media`, `favorite`, and `status`. SparkyFitness source IDs use the `sf-*` namespace; where a source name matches an existing FORMA exercise, the existing FORMA ID is used for logging and the SparkyFitness source ID is retained as reference metadata.

Legacy entries are interpreted at display time: `Strength` maps to Strength & Resistance, `Cardio` maps to Cardio & Conditioning, and `Stretching` maps to Mobility & Flexibility. Their original `type` and `muscle` values are not rewritten during migration. Archived entries remain in the catalog and synchronized state, but are excluded from normal exercise and routine pickers. Saved workout entries and existing routine snapshots remain intact. Permanent deletion is restricted to archived custom exercises with no workout, draft, or routine references.


The SparkyFitness reference data lives in `assets/sparky-exercises.json` and is loaded by `js/sparky-exercise-catalog.js`. The static file is read-only. Favorites, archives, and edits are saved only as user overrides in the existing `exercises` array, so the 1,908 reference records are not written to local storage, SQLite snapshots, or Firestore. The 36 media-backed canonical records reference upstream MP4, WebP, and thumbnail assets; the three media folders absent from the canonical export are not imported. Your Move videos carry per-exercise attribution, and all upstream license/third-party terms are recorded in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

The Workout.cool sample CSV contains three distinct sample entries, so it is used only to enrich Face Pull and add Barbell Alternating Reverse Lunges and Bench Hops. The anatomy SVG and sample metadata remain attributed under the upstream MIT License.

## 2. Runtime modes

### Published static site

The GitHub Pages deployment serves the static frontend. It does not run Python and does not have access to a server-side SQLite database.

In this mode:
1. The application loads its state from browser local storage.
2. The user can continue using the app without signing in.
3. When Firebase is configured and the user signs in with Google, the cloud module synchronizes the browser state with the signed-in user's Firestore collection.
4. Each browser keeps a local copy for normal app usage and offline access.

Without a successful Firebase sign-in, browser data remains local to that browser profile. Clearing browser site data can remove that local copy, so users should keep JSON backups.

### Local development server

Running `python run.py` starts the Python server on `127.0.0.1:8000` by default. The frontend detects `localhost` and `127.0.0.1` and uses the local `/api/state` endpoint.

The local request flow is:

```text
Browser
  ├── localStorage cache and recoverable draft
  └── GET /api/state
        └── Python HTTP server
              └── StateStore
                    ├── validates the submitted state
                    ├── writes SQLite records in a transaction
                    └── returns a compatible JSON snapshot

Browser changes
  └── debounced PUT /api/state
        └── validates and persists the updated snapshot
```

The first request initializes the database from the browser's current state if no saved SQLite snapshot exists. After initialization, the SQLite snapshot becomes the source of truth for the local app. Browser storage remains a cache and draft-recovery layer.

Firebase Cloud Sync is also loaded in local mode when the web configuration is valid. For local Google sign-in, the Firebase Authentication project must authorize the local hostname used in the browser.

## 3. Local persistence and database model

The local database is created at `../data/forma.sqlite3` by default, outside the repository directory. Override the location with `FORMA_DB_PATH`.

The SQLite store maintains normalized tables for frequently queried records and a version-compatible JSON snapshot for the existing frontend contract:

| Table | Purpose |
| --- | --- |
| `workouts` | One row per saved workout session |
| `exercises` | Built-in and custom exercise definitions |
| `workout_exercises` | Ordered exercises associated with a workout |
| `workout_sets` | Set-level weights, repetitions, time/distance values, and notes |
| `body_weight_entries` | Body-weight history |
| `app_settings` | Settings and draft payload |
| `app_state` | Full state snapshot used by the browser application |

Weekly routines are currently held in the version-compatible `app_state` snapshot rather than a separate normalized table.

State validation happens before the database replacement transaction. The server uses a transaction for snapshot and normalized-record updates so a failed validation or write does not intentionally replace the last valid state. The HTTP API also limits request bodies to 5 MB.

## 4. Firebase cloud data model

The cloud module uses the Firebase Web SDK and Google sign-in. It stores one Firestore document for each record under:

```text
users/{uid}/items/{itemId}
```

Supported item types are:
- `session`
- `exercise`
- `routine`
- `weight`
- `settings`
- `draft`

Each document contains a `type`, a `payload` map, and an `updatedAt` server timestamp. The web configuration in `js/firebase-config.js` contains public client identifiers. It is not an Admin SDK credential.

The client:
1. Checks that the required public configuration fields are present.
2. Initializes Firebase Authentication and Firestore.
3. Enables persistent Firestore browser caching where supported.
4. Listens to the signed-in user's items collection.
5. Merges local and cloud records during initial synchronization.
6. Sends document-level changes in batches and listens for later remote updates.

The first synchronization matches records by their IDs. Local records with a newer timestamp stored on the record may be preferred during the initial merge. During ongoing synchronization, unsynced local edits are preserved while remote snapshots are reconciled. The current approach is not a collaborative editing system: simultaneous edits to the same record on multiple devices can conflict. Avoid editing the same workout or other record on two devices at once.

The account ownership guard stores the linked Firebase UID in browser local storage. Signing out stops the listener but does not erase the app's browser cache. Use a personal device and a separate browser profile when separate people need separate local datasets.

Firestore authorization is enforced by [firestore.rules](firestore.rules). The rules require authentication, match the UID in the path to the signed-in user's UID, and reject unsupported document shapes. Do not replace these rules with public read/write access.

## 5. Analytics and feature calculations

Advanced analytics are calculated from saved workout sessions. The selected period can be 7 days, 30 days, 90 days, 6 months, 12 months, or a custom date range. The workout category can be All, Gym, Home, or Outdoor.

The calculations include:
- Workout count, training minutes, average session duration, and active training days
- Completed sets/entries, total repetitions, and unique exercise names
- External-load volume for completed repetition-based sets with a positive recorded weight
- Time- and distance-based activity
- Per-category comparisons and primary-muscle-tag distribution
- Daily, weekly, or monthly activity trends depending on the selected period

Unweighted exercises are not assigned artificial load values. Skipped exercises and blank or invalid entries are excluded from analytics. The main Progress page also displays a body-weight trend using the user's saved measurements.

The Personal Records page is a basic history view. It reports the highest logged weight and highest repetitions in one set for repetition-based exercises. It does not calculate estimated one-rep max scores or time/distance records. Historical records should be treated as a summary of logged data, not as training targets.

The rest timer runs in the browser. Notifications require browser permission, and vibration depends on device/browser support.

## 6. Reports and external libraries

The Reports page renders a monthly preview and includes browser print and spreadsheet export options. The feature suite also adds direct PDF and `.xlsx` download buttons. Those direct download actions load jsPDF and SheetJS from jsDelivr at runtime, so they require an internet connection. If the CDN is unavailable, use the browser print flow or try the export again when connected.

Report values are generated from saved app state. Estimated calories are approximate and should not be interpreted as measured energy expenditure.

## 7. Security and operational boundaries

- The Python server is a local development server. It binds to `127.0.0.1` by default and is not hardened for public deployment.
- Do not change the bind host to a public network interface or expose the local API to the internet without adding an appropriate production security model.
- Keep Firestore Security Rules UID-scoped. Client-side Firebase configuration is public, but service-account keys and Admin SDK credentials must never be placed in the frontend repository.
- Browser local storage is not erased when the user signs out of Firebase. Do not use shared browser profiles for different people's private workout datasets.
- Keep periodic JSON backups. Cloud synchronization is not a backup strategy and does not protect against every accidental edit or deletion.
- The app does not implement conflict-free collaborative editing.

## 8. Verification

Run the Python tests:

```bash
python -m unittest discover -s tests -v
```

Run the JavaScript tests:

```bash
node --test tests/analytics.test.js tests/feature-suite.test.js
```

Run syntax checks:

```bash
node --check js/app.js
node --check js/analytics.js
node --check js/feature-suite.js
node --input-type=module --check < js/cloud-sync.js
```

The test suite includes backend persistence and validation tests, frontend time and membership calculations, cloud-sync wiring/security checks, analytics calculations, and feature-suite integration checks. These automated checks do not replace manual testing in the target browsers and devices.

## 9. Installability and offline app shell

The GitHub Pages frontend is installable through `manifest.webmanifest`. The service worker in `sw.js` caches the same-origin application shell and static exercise reference catalog after installation. App navigation uses a network-first strategy with a cached `index.html` fallback; same-origin static assets use a cache-first response with background refresh.

The worker deliberately ignores requests outside the FORMA deployment scope, cross-origin Firebase/CDN requests, and local `/api/` requests. It does not cache workout records or Firestore responses. Workout data remains in the existing browser storage and Firestore flows, so an offline session can be recorded locally and synchronized when connectivity returns. Users should continue to keep JSON backups.
