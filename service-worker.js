const CACHE_NAME = 'quran-reader-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/index.tsx',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/manifest.json',
  // Data files that are essential for startup
  '/data/surah_info.json',
  '/data/hizb_data.json',
  '/data/verse_page_map.json',
  // Translations manifest
  '/translations/translations.json',
  // Locales
  '/locales/en.json',
  '/locales/fr.json',
  '/locales/ar.json',
  '/locales/de.json',
  '/locales/es.json',
  '/locales/it.json',
  '/locales/pt.json',
  '/locales/ru.json',
  '/locales/ur.json',
  '/locales/zh.json',
  // Tailwind CDN (for offline)
  'https://cdn.tailwindcss.com',
  // Google Fonts CSS
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;500;700&family=Lateef&family=Noto+Naskh+Arabic:wght@400;700&family=Noto+Nastaliq+Urdu:wght@400;700&family=Reem+Kufi&family=Scheherazade+New:wght@400;700&family=Tajawal:wght@400;700&display=swap'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request because it's a stream and can only be consumed once.
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(
          response => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic' && response.type !== 'cors') {
              return response;
            }

            // Clone the response because it's also a stream.
            const responseToCache = response.clone();
            
            // We don't cache API calls to quran.com as they are handled by the IndexedDB offline logic
            if (!event.request.url.includes('api.quran.com')) {
                 caches.open(CACHE_NAME)
                  .then(cache => {
                    cache.put(event.request, responseToCache);
                  });
            }

            return response;
          }
        );
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});