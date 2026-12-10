/*
 * Public, client-side configuration. Everything here is served to browsers:
 * never place secrets, private keys or personal data in this file.
 * Loaded by pages and by sw.js (importScripts), so it only uses `self`.
 * Integrations stay off while their identifier is empty (onesignal.appId,
 * analytics.measurementId). contact.email and contact.address show in the footer once set.
 * privacy.arcoEmail receives ARCO requests (privacy notice); empty shows the written-request fallback.
 * HTML reads string values with data-config-text / data-config-href (config-bindings.js).
 */
(function(RIBBI) {
    'use strict';

    const release = self.RIBBI_RELEASE;

    RIBBI.config = Object.freeze({
        release,
        meta: Object.freeze({
            appVersion: release.version,
            productionBaseUrl: 'https://www.ribbi.org/'
        }),
        brand: Object.freeze({
            appName: 'RIBBI',
            appShortName: 'RIBBI',
            brandColor: '#00C0F6'
        }),
        contact: Object.freeze({
            whatsappNumber: '528132503031',
            whatsappDisplay: '+52 81 3250 3031',
            email: '',
            address: ''
        }),
        social: Object.freeze({
            youtube: 'https://youtube.com/@ribbioficial',
            facebookEncuentroJuvenil: 'https://www.facebook.com/EncuentroJuvenil',
            facebookCima: 'https://www.facebook.com/cimamexico'
        }),
        privacy: Object.freeze({
            arcoEmail: 'oficina@ibmty.com'
        }),
        onesignal: Object.freeze({
            appId: '82e9c676-41dc-407b-90e9-542acd6663f6',
            safariWebId: 'web.onesignal.auto.4ed285de-faf5-4c6c-a346-3ff91e5aded6'
        }),
        analytics: Object.freeze({
            measurementId: 'G-XY3S5L98NC'
        }),
        links: Object.freeze({
            saucillo: 'https://elsaucillo.org/'
        })
    });
})(self.RIBBI = self.RIBBI || {});