const CACHE_NAME = 'tathbit-shell-v30';
const DATA_CACHE_NAME = 'tathbit-static-data-v1';
const PRELOADED_CACHE_NAME = 'tathbit-preloaded-v3';
const PRESERVED_CACHES = new Set([
  CACHE_NAME,
  DATA_CACHE_NAME,
  PRELOADED_CACHE_NAME,
  'tathbit-mushaf-assets-v1',
]);

// Automatically injected at build time by vite.config.ts with every hashed ./assets/*.js & ./assets/*.css bundle
const PRECACHE_REL_PATHS = /*__TATHBIT_PRECACHE__*/ [
  './',
  './manifest.json',
  './fonts/fonts.css',
  './icons/app-icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './data/riwayat/manifest.json',
];

function scopeUrl(rel) {
  return new URL(rel, self.registration.scope).href;
}

/**
 * Strips the `redirected` flag from any HTTP-redirected Response (e.g. Cloudflare /index.html -> / 307).
 * Browsers reject cached responses with `response.redirected === true` on offline navigation reloads!
 */
async function toCleanResponse(response) {
  if (!response || !response.redirected) return response;
  const body = await response.blob();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: new Headers(response.headers),
  });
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
      .then(async (cache) => {
        // Fetch fresh copies (bypassing HTTP cache) so the app shell + hashed JS/CSS bundles
        // are 100% present in Cache Storage BEFORE activate runs — guarantees offline reload works immediately!
        const urls = PRECACHE_REL_PATHS.map((rel) => scopeUrl(rel));
        await Promise.all(
          urls.map(async (url) => {
            const req = new Request(url, { cache: 'reload' });
            const res = await fetch(req);
            if (!res.ok) throw new Error(`Precache failed (${res.status}): ${url}`);
            const clean = await toCleanResponse(res);
            await cache.put(url, clean);
          }),
        );
      })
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
      .then(async () => {
        // Purge any legacy preloaded-mutashabihat JSONs trapped in persistent DATA_CACHE_NAME
        try {
          const dataCache = await caches.open(DATA_CACHE_NAME);
          const reqs = await dataCache.keys();
          await Promise.all(
            reqs
              .filter((r) => r.url.includes('/data/preloaded-mutashabihat/'))
              .map((r) => dataCache.delete(r)),
          );
        } catch {
          // Ignore cache cleanup errors
        }
      })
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

  // 1. Navigation requests (page reloads, PWA launch, OAuth callback URLs):
  // Network-first when online, instant clean cached app-shell fallback when offline!
  if (request.mode === 'navigate') {
    const shellUrl = scopeUrl('./');
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const clean = await toCleanResponse(response.clone());
            const cache = await caches.open(CACHE_NAME);
            await cache.put(shellUrl, clean);
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cached = (await cache.match(shellUrl)) || (await cache.match(scopeUrl('./index.html')));
          if (cached) return toCleanResponse(cached);
          return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
        }),
    );
    return;
  }

  // 2. Always network-first (bypassing HTTP cache) for version.json, PWA manifest & Riwayat manifest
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
        .catch(() => caches.match(manifestKey, { ignoreSearch: true })),
    );
    return;
  }

  // 3. Hashed Vite JS/CSS bundles: Cache-first (immutable content-hashed filenames, instant offline reload!)
  // NEVER fall back to HTML for JS/CSS assets (that causes MIME-type blank screen).
  if (relPath.startsWith('assets/')) {
    const assetKey = scopeUrl(`./${relPath}`);
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached =
          (await cache.match(assetKey, { ignoreSearch: true })) ||
          (await cache.match(request, { ignoreSearch: true }));
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          cache.put(assetKey, response.clone());
        }
        return response;
      }),
    );
    return;
  }

  // 3b. Preloaded Mutashabihat JSONs: Versioned cache (PRELOADED_CACHE_NAME) so schema updates replace old files immediately
  if (relPath.startsWith('data/preloaded-mutashabihat/')) {
    const preKey = scopeUrl(`./${relPath}`);
    event.respondWith(
      caches.open(PRELOADED_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(preKey, { ignoreSearch: true });
        if (cached) return cached;
        const response = await fetch(request, { cache: 'reload' });
        if (response.ok) {
          cache.put(preKey, response.clone());
        }
        return response;
      }),
    );
    return;
  }

  // 4. Local fonts, icons, and Riwayat JSONs: Cache-first in persistent DATA_CACHE_NAME (survives app updates!)
  if (
    relPath.startsWith('fonts/') ||
    relPath.startsWith('data/') ||
    relPath.startsWith('icons/')
  ) {
    const dataKey = scopeUrl(`./${relPath}`);
    event.respondWith(
      caches.match(dataKey, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(DATA_CACHE_NAME).then((cache) => cache.put(dataKey, copy));
          }
          return response;
        });
      }),
    );
    return;
  }

  // 5. Any other same-origin static file: Network-first with cache fallback
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true })),
  );
});
