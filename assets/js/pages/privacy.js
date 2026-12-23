/* Parts about an integration ([data-feature], [data-feature-any]) show only while it is configured. */
(function (RIBBI) {
  'use strict';
  RIBBI.register('page:privacy', {
    init(app) {
      const active = { analytics: app.config.analytics.measurementId, push: app.config.onesignal.appId };
      document.querySelectorAll('[data-feature]').forEach((element) => {
        element.hidden = !active[element.dataset.feature];
      });
      document.querySelectorAll('[data-feature-any]').forEach((element) => {
        element.hidden = !element.dataset.featureAny.split(' ').some((name) => active[name]);
      });
    }
  });
})((self.RIBBI = self.RIBBI || {}));
