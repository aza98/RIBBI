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
            const offer = (worker) => app.notices.showUpdate(() => {
                accepted = !0;
                worker.postMessage({
                    type: 'SKIP_WAITING'
                })
            });
            app.on('pwa:registered', ({
                detail: registration
            }) => {
                const hasController = () => Boolean(navigator.serviceWorker.controller);
                if (registration.waiting && hasController()) offer(registration.waiting);
                registration.addEventListener('updatefound', () => {
                    const worker = registration.installing;
                    worker.addEventListener('statechange', () => {
                        if (worker.state === 'installed' && hasController()) offer(worker);
                    })
                });
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState === 'visible' && navigator.onLine) registration.update().catch(() => {})
                })
            })
        }
    })
})(self.RIBBI = self.RIBBI || {})