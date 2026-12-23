/* Page side of the update protocol (service-worker/messages.js). The first install never reloads. */
(function (RIBBI) {
  'use strict';
  RIBBI.register('pwa:updates', {
    init(app) {
      if (!('serviceWorker' in navigator)) return;
      let accepted = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (accepted) location.reload();
      });
      app.on('pwa:registered', ({ detail: registration }) => {
        // Read on the tap: a newer release may have replaced that worker, or another tab may have applied it.
        const accept = () => {
          if (!registration.waiting) return location.reload();
          accepted = true;
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        };
        const offer = () => {
          if (registration.waiting && navigator.serviceWorker.controller) app.notices.showUpdate(accept);
        };
        offer();
        registration.addEventListener('updatefound', () => {
          registration.installing.addEventListener('statechange', offer);
        });
        // The offline toast takes the same place: wait until it leaves.
        window.addEventListener('online', offer);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible' && navigator.onLine) registration.update().catch(() => {});
        });
      });
    }
  });
})((self.RIBBI = self.RIBBI || {}));
