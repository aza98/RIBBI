/*
 * Worker-wide settings. The pages cache carries the release in its name, so a new
 * release starts clean; images and map tiles expire on their own, and church data
 * keeps its last good copy.
 * Images and data took a -v2 suffix on 2026-10-24: the activate cleanup (routes.js)
 * then drops, once, the ribbi-images and ribbi-data caches that still held files
 * under the paths used before the pairing.
 */
(function(SW) {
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
            images: {
                maxEntries: 80,
                maxAgeSeconds: 30 * 24 * 60 * 60
            },
            tiles: {
                maxEntries: 200,
                maxAgeSeconds: 7 * 24 * 60 * 60
            }
        })
    });
})(self.RIBBISW = self.RIBBISW || {});