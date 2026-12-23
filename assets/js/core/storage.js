/* localStorage can be blocked: callers must work without it. Values are JSON; null means "not set". */
(function (RIBBI) {
  'use strict';

  const KEYS = Object.freeze({
    theme: 'ribbi:theme',
    lang: 'ribbi:lang',
    whatsappButton: 'ribbi:whatsapp-button',
    consent: 'ribbi:analytics-consent',
    pushPrompt: 'ribbi:push-prompt', // date of «Ahora no»
    installPrompt: 'ribbi:install-prompt', // date of «Ahora no»
    push: 'ribbi:push',
    splash: 'ribbi:splash' // read directly by pages/splash.js
  });

  RIBBI.storage = {
    KEYS,
    get(key) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? null : JSON.parse(raw);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Blocked or full: the value is not remembered.
      }
    }
  };
})((self.RIBBI = self.RIBBI || {}));
