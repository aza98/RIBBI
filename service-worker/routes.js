/*
 * Runtime caching, registered after the precache route (precached files never reach these).
 * Every stylesheet, script and font the pages link is precached, so they need no route here:
 *
 *   Request                         Strategy                     Cache
 *   ------------------------------  ---------------------------  -----------------------
 *   Page navigations                NetworkFirst (3 s timeout)   pages; offline -> app/offline.html?from=<url>
 *   assets/data/*.json              NetworkFirst (3 s timeout)   data (warmed on install, last good copy)
 *   Same-origin images              StaleWhileRevalidate + expiry images (a replaced photo shows on the next view)
 *   tile.openstreetmap.org          CacheFirst + expiry          map tiles (only tiles already viewed;
 *                                                                the OSM policy forbids bulk prefetch)
 *   Everything else (GA4, OneSignal, network only (no route)      —
 *   Instagram)
 */
(function (SW, workbox) {
  'use strict';

  const { registerRoute } = workbox.routing;
  const { NetworkFirst, StaleWhileRevalidate, CacheFirst } = workbox.strategies;
  const { ExpirationPlugin } = workbox.expiration;
  const { CacheableResponsePlugin } = workbox.cacheableResponse;
  const { caches: names, limits, offlineUrl } = SW.config;
  const ok = new CacheableResponsePlugin({ statuses: [200] });
  const sameOrigin = (url) => url.origin === self.location.origin;

  // Every page is precached and served cache-first, so a preload would download HTML no one reads.
  workbox.navigationPreload.disable();

  registerRoute(
    ({ request }) => request.mode === 'navigate',
    new NetworkFirst({
      cacheName: names.pages,
      networkTimeoutSeconds: 3,
      plugins: [ok, {
        // No network and no cached copy: send the reader to the offline page,
        // which keeps the address so it can retry. Precached pages never get here.
        handlerDidError: async ({ request }) => {
          const target = new URL(offlineUrl, self.registration.scope);
          target.searchParams.set('from', request.url);
          return Response.redirect(target.href, 302);
        }
      }]
    })
  );

  // Church and missionary records change without a release: network first, cached copy offline.
  const data = new NetworkFirst({ cacheName: names.data, networkTimeoutSeconds: 3, plugins: [ok] });
  registerRoute(({ url }) => sameOrigin(url) && /\/assets\/data\/[^/]+\.json$/.test(url.pathname), data);
  self.addEventListener('install', (event) => {
    const done = SW.config.data.map((path) => data.handleAll({ event, request: new Request(new URL(path, self.registration.scope)) })[1]);
    event.waitUntil(Promise.allSettled(done));
  });

  registerRoute(
    ({ url, request }) => sameOrigin(url) && request.destination === 'image',
    new StaleWhileRevalidate({ cacheName: names.images, plugins: [ok, new ExpirationPlugin({ ...limits.images, purgeOnQuotaError: true })] })
  );

  // Tiles are requested with CORS (church-map.js sets crossOrigin) so they are not opaque responses.
  registerRoute(
    ({ url }) => url.hostname === 'tile.openstreetmap.org',
    new CacheFirst({ cacheName: names.tiles, plugins: [ok, new ExpirationPlugin({ ...limits.tiles, purgeOnQuotaError: true })] })
  );

  // Drop runtime caches left by earlier releases (precache cleanup is handled by Workbox).
  self.addEventListener('activate', (event) => {
    const current = new Set(Object.values(names));
    event.waitUntil(caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('ribbi-') && !current.has(key)).map((key) => caches.delete(key))
    )));
  });
})(self.RIBBISW, self.workbox);
