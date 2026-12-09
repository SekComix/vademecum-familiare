const STATIC_CACHE = 'vademecum-static-v1';
const RUNTIME_CACHE = 'vademecum-runtime-v1';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
];

// Installazione: precache dei file essenziali dell'app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch((error) => {
        console.warn('[Vademecum SW] Precache parziale o non riuscito:', error);
      })
  );
});

// Attivazione: pulizia delle cache di versioni precedenti
self.addEventListener('activate', (event) => {
  const validCaches = new Set([STATIC_CACHE, RUNTIME_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (!validCaches.has(cacheName)) {
              return caches.delete(cacheName);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

function isApiRequest(url, request) {
  if (url.pathname.startsWith('/api/')) return true;
  const accept = request.headers.get('accept') || '';
  return accept.includes('application/json');
}

function isViteInternalRequest(url) {
  return (
    url.pathname.startsWith('/@vite/') ||
    url.pathname.startsWith('/@react-refresh') ||
    url.pathname.startsWith('/@fs/') ||
    url.pathname.startsWith('/node_modules/.vite/')
  );
}

function isStaticAssetRequest(url, request) {
  if (request.mode === 'navigate') return true;
  const dest = request.destination;
  if (['document', 'style', 'script', 'image', 'font', 'manifest'].includes(dest)) {
    return true;
  }
  return /\.(?:html|css|js|mjs|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|json)$/i.test(
    url.pathname
  );
}

// Strategia Network-First per le API
async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    return new Response(
      JSON.stringify({
        offline: true,
        error: 'Connessione assente e risorsa non disponibile in cache.',
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
}

// Strategia Cache-First per i file statici (HTML, CSS, JS, immagini, font)
async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (
      networkResponse &&
      networkResponse.ok &&
      (networkResponse.type === 'basic' || networkResponse.type === 'cors')
    ) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    // Fallback offline per navigazioni SPA
    if (request.mode === 'navigate') {
      const fallbackPage =
        (await caches.match('/index.html')) || (await caches.match('/'));
      if (fallbackPage) {
        return fallbackPage;
      }
    }
    return new Response('Contenuto non disponibile offline.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Gestisce solo richieste GET su protocolli http/https
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Esclude endpoint interni del dev server Vite
  if (isViteInternalRequest(url)) return;

  // API -> Network-First
  if (isApiRequest(url, request)) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Risorse statiche same-origin -> Cache-First
  if (url.origin === self.location.origin && isStaticAssetRequest(url, request)) {
    event.respondWith(cacheFirst(request));
    return;
  }
});
