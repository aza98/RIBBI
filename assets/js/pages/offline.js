/* The worker sends here with ?from=<page>: «Reintentar» and a recovered connection go back to it. */
(function (RIBBI) {
  'use strict';

  function requestedPage() {
    const value = new URLSearchParams(location.search).get('from');
    if (!value) return null;
    try {
      const from = new URL(value, location.href);
      return from.origin === location.origin ? from.href : null;
    } catch {
      return null;
    }
  }
  RIBBI.register('page:offline', {
    init() {
      const retry = document.querySelector('[data-retry]');
      const status = document.querySelector('[data-offline-status]');
      const target = requestedPage();
      if (target) retry.href = target;
      status.hidden = false;
      let leaving = false;
      window.addEventListener('pagehide', () => {
        leaving = true;
      });
      const waiting = status.textContent;
      window.addEventListener('online', () => {
        status.textContent = 'Conexión recuperada. Volviendo…';
        setTimeout(() => {
          if (leaving) return;
          if (navigator.onLine) location.assign(retry.href);
          else status.textContent = waiting;
        }, 1000);
      });
    }
  });
})((self.RIBBI = self.RIBBI || {}));
