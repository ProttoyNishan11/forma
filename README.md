# FORMA

**A personal workout tracker for planning training, recording sessions, and reviewing progress.**

[![Open FORMA](https://img.shields.io/badge/Open-FORMA-0f568a?style=flat-square)](https://prottoynishan11.github.io/forma/)
[![Tests](https://github.com/ProttoyNishan11/forma/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/ProttoyNishan11/forma/actions/workflows/tests.yml)

FORMA is a responsive web application for tracking Home, Gym, and Outdoor workouts. It includes guided workout logging, weekly routines, progress charts, advanced analytics, personal records, a training calendar, rest timing, reports, and data backup tools.

[![Architecture diagram of prottoynishan11/forma](https://gitdiagram.com/prottoynishan11/forma/diagram.png)](https://gitdiagram.com/prottoynishan11/forma?utm_source=readme&utm_medium=picture)
[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/prottoynishan11/forma?utm_source=readme&utm_medium=badge)

**Live application:** https://prottoynishan11.github.io/forma/

## Features

- Choose a Light, Dark, or System appearance theme in Settings. The selected theme is applied immediately, saved with profile preferences, and included in JSON backups and cloud sync.

- Use the refreshed FORMA visual system: a calm blue-and-slate interface, the original FORMA app mark, consistent page surfaces, responsive weekly planning, and clearer keyboard focus states.

### Training
- Record workout date, location, session name, start and end times, duration, body weight, notes, exercises, and set-by-set results.
- Track repetition-based, time-based, and distance-based exercises.
- Browse the Exercise Encyclopedia with alternative-name search, category, muscle, equipment, location, status, and favorites filters.
- Explore the detailed front/back interactive muscle illustration adapted from Workout.cool. Its 13 selectable regions work with keyboard controls and the catalog's muscle filters.
- Explore the front and back muscle browser, exercise details, difficulty, instructions, coaching cues, variations, and available video or animated demonstrations.
- Use the built-in training glossary, library legend, and movement guides.
- Add and edit exercises, mark favorites, and archive or restore entries. Archived exercises are excluded from new workout and routine selection; historical workout and routine snapshots are retained.
- Create multiple weekly routines, import or export plans, and start a routine in the guided logger.
- Mark planned exercises as skipped and record the work actually completed.

### Progress and planning
- Review workout history, monthly summaries, and body-weight trends.
- Filter advanced analytics by date range and workout category: All, Gym, Home, or Outdoor.
- Explore training time, completed sets and entries, repetitions, external-load volume, activity trends, workout-type comparisons, muscle-group distribution, and time- or distance-based activity.
- Review basic personal records calculated from completed repetition-based sets.
- Use the training calendar to compare saved workouts with scheduled routine days.
- Run a rest timer with optional browser notifications and vibration where supported.

### Reports and data
- Preview monthly reports and filter them by workout category.
- Print a report or use the browser's Save as PDF option.
- Download PDF and .xlsx reports. These download buttons load their export libraries from a public CDN and require an internet connection.
- Export a full JSON backup and restore it later.
- Export and import weekly routines separately in JSON or CSV format.

Calorie values are estimates, not measurements. External-load volume is calculated from logged weight multiplied by repetitions and excludes unweighted exercises.

### Exercise Encyclopedia catalog and demonstrations

FORMA includes a static reference catalog of **1,908 exercises** from the [SparkyFitness Exercise Library](https://github.com/CodeWithCJ/SparkyFitnessExerciseLibrary), with names, alternative names, primary and secondary muscles, equipment, difficulty, instructions, and coaching cues. The catalog is kept separate from personal exercises and Firestore sync. Only a user's explicit favorites or edits to imported entries are stored as personal overrides.

The Encyclopedia keeps FORMA's interactive muscle map and adds a built-in MP4 player, animated WebP previews, thumbnails, media attribution, and a **Video demonstrations only** filter. In the supplied archive, 39 folders contain media; three folders are not part of the canonical export, so media is attached only to verified catalog records. The imported catalog currently includes 36 matching video demonstrations and 35 animated previews. Media is referenced from the upstream repository rather than copied into this repository.

FORMA also retains the selected Workout.cool sample records: Barbell Alternating Reverse Lunges, Bench Hops, and added instructions/aliases for the existing Face Pull entry. Existing exercise IDs, custom exercises, workout snapshots, and routine snapshots are preserved. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the permission note and upstream/third-party license terms.

## Install FORMA and use it offline

FORMA can be installed as a web app without an app-store account or subscription.

- **iPhone:** Open the live site in Safari, tap **Share**, choose **Add to Home Screen**, then tap **Add**.
- **Android:** Open the live site in Chrome, open the browser menu, and choose **Install app** or **Add to Home screen**.
- **Desktop:** In a supported browser, use its install control in the address bar or browser menu.

After the first successful online load, FORMA caches its app shell and exercise reference catalog. The workout interface can then reopen offline, and new records remain in that browser's local storage until the internet connection returns. Firebase cloud synchronization still requires an internet connection. Offline caching is not a replacement for regular JSON backups.

## How FORMA stores data

FORMA supports two ways to run the application.

| Mode | Where it runs | Storage |
| --- | --- | --- |
| Published website | GitHub Pages | Installable PWA, offline app-shell cache, browser storage, and optional Firebase Authentication and Cloud Firestore synchronization |
| Local development | Python server on your computer | SQLite database plus a browser cache; optional Firebase sync can also be enabled |

The published GitHub Pages site is a static website. GitHub Pages does not run the Python server or provide a SQLite database. When using the published site, data is stored in that browser until cloud sync is configured and you sign in. Use the same Google account on each device to synchronize records.

The local Python server stores saved records in SQLite. Its default database path is `../data/forma.sqlite3`, outside the repository's website directory. The browser cache supports drafts and recovery if the local database is temporarily unavailable.

## Run locally

### Requirements
- Python 3.10 or newer
- A current version of Chrome, Edge, Firefox, or Safari
- Node.js 20 or newer only if you want to run the JavaScript tests and syntax checks

FORMA's local backend uses Python's standard library. No third-party Python packages are required.

### Windows

1. Clone or download this repository.
2. Open the project folder in VS Code or PowerShell.
3. Start the local server:

   ```powershell
   py run.py
   ```

   You can use `python run.py` if the Python launcher is unavailable.

4. Open http://127.0.0.1:8000 in your browser.
5. Keep the terminal open while using FORMA. Press `Ctrl+C` to stop the server.

### macOS and Linux

From the project directory, run:

```bash
python3 run.py
```

Then open http://127.0.0.1:8000.

### Configuration

The local server reads these optional environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `FORMA_HOST` | `127.0.0.1` | Local server bind address |
| `FORMA_PORT` | `8000` | HTTP port |
| `FORMA_DB_PATH` | `../data/forma.sqlite3` | SQLite database path |

For example, to use port 8001:

**Windows PowerShell**
```powershell
$env:FORMA_PORT = "8001"
py run.py
```

**macOS and Linux**
```bash
FORMA_PORT=8001 python3 run.py
```

The local server is intended for use on your own computer. Do not bind it to a public network interface or expose it directly to the internet.

## Cloud synchronization

This repository includes Firebase Cloud Sync using Google sign-in and Cloud Firestore. The current repository contains a Firebase Web App configuration; a fork or a separate deployment must use its own Firebase project configuration.

To configure a Firebase project, publish the rules in `firestore.rules`, enable Google sign-in, and follow [CLOUD_SETUP.md](CLOUD_SETUP.md). The Firestore rules restrict each signed-in account to the documents under its own user ID.

Cloud sync is optional. Without a configured Firebase project and a signed-in account, the app continues to use the available local browser or SQLite storage mode.

**Important:** Firebase Web App configuration values are public identifiers. They are not passwords. Never commit Firebase service-account files, Admin SDK credentials, private keys, or account passwords. Keep the Firestore Security Rules in place.

See [CLOUD_SETUP.md](CLOUD_SETUP.md) for setup, account behaviour, and troubleshooting.

## Backups and privacy

- Use **Settings & backup** to download a full JSON backup regularly.
- Restoring a backup replaces the current app records. Download a backup of the destination data before restoring.
- Routine CSV/JSON imports are for training plans. Use the full JSON restore option to migrate workout history and settings.
- Keep backup files and SQLite databases outside the public repository.
- Signing out of Firebase does not erase the browser's local cache. Use a personal, trusted device and a separate browser profile when different people need separate local data.
- If the local SQLite database is unavailable, the browser cache is retained and the app retries the local connection.

## Tests

Run the Python regression suite from the repository root:

```bash
python -m unittest discover -s tests -v
```

Run the JavaScript tests with Node.js:

```bash
node --test tests/analytics.test.js tests/feature-suite.test.js tests/exercise-encyclopedia.test.js tests/sparky-exercise-catalog.test.js
```

Run JavaScript syntax checks:

```bash
node --check js/app.js
node --check js/analytics.js
node --check js/feature-suite.js
node --input-type=module --check < js/cloud-sync.js
```

GitHub Actions runs the Python suite, JavaScript tests, and syntax checks on pushes to `main` and feature branches, and on pull requests targeting `main`.

## Project structure

```text
.
├── .github/workflows/
│   └── tests.yml             # Automated test and syntax-check workflow
├── css/
│   └── styles.css            # Theme, layout, and responsive styles
├── js/
│   ├── analytics.js          # Analytics calculations
│   ├── app.js                # Main interface, state, and workout logic
│   ├── cloud-sync.js         # Firebase Authentication and Firestore sync
│   ├── feature-suite.js      # Calendar, records, rest timer, and report exports
│   └── firebase-config.js    # Public Firebase Web App configuration
├── tests/
│   ├── analytics.test.js
│   ├── feature-suite.test.js
│   ├── test_cloud_sync.py
│   ├── test_frontend_time.py
│   └── test_server.py
├── ARCHITECTURE.md           # Application design and storage flows
├── CLOUD_SETUP.md            # Firebase setup and troubleshooting
├── firestore.rules           # User-scoped Firestore security rules
├── index.html                # Application entry point
├── run.py                    # Local development server launcher
└── server.py                 # HTTP API and SQLite persistence
```

## Security and project status

The Python server is a local development server, not a production hosting backend. It binds to `127.0.0.1` by default and does not provide public-facing authentication, HTTPS, or production access controls. Do not expose it directly to the internet.

The Firebase web configuration is intentionally client-side. Data access is controlled by Firestore Security Rules, so those rules must remain restricted to the authenticated user's UID.

The repository currently has no license file. Do not assume that the source is available for redistribution under an open-source license.

For implementation details, see [ARCHITECTURE.md](ARCHITECTURE.md).

### Online exercise references and movement previews

The Exercise Library includes an optional **ExerciseDB Online** tab. It connects to the keyless ExerciseDB V1 free endpoint on demand, supports search and cursor-based browsing, and keeps online records separate from saved FORMA data.

The Exercise Library also includes a **RepDB Animations** tab with all 30 exercises in the supplied RepDB Preview pack. It supports search and male/female character variants. Only the selected animation is loaded, directly from RepDB's official preview host; the entire animation set is not copied into the repository or stored in workout history. Five adapted samples remain available beside matching exercises in the built-in Encyclopedia.

**RepDB preview licence:** CC BY-NC 4.0, for evaluation and non-commercial projects only. Do not use the preview animations in paid apps, advertising-supported products, client work, or other monetized deployments. A suitable commercial licence must be obtained directly from RepDB before such use. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
