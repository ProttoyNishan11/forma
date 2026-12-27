/* FORMA offline app shell.
 * Only same-origin static GET requests are cached. User records, local API
 * responses, Firebase data, and third-party media are never cached here.
 */
const CACHE_PREFIX = 'forma-app-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v5';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/forma-icon.svg',
  './assets/exercise-muscle-map.svg',
  './assets/exercise-media/repdb/ab-wheel-rollout.webp',
  './assets/exercise-media/repdb/bicep-curl.webp',
  './assets/exercise-media/repdb/front-squat.webp',
  './assets/exercise-media/repdb/mountain-climbers.webp',
  './assets/exercise-media/repdb/pull-up.webp',
  './assets/sparky-exercises.json',
  './css/styles.css',
  './css/forma-polish.css',
  './css/forma-dark.css',
  './css/exercisedb.css',
  './css/repdb-animation-library.css',
  './js/analytics.js',
  './js/exercise-encyclopedia-seed.js',
  './js/sparky-exercise-catalog.js',
  './js/app.js',
  './js/exercise-encyclopedia-core.js',
  './js/exercise-encyclopedia.js',
  './js/exercisedb-core.js',
  './js/repdb-animation-data.js',
  './js/repdb-animation-library.js',
  './js/exercisedb-integration.js',
  './js/feature-suite.js',
  './js/firebase-config.js',
  './js/cloud-sync.js'
];

const scopeUrl = new URL(self.registration.scope);

function isInAppScope(url) {
  return url.origin === scopeUrl.origin && url.pathname.startsWith(scopeUrl.pathname);
}

function isStaticAsset(url) {
  return /\.(?:css|js|json|svg|webmanifest|png|jpe?g|webp|ico)$/i.test(url.pathname);
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return (await cache.match(request)) ||
      (await cache.match(new URL('./index.html', scopeUrl).href)) ||
      (await cache.match(scopeUrl.href)) ||
      Response.error();
  }
}

function staleWhileRevalidate(request, event) {
  const cachePromise = caches.open(CACHE_NAME);
  const refresh = cachePromise.then(cache => fetch(request).then(async response => {
    if (response && response.ok && response.type === 'basic') {
      await cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null)).catch(() => null);

  // Extend the fetch event synchronously before returning the response promise.
  event.waitUntil(refresh.then(() => undefined));
  return cachePromise
    .then(cache => cache.match(request))
    .then(cached => cached || refresh)
    .then(response => response || Response.error());
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!isInAppScope(url)) return;

  // The local SQLite API is data, not an application asset.
  if (url.pathname.includes('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});
