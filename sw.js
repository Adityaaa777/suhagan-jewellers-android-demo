const CACHE = 'suhagan-android-v4';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './favicon.svg',
  './logo.png',
  './logo-mark.png',
  './icon-192.png',
  './icon-512.png',
  './manifest.webmanifest',
  './vendor/fonts.css',
  './vendor/fonts/inter-latin-400-normal.woff2',
  './vendor/fonts/inter-latin-500-normal.woff2',
  './vendor/fonts/inter-latin-600-normal.woff2',
  './vendor/fonts/inter-latin-700-normal.woff2',
  './vendor/fonts/cormorant-garamond-latin-600-normal.woff2',
  './vendor/decimal.js',
  './vendor/exceljs.min.js',
  './vendor/jspdf.umd.min.js',
  './vendor/jspdf.plugin.autotable.min.js',
  './js/calc.js',
  './js/store.js',
  './js/export.js',
  './js/icons.js',
  './js/ui.js',
  './js/pages-main.js',
  './js/pages-ops.js',
  './js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
