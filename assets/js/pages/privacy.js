/*
 * Privacy: the parts of the notice that describe an integration show only while that
 * integration is configured. [data-feature="analytics|push"] marks one part;
 * [data-feature-any="analytics push"] marks a group that shows while any of them is on.
 */
(function(RIBBI) {
    'use strict';
    RIBBI.register('page:privacy', {
        init(app) {
            const active = {
                analytics: app.config.analytics.measurementId,
                push: app.config.onesignal.appId
            };
            document.querySelectorAll('[data-feature]').forEach((element) => {
                element.hidden = !active[element.dataset.feature]
            });
            document.querySelectorAll('[data-feature-any]').forEach((element) => {
                element.hidden = !element.dataset.featureAny.split(' ').some((name) => active[name])
            })
        }
    })
})(self.RIBBI = self.RIBBI || {})