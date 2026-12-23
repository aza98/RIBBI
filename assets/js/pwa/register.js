/* The site root comes from the manifest link, so it works from any folder and under a sub-path. */
(function (RIBBI) {
  'use strict';
  RIBBI.register('pwa:register', {
    init(app) {
      const served = /^https?:$/.test(location.protocol);
      if (!('serviceWorker' in navigator) || !served || !window.isSecureContext) return;
      const root = new URL(app.url('./'));
      const register = () =>
        navigator.serviceWorker
          .register(new URL('sw.js', root), { scope: root.pathname, updateViaCache: 'none' })
          .then((registration) => {
            app.pwa = { registration };
            app.emit('pwa:registered', registration);
          })
          .catch((error) => console.warn('RIBBI: service worker not registered', error));
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    }
  });
})((self.RIBBI = self.RIBBI || {}));
