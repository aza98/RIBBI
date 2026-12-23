/*
 * The pages cache carries the release in its name. The -v2 suffix makes the cleanup in routes.js
 * drop the caches from before 2026-10-24.
 */
(function (SW) {
  'use strict';

  const version = self.RIBBI_RELEASE.version;

  SW.config = Object.freeze({
    version,
    offlineUrl: 'app/offline.html',
    data: Object.freeze(['assets/data/churches.json', 'assets/data/missionaries.json']),
    caches: Object.freeze({
      pages: `ribbi-pages-${version}`,
      images: 'ribbi-images-v2',
      tiles: 'ribbi-map-tiles',
      data: 'ribbi-data-v2'
    }),
    limits: Object.freeze({
      images: { maxEntries: 80, maxAgeSeconds: 30 * 24 * 60 * 60 },
      tiles: { maxEntries: 200, maxAgeSeconds: 7 * 24 * 60 * 60 }
    })
  });
})((self.RIBBISW = self.RIBBISW || {}));
