/*
 * Offline page. The service worker sends here with ?from=<page the reader asked for>:
 * "Reintentar" goes back to that page, and so does the connection coming back (a status line
 * says so). Links below lead to the pages the service worker saved at install.
 * Opened directly, "Reintentar" reloads it.
 */
(function(RIBBI) {
    'use strict';

    function requestedPage() {
        const value = new URLSearchParams(location.search).get('from');
        if (!value) return null;
        try {
            const from = new URL(value, location.href);
            return from.origin === location.origin ? from.href : null
        } catch {
            return null
        }
    }
    RIBBI.register('page:offline', {
        init() {
            const retry = document.querySelector('[data-retry]');
            const status = document.querySelector('[data-offline-status]');
            const target = requestedPage();
            if (target) retry.href = target;
            status.hidden = !1;
            let leaving = !1;
            window.addEventListener('pagehide', () => {
                leaving = !0
            });
            const waiting = status.textContent;
            window.addEventListener('online', () => {
                status.textContent = 'Conexión recuperada. Volviendo…';
                setTimeout(() => {
                    if (leaving) return;
                    if (navigator.onLine) location.assign(retry.href);
                    else status.textContent = waiting
                }, 1000)
            })
        }
    })
})(self.RIBBI = self.RIBBI || {})