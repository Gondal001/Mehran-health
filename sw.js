// Mehran Health — Service Worker v2
// Works on GitHub Pages, Netlify, any subdirectory
const CACHE_NAME = 'mehran-v2';

self.addEventListener('install', evt => {
  // Cache the current page only — no absolute paths
  evt.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll([
        self.registration.scope,
        self.registration.scope + 'index.html',
      ]).catch(() => {
        // Silently fail — app still works online
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', evt => {
  evt.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', evt => {
  // Only handle GET requests for our own origin
  if (evt.request.method !== 'GET') return;
  if (!evt.request.url.startsWith(self.registration.scope)) return;

  evt.respondWith(
    caches.match(evt.request).then(cached => {
      if (cached) return cached;
      return fetch(evt.request).then(response => {
        // Cache a copy for offline use
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(evt.request, clone));
        }
        return response;
      }).catch(() => cached);
    })
  );
});
