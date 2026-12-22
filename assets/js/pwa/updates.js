/*
 * Client side of the update protocol (sw.js answers SKIP_WAITING). When a new worker
 * finishes installing while this page is controlled by an older one, the update toast
 * (notices.js) offers "Actualizar"; accepting sends SKIP_WAITING and the page reloads
 * once the new worker takes control. The first install never reloads anything.
 * Updates are also checked when the app comes back to the foreground.
 */
(function(RIBBI) {
    'use strict';
    RIBBI.register('pwa:updates', {
        init(app) {
            if (!('serviceWorker' in navigator)) return;
            let accepted = !1;
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                if (accepted) location.reload();
            });
            app.on('pwa:registered', ({
                detail: registration
            }) => {
                // Read on the tap: since the toast opened, a newer release may have replaced that worker,
                // or another tab may have applied it already.
                const accept = () => {
                    if (!registration.waiting) return location.reload();
                    accepted = !0;
                    registration.waiting.postMessage({
                        type: 'SKIP_WAITING'
                    })
                };
                const offer = () => {
                    if (registration.waiting && navigator.serviceWorker.controller) app.notices.showUpdate(accept)
                };
                offer();
                registration.addEventListener('updatefound', () => {
                    registration.installing.addEventListener('statechange', offer)
                });
                // The offline toast takes the same place, so the offer waits until it leaves.
                window.addEventListener('online', offer);
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState === 'visible' && navigator.onLine) registration.update().catch(() => {})
                })
            })
        }
    })
})(self.RIBBI = self.RIBBI || {})