/*
 * Lifecycle and the update protocol with assets/js/pwa/updates.js.
 * Messages are plain objects { type }:
 *
 *   GET_VERSION   -> replies { type: 'VERSION', version } on the event's port or source
 *   SKIP_WAITING  -> this (waiting) worker activates; pages reload once it controls them
 *
 * The worker never skips waiting on its own: the reader decides when to apply a
 * release, so an open page is not switched mid-session. On the very first install
 * there is no previous worker, so it activates and claims the open pages at once.
 */
(function(SW, workbox) {
    'use strict';
    workbox.core.clientsClaim();
    self.addEventListener('message', (event) => {
        const type = event.data && event.data.type;
        if (type === 'SKIP_WAITING') {
            self.skipWaiting()
        } else if (type === 'GET_VERSION') {
            const reply = {
                type: 'VERSION',
                version: SW.config.version
            };
            (event.ports[0] || event.source).postMessage(reply)
        }
    })
})(self.RIBBISW, self.workbox)