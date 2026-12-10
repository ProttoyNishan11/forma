const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('FORMA visual refresh is loaded after the base stylesheet and uses the existing icon', () => {
  const html = read('index.html');
  assert.ok(html.includes('css/styles.css'));
  assert.ok(html.includes('css/forma-polish.css'));
  assert.ok(html.includes('assets/forma-icon.svg'));
});

test('visual refresh preserves FORMA blue and adds accessible control states', () => {
  const css = read('css/forma-polish.css');
  assert.ok(css.includes('--brand:#0f568a'));
  assert.ok(css.includes(':focus-visible'));
  assert.ok(css.includes('prefers-reduced-motion:reduce'));
  assert.ok(css.includes('forced-colors:active'));
});

test('responsive weekly schedule and mobile navigation are present', () => {
  const css = read('css/forma-polish.css');
  assert.ok(css.includes('.week-schedule-grid'));
  assert.ok(css.includes('repeat(7,minmax(112px,1fr))'));
  assert.ok(css.includes('.mobile-nav'));
  assert.ok(css.includes('safe-area-inset-bottom'));
});

test('PWA shell pre-caches both visual refresh stylesheets', () => {
  const sw = read('sw.js');
  assert.ok(sw.includes('./css/forma-polish.css'));
  assert.ok(sw.includes('./css/forma-dark.css'));
});

test('dashboard uses neutral active-day activity instead of a streak metric', () => {
  const app = read('js/app.js');
  assert.ok(app.includes('activeDays=new Set(monthSessions().map(s=>s.date)).size'));
  assert.ok(app.includes('ACTIVE DAYS'));
  assert.ok(!app.includes('CURRENT STREAK'));
  assert.ok(app.includes('YOUR TRAINING SPACE'));
});

test('theme selection offers system, light, and dark preferences and applies before first render', () => {
  const app = read('js/app.js');
  const index = read('index.html');
  assert.ok(app.includes('function normalizeTheme('));
  assert.ok(app.includes('function applyTheme('));
  assert.ok(app.includes('profile-theme'));
  assert.ok(app.includes('applyTheme(db.settings.theme'));
  assert.ok(index.includes('css/forma-dark.css'));
  assert.ok(app.includes('theme:normalizeTheme(next.settings?.theme)'));
});

test('dark theme stylesheet covers navigation, forms, dashboard, and exercise encyclopedia', () => {
  const css = read('css/forma-dark.css');
  assert.ok(css.includes(':root[data-theme="dark"]'));
  assert.ok(css.includes('.sidebar'));
  assert.ok(css.includes('.field input'));
  assert.ok(css.includes('.ee-view'));
  assert.ok(css.includes('prefers-reduced-motion'));
});

test('selected theme is included in backups and retained when workout data is cleared', () => {
  const app = read('js/app.js');
  assert.ok(app.includes('theme:normalizeTheme(obj.settings?.theme)'));
  assert.ok(app.includes('theme:normalizeTheme(db.settings.theme)'));
});

test('theme is normalized across browser storage, SQLite hydration, backup restore, and Firebase state', () => {
  const app = read('js/app.js');
  assert.ok(app.includes('theme:normalizeTheme(migrated.settings?.theme)'));
  assert.ok(app.includes('theme:normalizeTheme(db.settings?.theme)'));
  assert.ok(app.includes('theme:normalizeTheme(obj.settings?.theme)'));
  assert.ok(app.includes('theme:normalizeTheme(next.settings?.theme)'));
  assert.ok(app.includes('applyTheme(db.settings.theme)'));
});

test('offline service worker increments its cache version for the appearance update', () => {
  const sw = read('sw.js');
  assert.ok(sw.includes("CACHE_NAME = CACHE_PREFIX + 'v3'"));
  assert.ok(sw.includes("'./css/forma-dark.css'"));
});
