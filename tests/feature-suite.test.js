const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const suite = fs.readFileSync('js/feature-suite.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('css/styles.css', 'utf8');
const cloud = fs.readFileSync('js/cloud-sync.js', 'utf8');

test('feature suite is loaded after the main app and before cloud sync', () => {
  assert.ok(html.indexOf('js/app.js') < html.indexOf('js/feature-suite.js'));
  assert.ok(html.indexOf('js/feature-suite.js') < html.indexOf('js/cloud-sync.js'));
});
test('global sync badge receives cloud status and records successful sync time', () => {
  assert.match(cloud, /forma:cloud-status/);
  assert.match(suite, /forma-last-synced-at/);
  assert.match(suite, /forma-global-sync/);
});
test('feature suite listens on the same event target used by the app', () => {
  const app = fs.readFileSync('js/app.js', 'utf8');
  assert.match(app, /window\.dispatchEvent\(new Event\('forma:rendered'\)/);
  assert.match(cloud, /window\.dispatchEvent\(new CustomEvent\('forma:cloud-status'/);
  for (const event of ['forma:rendered', 'forma:local-change', 'forma:cloud-status']) {
    assert.match(suite, new RegExp("window\\\\.addEventListener\\\\('" + event + "'"));
  }
});
test('calendar distinguishes completed, missed, planned and rest days', () => {
  for (const status of ['completed', 'missed', 'planned', 'rest']) assert.ok(suite.includes(status));
  assert.match(suite, /r\.days/);
});
test('personal records are calculated from completed exercise sets', () => {
  assert.match(suite, /function records\(/);
  assert.match(suite, /Best logged weight/);
  assert.match(suite, /Most reps in one set/);
});
test('rest timer supports presets, browser notifications and vibration where available', () => {
  assert.match(suite, /data-sec/);
  assert.match(suite, /Notification\.requestPermission/);
  assert.match(suite, /navigator\.vibrate/);
});
test('analytics includes a previous-period comparison and volume trend', () => {
  assert.match(suite, /Previous 30-day comparison/);
  assert.match(suite, /Daily external-load volume trend/);
});
test('reports can create native PDF and XLSX files', () => {
  assert.match(suite, /jspdf\.umd\.min\.js/);
  assert.match(suite, /xlsx\.full\.min\.js/);
  assert.match(suite, /forma-report\.pdf/);
  assert.match(suite, /forma-report\.xlsx/);
});
test('feature calculations ignore skipped and invalid sets', () => {
  assert.match(suite, /e\.status===?'skipped'/);
  assert.match(suite, /Number\.isInteger\(reps\)/);
  assert.match(suite, /FORMAAnalytics\.completedSet/);
});
test('feature suite has responsive styles', () => {
  assert.match(css, /forma-cal-cell/);
  assert.match(css, /@media\(max-width:760px\)/);
});
