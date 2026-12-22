/*
 * Floating WhatsApp button, added to <main> on pages with a tab bar (the installed
 * app layout). It stays hidden until config-bindings.js fills its number, and it can
 * be switched off in Settings (html[data-whatsapp-hidden], stored per device).
 * It steps aside while it would cover the footer (which already lists WhatsApp),
 * the onward links, a map's zoom controls, the church arrows or the buttons of an install or push offer
 * (components/notices.js places those after the content and emits ribbi:offer-change).
 * RIBBI.whatsappButton { hidden, setHidden(hidden) }; emits ribbi:whatsapp-change.
 */
(function(RIBBI) {
    'use strict';
    const read = () => RIBBI.storage.get(RIBBI.storage.KEYS.whatsappButton) === 'hidden';

    function apply() {
        document.documentElement.toggleAttribute('data-whatsapp-hidden', read());
        RIBBI.emit('whatsapp-change')
    }

    function tuck(button) {
        if (!('IntersectionObserver' in window)) return;
        let observer = null;
        const covered = new Set();
        const watch = () => {
            const style = getComputedStyle(button);
            const bottom = parseFloat(style.bottom) || 0;
            const right = parseFloat(style.right) || 0;
            const top = Math.max(0, window.innerHeight - bottom - 64);
            const left = Math.max(0, document.documentElement.clientWidth - right - 64);
            if (observer) observer.disconnect();
            covered.clear();
            observer = new IntersectionObserver((entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) covered.add(entry.target);
                    else covered.delete(entry.target)
                }
                button.classList.toggle('is-tucked', covered.size > 0)
            }, {
                rootMargin: `${-top}px ${-right}px ${-bottom}px ${-left}px`
            });
            for (const target of document.querySelectorAll('.site-footer, .next-pages, .church-map, .church-nav, .consent--inline')) observer.observe(target)
        };
        watch();
        window.addEventListener('resize', watch);
        RIBBI.on('offer-change', watch)
    }
    RIBBI.whatsappButton = {
        get hidden() {
            return read()
        },
        setHidden(hidden) {
            RIBBI.storage.set(RIBBI.storage.KEYS.whatsappButton, hidden ? 'hidden' : null);
            apply()
        }
    };
    RIBBI.register('component:whatsapp-button', {
        init(app) {
            if (document.querySelector('.tabbar')) {
                const button = document.createElement('a');
                button.className = 'whatsapp-button';
                button.target = '_blank';
                button.rel = 'noopener';
                button.hidden = !0;
                button.dataset.configHref = 'contact.whatsappNumber';
                button.dataset.hrefPrefix = 'https://wa.me/';
                button.dataset.configOptional = 'contact.whatsappNumber';
                button.setAttribute('aria-label', 'WhatsApp');
                button.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';
                document.querySelector('main').appendChild(button);
                tuck(button)
            }
            apply();
            window.addEventListener('storage', (event) => {
                if (event.key === app.storage.KEYS.whatsappButton || event.key === null) apply();
            })
        }
    })
})(self.RIBBI = self.RIBBI || {})