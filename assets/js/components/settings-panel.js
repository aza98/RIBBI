/*
 * Settings form, mounted in every [data-settings-panel]:
 * - the navbar popover (#settings-popover) on every page: web visitors only get Preferencias
 *   (Aspecto, Idioma, Avisos de la Red while OneSignal is configured and Estadísticas de uso while
 *   analytics is) as a small dropdown under the gear;
 * - inline on app/settings.html, which the installed app reaches from the tab bar: the same
 *   Preferencias plus Esta app (version, status, update check, help) and Privacidad
 *   y enlaces, as in IBMty's page.
 * Appearance (RIBBI.theme), language (RIBBI.i18n), notifications, the WhatsApp button (installed
 * app only), analytics consent and the update check. Installation is the install card in notices.js.
 * The markup lives here so every mount stays identical.
 */
(function(RIBBI) {
    'use strict';

    const STRINGS = {
        preferences: 'Preferencias',
        appearance: 'Aspecto',
        themeAuto: 'Auto',
        themeAutoHint: 'Automático sigue el aspecto claro u oscuro de tu dispositivo.',
        themeLight: 'Claro',
        themeDark: 'Oscuro',
        language: 'Idioma',
        notificationsRow: 'Avisos de la Red',
        notificationsUnsupported: 'Este dispositivo no admite notificaciones. En iPhone, instala la app primero.',
        notificationsDenied: 'Bloqueaste las notificaciones. Actívalas desde los ajustes de tu dispositivo.',
        whatsappButton: 'Botón de WhatsApp',
        whatsappNote: 'Muestra un botón flotante para escribirnos por WhatsApp desde cualquier pantalla.',
        groupApp: 'Esta app',
        version: 'Versión',
        checkUpdate: 'Buscar actualizaciones',
        useInstall: 'Instalar y abrir la app',
        useInstallText: 'Puedes usar el sitio sin instalarlo. Si tu navegador lo permite, te ofreceremos instalar la app.',
        guideIphone: 'Guía de instalación para iPhone',
        guideChrome: 'Guía de instalación para Chrome',
        useOffline: 'Qué funciona sin conexión',
        useOfflineText: 'El contenido guardado puede consultarse sin conexión. Los mapas, los videos y los enlaces externos necesitan internet.',
        contactOptions: 'Ver opciones de contacto',
        privacyLinks: 'Privacidad y enlaces',
        analyticsRow: 'Estadísticas de uso',
        analyticsNote: 'Google Analytics nos ayuda a saber qué páginas son útiles. Solo se activa si lo aceptas.',
        saucillo: 'El Saucillo',
        privacy: 'Aviso de privacidad',
        opensNewTab: '(se abre en otra pestaña)',
        online: 'En línea',
        offline: 'Sin conexión',
        offlinePreparing: 'Preparando uso sin conexión…',
        offlineReady: 'Listo sin conexión',
        offlineNone: 'Uso sin conexión no disponible',
        modeApp: 'App instalada',
        modeBrowser: 'Navegador',
        updateReady: 'Hay una nueva versión lista para instalar.',
        updateUnsupported: 'Las actualizaciones automáticas no están disponibles en este navegador.',
        updateNeedsNetwork: 'Necesitas conexión para buscar actualizaciones.',
        updateChecking: 'Buscando…',
        updateDownloading: 'Descargando la actualización…',
        updateNone: 'No se encontró una actualización disponible.',
        updateFailed: 'No se pudo comprobar. Inténtalo de nuevo más tarde.',
        close: 'Cerrar',
        installApp: 'Instalar la app',
        installIos: '<strong>iPhone y iPad:</strong> en el navegador, toca Compartir y elige “Agregar a inicio”.'
    };

    const segment = (name, value, label, swatch = '') => `<label>${swatch}${label}<input type="radio" name="${name}" value="${value}"></label>`;
    const switchRow = (icon, label, name, attributes = '') => `<label class="settings__row"${attributes}><span><i class="${icon}" aria-hidden="true"></i>${label}</span><input class="settings__switch" type="checkbox" role="switch" name="${name}"></label>`;
    const external = `<span class="visually-hidden">${STRINGS.opensNewTab}</span>`;
    // On the settings page and in the web popover: the privacy notice promises it can be turned off at any time.
    const analyticsSwitch = switchRow('fa-solid fa-chart-simple', STRINGS.analyticsRow, 'analytics', ' data-analytics-only hidden');

    const preferences = (page) => `
                <section class="settings__group">${page ? `
                    <h2 class="settings__title">${STRINGS.preferences}</h2>` : ''}
                    <div class="settings__card">
                        <fieldset class="settings__field">
                            <legend>${STRINGS.appearance}</legend>
                            <div class="settings__seg">
                                ${segment('theme', 'light', STRINGS.themeLight, '<span class="settings__swatch settings__swatch--light" aria-hidden="true"></span>')}
                                ${segment('theme', 'dark', STRINGS.themeDark, '<span class="settings__swatch settings__swatch--dark" aria-hidden="true"></span>')}
                                ${segment('theme', 'auto', STRINGS.themeAuto, '<span class="settings__swatch settings__swatch--auto" aria-hidden="true"></span>')}
                            </div>
                        </fieldset>
                        <fieldset class="settings__field">
                            <legend>${STRINGS.language}</legend>
                            <div class="settings__seg">
                                ${segment('language', 'es', '<span lang="es">Español</span>')}
                                ${segment('language', 'en', '<span lang="en">English</span>')}
                            </div>
                        </fieldset>
                        ${switchRow('fa-solid fa-bell', STRINGS.notificationsRow, 'notifications', ' data-push-only hidden')}
                        ${switchRow('fa-brands fa-whatsapp', STRINGS.whatsappButton, 'whatsapp-button', ' data-pwa-only hidden')}${page ? '' : `
                        ${analyticsSwitch}
                        <button class="settings__row" type="button" data-install-row hidden><span><i class="fa-solid fa-download" aria-hidden="true"></i>${STRINGS.installApp}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>`}
                    </div>
                    <p class="settings__text">${STRINGS.themeAutoHint}</p>
                    <p class="settings__text" data-notifications-status hidden></p>
                    <p class="settings__text" data-pwa-only hidden>${STRINGS.whatsappNote}</p>${page ? '' : `
                    <p class="settings__text" id="settings-install-steps" data-install-steps hidden>${STRINGS.installIos}</p>`}
                </section>`;

    const appGroups = () => `
                <section class="settings__group">
                    <h2 class="settings__title">${STRINGS.groupApp}</h2>
                    <div class="settings__card">
                        <div class="settings__app">
                            <div class="settings__app-id">
                                <svg class="brand-mark" viewBox="0 0 1024 1024" width="48" height="48" aria-hidden="true"><use href="${RIBBI.url('assets/icons/app/logo.svg')}#mark"></use></svg>
                                <p><strong data-config-text="brand.appName">RIBBI</strong><span>${STRINGS.version} <span data-config-text="meta.appVersion"></span></span></p>
                            </div>
                            <ul class="settings__chips">
                                <li class="settings__chip" data-network-label></li>
                                <li class="settings__chip" data-offline-label></li>
                                <li class="settings__chip" data-display-label></li>
                            </ul>
                            <div class="settings__actions">
                                <button class="settings__button settings__button--outline" type="button" data-check-update><i class="fa-solid fa-rotate" aria-hidden="true"></i>${STRINGS.checkUpdate}</button>
                            </div>
                            <p class="settings__text" data-update-status role="status"></p>
                        </div>
                        <details data-web-only>
                            <summary class="settings__row"><span><i class="fa-solid fa-download" aria-hidden="true"></i>${STRINGS.useInstall}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
                            <p class="settings__text">${STRINGS.useInstallText}</p>
                            <p class="settings__text"><a href="https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios" target="_blank" rel="noopener">${STRINGS.guideIphone}${external}</a></p>
                            <p class="settings__text"><a href="https://support.google.com/chrome/answer/9658361?hl=es" target="_blank" rel="noopener">${STRINGS.guideChrome}${external}</a></p>
                        </details>
                        <details>
                            <summary class="settings__row"><span><i class="fa-solid fa-globe" aria-hidden="true"></i>${STRINGS.useOffline}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
                            <p class="settings__text">${STRINGS.useOfflineText}</p>
                        </details>
                        <a class="settings__row" href="${RIBBI.url('pages/network.html#colaborar')}"><span><i class="fa-solid fa-envelope" aria-hidden="true"></i>${STRINGS.contactOptions}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a>
                    </div>
                </section>
                <section class="settings__group">
                    <h2 class="settings__title">${STRINGS.privacyLinks}</h2>
                    <div class="settings__card">
                        ${analyticsSwitch}
                        <a class="settings__row" data-config-href="links.saucillo" target="_blank" rel="noopener"><span><i class="fa-solid fa-globe" aria-hidden="true"></i>${STRINGS.saucillo}${external}</span><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                        <a class="settings__row" href="${RIBBI.url('pages/privacy.html')}"><span><i class="fa-solid fa-shield-halved" aria-hidden="true"></i>${STRINGS.privacy}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a>
                    </div>
                    <p class="settings__text" data-analytics-only hidden>${STRINGS.analyticsNote}</p>
                </section>`;

    const form = (page) => `
            <form class="settings">${page ? `
                <div class="settings__cols">
                    <div class="settings__col">${preferences(true)}</div>
                    <div class="settings__col">${appGroups()}</div>
                </div>` : preferences(false)}
            </form>
        `;

    const inputs = (name) => document.querySelectorAll(`input[name="${name}"]`);

    function renderTheme() {
        const choice = RIBBI.theme.mode === 'auto' ? 'auto' : RIBBI.theme.resolved;
        for (const input of inputs('theme')) input.checked = input.value === choice;
    }

    function renderLanguage() {
        for (const input of inputs('language')) input.checked = input.value === RIBBI.i18n.lang;
    }

    function renderWhatsapp() {
        for (const input of inputs('whatsapp-button')) input.checked = !RIBBI.whatsappButton?.hidden;
    }

    function renderAnalytics() {
        for (const row of document.querySelectorAll('[data-analytics-only]')) row.hidden = !RIBBI.analytics?.enabled;
        for (const input of inputs('analytics')) input.checked = RIBBI.storage.get(RIBBI.storage.KEYS.consent) === 'granted';
    }

    function renderNotifications() {
        for (const row of document.querySelectorAll('[data-push-only]')) row.hidden = !RIBBI.push?.configured;
        const supported = 'Notification' in window;
        const permission = supported ? Notification.permission : 'unsupported';
        const message = !RIBBI.push?.configured ? '' : !supported ? STRINGS.notificationsUnsupported : permission === 'denied' ? STRINGS.notificationsDenied : '';
        for (const input of inputs('notifications')) {
            input.disabled = !supported || permission === 'denied';
            input.checked = Boolean(RIBBI.push?.active);
        }
        for (const status of document.querySelectorAll('[data-notifications-status]')) {
            status.textContent = message;
            status.hidden = !message;
        }
    }

    function renderInstall() {
        const installed = Boolean(RIBBI.install?.standalone);
        for (const row of document.querySelectorAll('[data-pwa-only]')) row.hidden = !installed;
        for (const row of document.querySelectorAll('[data-web-only]')) row.hidden = installed;
        // The install offer (notices.js) can be put off for 30 days; this row stays while the browser can install.
        for (const row of document.querySelectorAll('[data-install-row]')) row.hidden = installed || !(RIBBI.install?.available || RIBBI.install?.ios);
    }

    // Chromium installs from its own dialog; iPhone and iPad only have the Add to Home Screen steps.
    function install(row) {
        if (RIBBI.install.available) return RIBBI.install.prompt();
        const steps = document.querySelector('[data-install-steps]');
        steps.hidden = !steps.hidden;
        row.setAttribute('aria-controls', steps.id);
        row.setAttribute('aria-expanded', String(!steps.hidden));
    }

    function setText(selector, text) {
        for (const element of document.querySelectorAll(selector)) element.textContent = text;
    }

    function renderNetwork() {
        setText('[data-network-label]', navigator.onLine ? STRINGS.online : STRINGS.offline);
    }

    function renderMode() {
        setText('[data-display-label]', RIBBI.install?.standalone ? STRINGS.modeApp : STRINGS.modeBrowser);
    }

    function renderOffline() {
        const served = /^https?:$/.test(location.protocol) && window.isSecureContext;
        if (!('serviceWorker' in navigator) || !served) return setText('[data-offline-label]', STRINGS.offlineNone);
        setText('[data-offline-label]', STRINGS.offlinePreparing);
        navigator.serviceWorker.ready.then(() => setText('[data-offline-label]', STRINGS.offlineReady));
    }

    async function checkUpdate(button) {
        const registration = RIBBI.pwa && RIBBI.pwa.registration;
        if (!registration) return setText('[data-update-status]', STRINGS.updateUnsupported);
        if (!navigator.onLine) return setText('[data-update-status]', STRINGS.updateNeedsNetwork);
        for (const each of document.querySelectorAll('[data-check-update]')) each.disabled = true;
        setText('[data-update-status]', STRINGS.updateChecking);
        try {
            await registration.update();
            setText('[data-update-status]', registration.waiting ? STRINGS.updateReady : registration.installing ? STRINGS.updateDownloading : STRINGS.updateNone);
            registration.installing?.addEventListener('statechange', ({
                target
            }) => setText('[data-update-status]', target.state === 'redundant' ? STRINGS.updateFailed : STRINGS.updateReady), {
                once: true
            });
        } catch {
            setText('[data-update-status]', STRINGS.updateFailed);
        } finally {
            for (const each of document.querySelectorAll('[data-check-update]')) each.disabled = false;
        }
    }

    async function setNotifications(enabled) {
        await (enabled ? RIBBI.push.request() : RIBBI.push.disable());
        RIBBI.notices?.renderPush();
    }

    function onChange(event) {
        const input = event.target;
        if (input.name === 'language') RIBBI.i18n.set(input.value);
        else if (input.name === 'theme') RIBBI.theme.set(input.value);
        else if (input.name === 'whatsapp-button') RIBBI.whatsappButton?.setHidden(!input.checked);
        else if (input.name === 'analytics') RIBBI.consent?.set(input.checked ? 'granted' : 'denied');
        else if (input.name === 'notifications') setNotifications(input.checked).catch(() => RIBBI.notices?.renderPush());
    }

    function onClick(event) {
        const update = event.target.closest('[data-check-update]');
        if (update) checkUpdate(update);
        const installRow = event.target.closest('[data-install-row]');
        if (installRow) install(installRow);
    }

    function initPopover() {
        const trigger = document.querySelector('.site-nav__settings');
        const panel = document.getElementById('settings-popover');
        if (!trigger || !panel || typeof panel.togglePopover !== 'function') return;
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-controls', panel.id);
        trigger.setAttribute('aria-expanded', 'false');
        panel.insertAdjacentHTML('afterbegin', `<div class="settings-popover__head"><h2>${STRINGS.preferences}</h2><button class="settings-popover__close" type="button" popovertarget="${panel.id}" popovertargetaction="hide" aria-label="${STRINGS.close}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>`);
        trigger.addEventListener('click', (event) => {
            event.preventDefault();
            panel.togglePopover();
        });
        panel.addEventListener('toggle', (event) => {
            trigger.setAttribute('aria-expanded', String(event.newState === 'open'));
        });
    }

    RIBBI.register('component:settings-panel', {
        init(app) {
            for (const panel of document.querySelectorAll('[data-settings-panel]')) panel.innerHTML = form(Boolean(panel.closest('.settings-page')));
            // Wired before the renders: a content blocker can drop analytics, push or WhatsApp,
            // and the popover, theme and language must keep working without them.
            initPopover();
            document.addEventListener('click', onClick);
            document.addEventListener('change', onChange);
            renderTheme();
            renderLanguage();
            renderWhatsapp();
            renderNotifications();
            renderAnalytics();
            renderInstall();
            renderNetwork();
            renderMode();
            renderOffline();
            app.on('theme-change', renderTheme);
            app.on('language-change', renderLanguage);
            app.on('whatsapp-change', renderWhatsapp);
            app.on('consent-change', renderAnalytics);
            app.on('notifications-change', renderNotifications);
            app.on('install-change', () => {
                renderInstall();
                renderMode();
            });
            window.addEventListener('online', renderNetwork);
            window.addEventListener('offline', renderNetwork);
            window.addEventListener('storage', (event) => {
                if (event.key === app.storage.KEYS.consent || event.key === null) renderAnalytics();
            });
        }
    });
})(self.RIBBI = self.RIBBI || {});