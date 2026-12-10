/*
 * Safe wrapper around localStorage.
 * Storage can be blocked (private mode, policies); callers must keep working.
 * Every persisted key is declared in KEYS so ownership and migrations are visible.
 * Values are JSON; null means "not set".
 */
(function(RIBBI) {
    'use strict';

    const KEYS = Object.freeze({
        theme: 'ribbi:theme',
        lang: 'ribbi:lang',
        whatsappButton: 'ribbi:whatsapp-button',
        consent: 'ribbi:analytics-consent',
        pushPrompt: 'ribbi:push-prompt',       // components/notices.js: date of «Ahora no» on the push offer
        installPrompt: 'ribbi:install-prompt', // components/notices.js: date of «Ahora no» on the install offer
        push: 'ribbi:push',
        splash: 'ribbi:splash'                 // pages/splash.js (reads it directly): the intro was shown once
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
                // Blocked or full storage: the value simply is not remembered.
            }
        }
    };

    try {
        Object.keys(localStorage).filter((key) => key.startsWith('ribbi-')).forEach((key) => localStorage.removeItem(key));
    } catch {
        // Blocked storage: there is nothing to clean.
    }
})(self.RIBBI = self.RIBBI || {});