/* Runtime caching for what the precache does not answer (table in docs/offline-pwa.md). */
(function (SW, workbox) {
  'use strict';

  const { registerRoute } = workbox.routing;
  const { NetworkFirst, StaleWhileRevalidate, CacheFirst } = workbox.strategies;
  const { ExpirationPlugin } = workbox.expiration;
  const { CacheableResponsePlugin } = workbox.cacheableResponse;
  const { caches: names, limits, offlineUrl } = SW.config;
  const ok = new CacheableResponsePlugin({ statuses: [200] });
  const sameOrigin = (url) => url.origin === self.location.origin;

  // Every page is precached: a preload would download HTML no one reads.
  workbox.navigationPreload.disable();

  registerRoute(
    ({ request }) => request.mode === 'navigate',
    new NetworkFirst({
      cacheName: names.pages,
      networkTimeoutSeconds: 3,
      plugins: [
        ok,
        {
          // No network and no copy: the offline page keeps the address to retry.
          handlerDidError: async ({ request }) => {
            const target = new URL(offlineUrl, self.registration.scope);
            target.searchParams.set('from', request.url);
            return Response.redirect(target.href, 302);
          }
        }
      ]
    })
  );

  // Records change without a release.
  const data = new NetworkFirst({ cacheName: names.data, networkTimeoutSeconds: 3, plugins: [ok] });
  registerRoute(({ url }) => sameOrigin(url) && /\/assets\/data\/[^/]+\.json$/.test(url.pathname), data);
  self.addEventListener('install', (event) => {
    const done = SW.config.data.map(
      (path) => data.handleAll({ event, request: new Request(new URL(path, self.registration.scope)) })[1]
    );
    event.waitUntil(Promise.allSettled(done));
  });

  registerRoute(
    ({ url, request }) => sameOrigin(url) && request.destination === 'image',
    new StaleWhileRevalidate({
      cacheName: names.images,
      plugins: [ok, new ExpirationPlugin({ ...limits.images, purgeOnQuotaError: true })]
    })
  );

  // church-map.js asks for tiles with CORS, so they are not opaque.
  registerRoute(
    ({ url }) => url.hostname === 'tile.openstreetmap.org',
    new CacheFirst({
      cacheName: names.tiles,
      plugins: [ok, new ExpirationPlugin({ ...limits.tiles, purgeOnQuotaError: true })]
    })
  );

  // Drop the caches of earlier releases; Workbox cleans its own precache.
  self.addEventListener('activate', (event) => {
    const current = new Set(Object.values(names));
    event.waitUntil(
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys.filter((key) => key.startsWith('ribbi-') && !current.has(key)).map((key) => caches.delete(key))
          )
        )
    );
  });
})(self.RIBBISW, self.workbox);
