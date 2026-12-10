const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
const worker = fs.readFileSync('sw.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('css/styles.css', 'utf8');
const suite = fs.readFileSync('js/feature-suite.js', 'utf8');

test('web app manifest is scoped to the GitHub Pages project path', () => {
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.src === './assets/forma-icon.svg'));
});

test('index links the manifest, mobile web-app metadata, and scoped service worker', () => {
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.match(html, /navigator\.serviceWorker\.register\('\.\/sw\.js'/);
  assert.match(html, /aria-label="Primary navigation"/);
});

test('service worker precaches the app shell and removes only older FORMA caches', () => {
  for (const asset of ['index.html', 'css/styles.css', 'css/forma-polish.css', 'css/forma-dark.css', 'js/app.js', 'assets/sparky-exercises.json']) {
    assert.ok(worker.includes("'./" + asset + "'"), 'missing app-shell asset: ' + asset);
  }
  assert.match(worker, /key\.startsWith\(CACHE_PREFIX\)/);
  assert.match(worker, /self\.skipWaiting\(\)/);
  assert.match(worker, /self\.clients\.claim\(\)/);
});

test('asset refresh extends the service-worker event synchronously', () => {
  assert.match(worker, /function staleWhileRevalidate\(request, event\)/);
  assert.match(worker, /event\.waitUntil\(refresh\.then\(\(\) => undefined\)\)/);
  assert.match(worker, /cachePromise[\s\S]*?event\.waitUntil/);
});

test('service worker does not cache cross-origin or local API data', () => {
  assert.match(worker, /url\.origin === scopeUrl\.origin/);
  assert.match(worker, /url\.pathname\.includes\('\/api\/'\)/);
  assert.match(worker, /if \(request\.method !== 'GET'\) return/);
});

test('offline navigation falls back to the cached application entry point', () => {
  assert.match(worker, /async function networkFirst/);
  assert.match(worker, /cache\.match\(new URL\('\.\/index\.html', scopeUrl\)\.href\)/);
});

test('mobile header can wrap and sync indicators have distinct connection states', () => {
  assert.match(css, /@media\(max-width:420px\)[\s\S]*?\.top-actions\{[^}]*flex-wrap:wrap/);
  for (const state of ['online', 'syncing', 'offline', 'error', 'idle']) {
    assert.ok(css.includes('data-state="' + state + '"'));
  }
  assert.match(suite, /n\.dataset\.state=state/);
});
