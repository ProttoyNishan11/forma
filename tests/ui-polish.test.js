const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('FORMA visual refresh is loaded after the base stylesheet', () => {
  const html = read('index.html');
  const base = html.indexOf('css/styles.css');
  const refresh = html.indexOf('css/forma-polish.css');
  assert.ok(base >= 0, 'base stylesheet remains linked');
  assert.ok(refresh > base, 'visual refresh loads after base styles');
  assert.match(html, /assets\\/forma-icon\\.svg/);
});

test('visual refresh preserves the FORMA blue brand and accessible controls', () => {
  const css = read('css/forma-polish.css');
  assert.match(css, /--brand:\\s*#0f568a/i);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\\s*reduce/);
  assert.match(css, /forced-colors:\\s*active/);
});

test('responsive weekly schedule and mobile navigation are present', () => {
  const css = read('css/forma-polish.css');
  assert.match(css, /\\.week-schedule-grid/);
  assert.match(css, /grid-template-columns:\\s*repeat\\(7,minmax\\(112px,1fr\\)\\)/);
  assert.match(css, /\\.mobile-nav/);
  assert.match(css, /safe-area-inset-bottom/);
});

test('PWA shell pre-caches the visual refresh stylesheet', () => {
  const sw = read('sw.js');
  assert.match(sw, /\\.\\/css/forma-polish\\.css/);
});

test('dashboard uses neutral active-day activity instead of a streak metric', () => {
  const app = read('js/app.js');
  assert.match(app, /activeDays=new Set\\(monthSessions\\(\\)\\.map\\(s=>s\\.date\\)\\)\\.size/);
  assert.match(app, /ACTIVE DAYS/);
  assert.doesNotMatch(app, /CURRENT STREAK/);
  assert.match(app, /YOUR TRAINING SPACE/);
});

test('theme selection offers system, light, and dark preferences and applies them before first render', () => {
  const app = read('js/app.js');
  const index = read('index.html');
  assert.match(app, /function normalizeTheme\(/);
  assert.match(app, /function applyTheme\(/);
  assert.match(app, /profile-theme/);
  assert.match(app, /applyTheme\(db\.settings\.theme/);
  assert.ok(index.includes('css/forma-dark.css'));
  assert.match(app, /theme:\s*normalizeTheme\(next\.settings\?\.theme\)/);
});

test('dark theme stylesheet covers navigation, forms, dashboard, and exercise encyclopedia', () => {
  const css = read('css/forma-dark.css');
  assert.ok(css.includes(':root[data-theme="dark"]'));
  assert.ok(css.includes('.sidebar'));
  assert.ok(css.includes('.field input'));
  assert.ok(css.includes('.ee-view'));
  assert.match(css, /prefers-reduced-motion/);
});

test('selected theme is included in backups and retained when workout data is cleared', () => {
  const app = read('js/app.js');
  assert.match(app, /theme:\s*normalizeTheme\(obj\.settings\?\.theme\)/);
  assert.match(app, /theme:\s*db\.settings\.theme/);
});

test('theme is normalized across browser storage, SQLite hydration, backup restore, and Firebase state', () => {
  const app = read('js/app.js');
  assert.match(app, /theme:normalizeTheme\(migrated\.settings\?\.theme\)/);
  assert.match(app, /theme:normalizeTheme\(db\.settings\?\.theme\)/);
  assert.match(app, /theme:normalizeTheme\(obj\.settings\?\.theme\)/);
  assert.match(app, /theme:normalizeTheme\(next\.settings\?\.theme\)/);
  assert.match(app, /applyTheme\(db\.settings\.theme\)/);
});

test('offline service worker version includes the selectable theme stylesheet', () => {
  const sw = read('sw.js');
  assert.match(sw, /CACHE_NAME = CACHE_PREFIX \+ 'v3'/);
  assert.match(sw, /\.\/css\/forma-dark\.css/);
});
