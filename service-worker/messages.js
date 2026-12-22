/*
 * Lifecycle and the update protocol with assets/js/pwa/updates.js.
 * Messages are plain objects { type }:
 *
 *   SKIP_WAITING  -> this (waiting) worker activates; pages reload once it controls them
 *
 * The worker never skips waiting on its own: the reader decides when to apply a
 * release, so an open page is not switched mid-session. On the very first install
 * there is no previous worker, so it activates and claims the open pages at once.
 */
(function(workbox) {
    'use strict';
    workbox.core.clientsClaim();
    self.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting()
    })
})(self.workbox)