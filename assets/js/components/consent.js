/*
 * Analytics consent banner (only while analytics is configured and the visitor has
 * not chosen yet) and the card markup it shares with the push opt-in (notices.js).
 * RIBBI.consent { card(...), set(value) } with value 'granted' | 'denied';
 * emits ribbi:consent-change.
 */
(function(RIBBI) {
    'use strict';

    const STRINGS = {
        title: 'Cookies de analítica',
        text: 'Usamos Google Analytics para saber qué páginas son útiles. Tú decides.',
        accept: 'Aceptar',
        reject: 'Rechazar',
        privacy: 'Aviso de privacidad'
    };

    // A card with a message and two buttons, or only the primary one when ghost is null.
    function card(className, label, icon, text, action, ghost, primary) {
        const element = document.createElement('div');
        element.className = className;
        element.setAttribute('role', 'region');
        element.setAttribute('aria-label', label);
        element.innerHTML = `
        <p><i class="fa-solid ${icon}" aria-hidden="true"></i><span>${text}</span></p>
        <div class="consent__actions">
            ${ghost ? `<button class="action-link action-link--ghost" type="button" data-${action}="${ghost[0]}">${ghost[1]}</button>` : ''}
            <button class="action-link" type="button" data-${action}="${primary[0]}">${primary[1]}</button>
        </div>
    `;
        return element;
    }

    function set(value) {
        RIBBI.storage.set(RIBBI.storage.KEYS.consent, value);
        RIBBI.analytics.applyConsent();
        RIBBI.emit('consent-change', value);
    }

    RIBBI.consent = {
        card,
        set
    };

    RIBBI.register('component:consent', {
        init(app) {
            if (!app.analytics.enabled) return;
            app.analytics.applyConsent();
            if (app.storage.get(app.storage.KEYS.consent)) return;
            const text = `${STRINGS.text} <a href="${app.url('pages/privacy.html')}">${STRINGS.privacy}</a>`;
            const banner = card('consent', STRINGS.title, 'fa-cookie-bite', text, 'consent', ['denied', STRINGS.reject], ['granted', STRINGS.accept]);
            banner.addEventListener('click', (event) => {
                const choice = event.target.closest('[data-consent]');
                if (choice) set(choice.dataset.consent);
            });
            // The switch under the gear answers the same question.
            app.on('consent-change', () => {
                banner.remove();
                RIBBI.notices.renderPush();
                RIBBI.notices.renderInstall();
            });
            document.body.appendChild(banner);
        }
    });
})(self.RIBBI = self.RIBBI || {});