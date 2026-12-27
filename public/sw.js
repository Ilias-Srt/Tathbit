const CACHE_NAME = 'tathbit-v16';
// Removing legacy 'transformers-cache' automatically reclaims any previously cached ~85 MB Whisper files on update
const PRESERVED_CACHES = new Set([CACHE_NAME, 'tathbit-mushaf-assets-v1']);

function scopeUrl(rel) {
  return new URL(rel, self.registration.scope).href;
}

function getCoreAssets() {
  return [
    scopeUrl('./'),
    scopeUrl('./index.html'),
    scopeUrl('./manifest.json'),
    scopeUrl('./fonts/fonts.css'),
    scopeUrl('./icons/app-icon.svg'),
    scopeUrl('./icons/icon-192.png'),
    scopeUrl('./icons/icon-512.png'),
  ];
}

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(getCoreAssets()))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !PRESERVED_CACHES.has(k)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const scopePath = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePath)) return;
  const relPath = url.pathname.slice(scopePath.length);

  // Always network-first (bypassing HTTP cache) for version.json, PWA manifest & Riwayat manifest
  if (
    relPath === 'version.json' ||
    relPath === 'data/riwayat/manifest.json' ||
    relPath === 'manifest.json'
  ) {
    const manifestKey = scopeUrl(`./${relPath}`);
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response.ok && relPath !== 'version.json') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(manifestKey, copy));
          }
          return response;
        })
        .catch(() => caches.match(manifestKey)),
    );
    return;
  }

  // Cache-first for local fonts, icons, and heavy Riwayat JSON files
  if (
    relPath.startsWith('fonts/') ||
    relPath.startsWith('data/') ||
    relPath.startsWith('icons/')
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      }),
    );
    return;
  }

  // Network-first with offline fallback for app shell & JS/CSS bundles
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => cached || caches.match(scopeUrl('./index.html'))),
      ),
  );
});
