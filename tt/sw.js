const CACHE_NAME = 'snack-corner-turbo-v1';

// Files to cache instantly
const urlsToCache = [
  './',
  './index.html',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Roboto+Mono&family=Pacifico&display=swap'
];

// 1. INSTALL: Cache standard files
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

// 2. ACTIVATE: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. FETCH: The Logic for "No Delay" & "Photos Always Appear"
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // LOGIC FOR PHOTOS (ImgBB): Cache them aggressively
  if (requestUrl.hostname.includes('ibb.co') || event.request.destination === 'image') {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          // Return cached photo immediately (NO DELAY)
          if (cachedResponse) return cachedResponse;
          
          // If not in cache, fetch it and save it for next time
          return fetch(event.request).then((networkResponse) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        });
      })
    );
    return;
  }

  // LOGIC FOR ALL OTHER FILES (HTML, CSS, JS)
  // Check cache first. If it's there, load instantly.
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});