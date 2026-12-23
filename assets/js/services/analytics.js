/* Google Analytics 4 with Consent Mode: gtag.js loads only after the visitor accepts. */
(function (RIBBI) {
  'use strict';
  let started = false;
  const config = () => RIBBI.config.analytics;

  function ensureGtag() {
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
      window.gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
  }

  function applyConsent() {
    if (!RIBBI.analytics.enabled) return;
    ensureGtag();
    if (RIBBI.storage.get(RIBBI.storage.KEYS.consent) !== 'granted') {
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
      return;
    }
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    if (!started) {
      started = true;
      const id = config().measurementId;
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.appendChild(script);
      window.gtag('js', new Date());
      window.gtag('config', id);
    }
  }
  RIBBI.analytics = {
    get enabled() {
      return Boolean(config().measurementId);
    },
    applyConsent
  };
})((self.RIBBI = self.RIBBI || {}));
