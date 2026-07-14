/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * KMTC Student Portal - Radiography Division
 * Service Worker powered by Workbox (Offline Capabilities)
 */

importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.4.1/workbox-sw.js');

if (workbox) {
  console.log('Workbox loaded successfully! 🚀');

  // Skip waiting and claim clients immediately for instant SW activation
  workbox.core.skipWaiting();
  workbox.core.clientsClaim();

  // Custom cache names
  const CACHES = {
    pages: 'kmtc-pages-v1',
    assets: 'kmtc-assets-v1',
    fonts: 'kmtc-fonts-v1',
    images: 'kmtc-images-v1',
    external: 'kmtc-external-v1'
  };

  // 1. Cache the main index.html / navigation routes (Network First, fallback to cached)
  // Ensures students can load the application shell instantly without a connection.
  workbox.routing.registerRoute(
    ({ request }) => request.mode === 'navigate',
    new workbox.strategies.NetworkFirst({
      cacheName: CACHES.pages,
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 10,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 Days
        }),
      ],
    })
  );

  // 2. Cache local JS, CSS, and other module bundles (Stale While Revalidate)
  workbox.routing.registerRoute(
    ({ request, url }) => {
      return (
        request.destination === 'script' ||
        request.destination === 'style' ||
        url.pathname.includes('/assets/')
      );
    },
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: CACHES.assets,
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 50,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
        }),
      ],
    })
  );

  // 3. Cache Google Fonts stylesheets and webfont files (Cache First)
  workbox.routing.registerRoute(
    ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
    new workbox.strategies.CacheFirst({
      cacheName: CACHES.fonts,
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200],
        }),
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 20,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 Year
        }),
      ],
    })
  );

  // 4. Cache local images, SVGs, and clinical illustrations (Cache First)
  workbox.routing.registerRoute(
    ({ request }) => request.destination === 'image',
    new workbox.strategies.CacheFirst({
      cacheName: CACHES.images,
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 40,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
        }),
      ],
    })
  );

  // 5. Cache external libraries, icons (like Lucide) or CDNs (Stale While Revalidate)
  workbox.routing.registerRoute(
    ({ url }) => {
      return (
        url.origin === 'https://unpkg.com' ||
        url.origin === 'https://cdn.jsdelivr.net' ||
        url.origin === 'https://cdnjs.cloudflare.com'
      );
    },
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: CACHES.external,
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200],
        }),
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 20,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
        }),
      ],
    })
  );

  // Fallback handler for standard offline requests
  self.addEventListener('fetch', (event) => {
    // Exclude third-party Firebase Auth and Firestore endpoints from Service Worker intercepts
    if (
      event.request.url.includes('identitytoolkit.googleapis.com') ||
      event.request.url.includes('securetoken.googleapis.com') ||
      event.request.url.includes('firestore.googleapis.com')
    ) {
      return;
    }
  });

  // Handle study notification click events to refocus or open the portal
  self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = '/';
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
        for (let i = 0; i < windowClients.length; i++) {
          const client = windowClients[i];
          if (client.url.includes(targetUrl) && 'focus' in client) {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
    );
  });

} else {
  console.warn('Workbox CDN failed to load inside Service Worker.');
}
