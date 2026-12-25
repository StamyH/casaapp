/* eslint-disable no-restricted-globals */
import { clientsClaim } from 'workbox-core';
import { matchPrecache, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkOnly, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

clientsClaim();

// Le pagine arrivano dalla rete; senza rete, o se è troppo lenta, si apre la copia salvata.
// Va registrata prima di precacheAndRoute, che altrimenti risponderebbe sempre con la copia.
registerRoute(
  ({ request }) => request.mode === 'navigate',
  new NetworkOnly({
    networkTimeoutSeconds: 3,
    plugins: [{ handlerDidError: () => matchPrecache(`${process.env.PUBLIC_URL}/index.html`) }],
  })
);

precacheAndRoute(self.__WB_MANIFEST);

// Copia delle pagine usata dalle versioni precedenti
self.addEventListener('activate', (event) => event.waitUntil(caches.delete('html-cache')));

// Cache immagini con strategia stale-while-revalidate
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.match(/\.(png|jpg|jpeg|svg|ico)$/),
  new StaleWhileRevalidate({
    cacheName: 'images',
    plugins: [new ExpirationPlugin({ maxEntries: 50 })],
  })
);

// Permette all'app di attivare subito il nuovo service worker
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
