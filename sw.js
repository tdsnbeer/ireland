// Offline support: everything is served from the phone once it has been opened one time.
// The page itself checks version.txt and refreshes this cache when a new version is published.
const CACHE = 'ireland-trip';
const FILES = ['./', 'index.html', 'trip.bin', 'icon-180.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('version.txt') || e.request.cache === 'reload') return; // always from the network
  e.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(e.request, { ignoreSearch: true }).then((hit) =>
        hit || fetch(e.request).then((r) => {
          if (r.ok) c.put(e.request, r.clone());
          return r;
        })
      )
    )
  );
});
