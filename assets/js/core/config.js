/*
 * Public configuration, served to browsers: never place secrets here.
 * An empty value turns its feature off or hides it.
 */
(function (RIBBI) {
  'use strict';

  RIBBI.config = Object.freeze({
    meta: Object.freeze({ appVersion: self.RIBBI_RELEASE.version }),
    brand: Object.freeze({ appName: 'RIBBI', appShortName: 'RIBBI' }),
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
    privacy: Object.freeze({ arcoEmail: 'oficina@ibmty.com' }),
    onesignal: Object.freeze({
      appId: '82e9c676-41dc-407b-90e9-542acd6663f6',
      safariWebId: 'web.onesignal.auto.4ed285de-faf5-4c6c-a346-3ff91e5aded6'
    }),
    analytics: Object.freeze({ measurementId: 'G-XY3S5L98NC' }),
    links: Object.freeze({ saucillo: 'https://elsaucillo.org/' })
  });
})((self.RIBBI = self.RIBBI || {}));
