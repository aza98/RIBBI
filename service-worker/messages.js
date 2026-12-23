/*
 * The worker never skips waiting on its own: the reader decides when to apply a release.
 * The very first install has no previous worker and activates at once.
 */
(function (workbox) {
  'use strict';
  workbox.core.clientsClaim();
  self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  });
})(self.workbox);
