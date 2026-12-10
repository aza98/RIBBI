/*
 * Registers sw.js at the site root (scope = root, updateViaCache: 'none') once the
 * page has loaded. The root comes from the page's manifest link, so it works from
 * any folder and under a sub-path.
 * Emits ribbi:pwa:registered with the registration for updates.js.
 */
(function(RIBBI) {
    'use strict';
    RIBBI.register('pwa:register', {
        init(app) {
            const served = /^https?:$/.test(location.protocol);
            if (!('serviceWorker' in navigator) || !served || !window.isSecureContext) return;
            const root = new URL(app.url('./'));
            const register = () => navigator.serviceWorker.register(new URL('sw.js', root), {
                scope: root.pathname,
                updateViaCache: 'none'
            }).then((registration) => {
                app.pwa = {
                    registration
                };
                app.emit('pwa:registered', registration)
            }).catch((error) => console.warn('RIBBI: service worker not registered', error));
            if (document.readyState === 'complete') register();
            else window.addEventListener('load', register, {
                once: !0
            })
        }
    })
})(self.RIBBI = self.RIBBI || {})