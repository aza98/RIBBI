/* Installed with the worker and served cache first. The parameters the app adds itself are ignored. */
(function (SW, workbox) {
  'use strict';
  const entries = Object.entries(SW.precacheManifest.files).map(([url, revision]) => ({ url, revision }));
  workbox.precaching.cleanupOutdatedCaches();
  workbox.precaching.precacheAndRoute(entries, {
    ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^source$/, /^from$/]
  });
})(self.RIBBISW, self.workbox);
