/*
 * Install guidance: keeps the beforeinstallprompt event (Chromium) so the install card
 * (components/notices.js) can offer it, and tells whether the app runs installed.
 * RIBBI.install { available, standalone, ios, prompt() }; prompt() resolves to 'accepted',
 * 'dismissed' or 'unavailable'; emits ribbi:install-change.
 */
(function(RIBBI) {
    'use strict';
    let deferred = null;
    RIBBI.install = {
        get available() {
            return deferred !== null
        },
        get standalone() {
            return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === !0
        },
        get ios() {
            return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
        },
        async prompt() {
            if (!deferred) return 'unavailable';
            const event = deferred;
            deferred = null;
            RIBBI.emit('install-change');
            await event.prompt();
            return (await event.userChoice).outcome
        }
    };
    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        deferred = event;
        RIBBI.emit('install-change')
    });
    window.addEventListener('appinstalled', () => {
        deferred = null;
        RIBBI.emit('install-change')
    })
})(self.RIBBI = self.RIBBI || {})