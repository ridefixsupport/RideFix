const CACHE_NAME = 'ridefix-media-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = req.url;
  const isImage =
    req.destination === 'image' ||
    /\.(png|jpg|jpeg|webp|gif|svg|ico)(\?.*)?$/i.test(url) ||
    url.includes('firebasestorage.googleapis.com') ||
    url.includes('i.ibb.co') ||
    url.includes('images.unsplash.com') ||
    url.includes('ui-avatars.com');

  const isStaticLib =
    url.includes('cdn.tailwindcss.com') ||
    url.includes('unpkg.com/lucide') ||
    url.includes('cdn.jsdelivr.net/npm/swiper') ||
    url.includes('cdn.jsdelivr.net/npm/@hotwired/turbo');

  if (isImage || isStaticLib) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              cache.put(req, res.clone());
            }
            return res;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
