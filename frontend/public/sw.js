const CACHE_NAME = 'timebridge-planning-v2';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icon.png',
  '/favicon.png'
];

self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker installing');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('🔧 SW: Opened cache');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('🔧 SW: All files cached');
        // Force le nouveau service worker à devenir actif immédiatement
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('🔧 Service Worker activated');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🔧 SW: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      // Prendre le contrôle de tous les clients immédiatement
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Ignorer les requêtes non-HTTP (chrome-extension, etc.)
  if (!event.request.url.startsWith('http')) {
    return;
  }
  
  // Pour les requêtes API, laisser passer sans cache
  if (event.request.url.includes('/api/') || event.request.url.includes('.ngrok-free.app')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Retourner depuis le cache si trouvé
      if (response) {
        return response;
      }
      
      // Sinon, récupérer depuis le réseau
      return fetch(event.request).then((response) => {
        // Ne pas cacher les réponses non-valides
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        // Cloner la réponse pour la cacher
        const responseToCache = response.clone();
        
        caches.open(CACHE_NAME)
          .then((cache) => {
            cache.put(event.request, responseToCache);
          });

        return response;
      }).catch(() => {
        // En cas d'erreur réseau, essayer le cache
        return caches.match(event.request);
      });
    })
  );
});