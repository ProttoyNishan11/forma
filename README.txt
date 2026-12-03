FORMA
Personal workout tracker

LIVE WEBSITE
https://prottoynishan11.github.io/forma/

LOCAL QUICK START
1. Install Python 3.10 or newer.
2. Open this project folder in PowerShell or a terminal.
3. Windows: run "py run.py" (or "python run.py").
   macOS/Linux: run "python3 run.py".
4. Open http://127.0.0.1:8000.
5. Keep the terminal open while using the application.
6. Press Ctrl+C in the terminal to stop the server.

The local version uses a SQLite database at ../data/forma.sqlite3 by default. The published GitHub Pages version is static and uses browser storage, with optional Firebase cloud synchronization.

MAIN FEATURES
- Home, Gym, and Outdoor workout logging
- Exercise library and weekly training routines
- Workout history, progress charts, and advanced analytics
- Personal records, training calendar, and rest timer
- Monthly reports, PDF/XLSX downloads, and JSON backups
- Optional Google sign-in and Firebase Cloud Firestore sync

TESTS
Python:  python -m unittest discover -s tests -v
Node:    node --test tests/analytics.test.js tests/feature-suite.test.js

For full setup, storage, backup, cloud-sync, testing, and security information, read README.md.
Firebase setup instructions are in CLOUD_SETUP.md.
Architecture and data-flow notes are in ARCHITECTURE.md.

BACKUP REMINDER
Restoring a full JSON backup replaces the current app records. Export a backup first. Signing out of cloud sync does not remove data already cached in the browser.

SECURITY
The Python server is for local development and must not be exposed directly to the public internet. Never commit Firebase service-account credentials, private keys, or personal workout backups.