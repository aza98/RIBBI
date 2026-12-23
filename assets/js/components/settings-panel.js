/*
 * Settings form for every [data-settings-panel]: the popover under the gear (web, preferences
 * only) and app/settings.html (also privacy, app status, updates, help and links).
 */
(function (RIBBI) {
  'use strict';

  const STRINGS = {
    settings: 'Ajustes',
    preferences: 'Preferencias',
    appearance: 'Aspecto',
    themeSystem: 'Sistema',
    themeAutoHint: 'Sistema usa el tema de tu dispositivo.',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    language: 'Idioma',
    notificationsRow: 'Avisos de la Red',
    notificationsUnavailable: 'Las notificaciones no están disponibles en este dispositivo.',
    notificationsUnsupported: 'Este dispositivo no admite notificaciones. En iPhone, instala la app primero.',
    notificationsDenied: 'Bloqueaste las notificaciones. Actívalas desde los ajustes de tu dispositivo.',
    whatsappButton: 'Botón de WhatsApp',
    groupApp: 'Esta app',
    privacyGroup: 'Privacidad',
    links: 'Enlaces',
    version: 'Versión',
    checkUpdate: 'Buscar actualizaciones',
    useInstall: 'Instalar y abrir la app',
    useInstallText: 'Puedes usar el sitio sin instalarlo. Si tu navegador lo permite, te ofreceremos instalar la app.',
    guideIphone: 'Guía de instalación para iPhone',
    guideChrome: 'Guía de instalación para Chrome',
    useOffline: 'Qué funciona sin conexión',
    useOfflineText:
      'El contenido guardado puede consultarse sin conexión. Los mapas, los videos y los enlaces externos necesitan internet.',
    contactOptions: 'Opciones de contacto',
    analyticsRow: 'Estadísticas de uso',
    analyticsBrief: 'Si aceptas, Google Analytics mide qué páginas se visitan.',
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
    updateNone: 'Tu app está al día.',
    updateFailed: 'No se pudo comprobar. Inténtalo de nuevo más tarde.',
    close: 'Cerrar',
    installApp: 'Instalar la app',
    installIos: '<strong>iPhone y iPad:</strong> en el navegador, toca Compartir y elige “Agregar a inicio”.'
  };

  function preview(value) {
    const day = '<circle cx="46" cy="13" r="5" fill="var(--color-accent)" stroke="var(--color-ink)"/>';
    const night = '<path d="M45 7a6 6 0 1 0 7 8 7 7 0 0 1-7-8Z" fill="var(--color-accent)"/><path d="M52 6v4m-2-2h4"/>';
    const half = '<path d="M32 3h22a7 7 0 0 1 7 7v22a7 7 0 0 1-7 7H32Z" fill="var(--color-ink)"/>';
    return `
      <svg class="settings__preview" viewBox="0 0 64 42" aria-hidden="true">
        <rect x="3" y="3" width="58" height="36" rx="7" fill="${value === 'dark' ? 'var(--color-ink)' : 'white'}"/>
        ${value === 'auto' ? half : ''}
        <g stroke="${value === 'light' ? 'var(--color-ink)' : 'white'}">${value === 'light' ? day : night}</g>
        <path d="M11 12h15m-15 5h9" stroke="${value === 'dark' ? 'white' : 'var(--color-ink)'}"/>
        <path d="M3 30q13-11 29-2t29-4v8a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7Z" fill="var(--color-brand)"/>
      </svg>`;
  }

  const switchRow = (icon, label, name, attributes = '', description = '') =>
    `<label class="settings__row"${attributes}><span>${RIBBI.icon(icon)}${label}</span><input class="settings__switch" type="checkbox" role="switch" name="${name}"${description ? ` aria-describedby="${description}"` : ''}></label>`;
  const external = `<span class="visually-hidden">${STRINGS.opensNewTab}</span>`;
  const analyticsSwitch = (id) => `
          ${switchRow('stats', STRINGS.analyticsRow, 'analytics', ' data-analytics-only hidden', id)}
          <p class="settings__text" id="${id}" data-analytics-only hidden>${STRINGS.analyticsBrief}</p>`;

  function preferences(page) {
    const segment = (name, value, label, art = '') =>
      `<label>${art}${label}<input type="radio" name="${name}" value="${value}">${page ? RIBBI.icon('check') : ''}</label>`;
    const theme = (value, label, icon) => segment('theme', value, label, page ? preview(value) : RIBBI.icon(icon));
    const statusId = page ? 'page-notifications' : 'menu-notifications';
    const title = `<h2 class="visually-hidden">${STRINGS.preferences}</h2>`;
    const pageRows = switchRow('whatsapp', STRINGS.whatsappButton, 'whatsapp-button', ' data-pwa-only hidden');
    const menuRows = `${analyticsSwitch('menu-analytics')}
          <button class="settings__row" type="button" data-install-row hidden><span>${RIBBI.icon('install')}${STRINGS.installApp}</span>${RIBBI.icon('right')}</button>
          <p class="settings__text" id="settings-install-steps" data-install-steps hidden>${STRINGS.installIos}</p>`;
    return `
      <section class="settings__group">
        ${page ? title : ''}
        <div class="settings__card">
          <fieldset class="settings__field">
            <legend>${RIBBI.icon('auto')}${STRINGS.appearance}</legend>
            <div class="settings__seg settings__themes">
              ${theme('light', STRINGS.themeLight, 'sun')}
              ${theme('dark', STRINGS.themeDark, 'moon')}
              ${theme('auto', STRINGS.themeSystem, 'device')}
            </div>
            ${page ? `<p class="settings__text">${STRINGS.themeAutoHint}</p>` : ''}
          </fieldset>
          <fieldset class="settings__field">
            <legend>${RIBBI.icon('language')}${STRINGS.language}</legend>
            <div class="settings__seg">
              ${segment('language', 'es', '<span lang="es">Español</span>')}
              ${segment('language', 'en', '<span lang="en">English</span>')}
            </div>
          </fieldset>
          ${switchRow('bell', STRINGS.notificationsRow, 'notifications', ' data-push-only hidden', statusId)}
          <p class="settings__text" id="${statusId}" data-notifications-status role="status" hidden></p>
          ${page ? pageRows : menuRows}
        </div>
      </section>`;
  }

  const privacyGroup = () => `
      <section class="settings__group">
        <h2 class="settings__title">${STRINGS.privacyGroup}</h2>
        <div class="settings__card settings__privacy">
          ${analyticsSwitch('page-analytics')}
          <a class="settings__row" href="${RIBBI.url('pages/privacy.html')}"><span>${RIBBI.icon('shield')}${STRINGS.privacy}</span>${RIBBI.icon('right')}</a>
        </div>
      </section>`;

  const appGroups = () => `
      <section class="settings__group">
        <h2 class="settings__title">${STRINGS.groupApp}</h2>
        <div class="settings__card">
          <div class="settings__app">
            <div class="settings__app-id">
              <svg class="brand-mark" viewBox="0 0 1024 1024" width="48" height="48" aria-hidden="true"><use href="${RIBBI.url('assets/icons/app/logo.svg')}#mark"></use></svg>
              <p><strong data-config-text="brand.appName">RIBBI</strong><span>${STRINGS.version} <span data-config-text="meta.appVersion"></span></span></p>
              <span class="settings__chip" data-display-label></span>
            </div>
            <ul class="settings__chips">
              <li class="settings__chip" data-network-label></li>
              <li class="settings__chip" data-offline-label></li>
            </ul>
            <div>
              <button class="settings__button settings__button--outline" type="button" data-check-update>${RIBBI.icon('refresh')}${STRINGS.checkUpdate}</button>
            </div>
            <p class="settings__text" data-update-status role="status"></p>
          </div>
          <details data-web-only>
            <summary class="settings__row"><span>${RIBBI.icon('install')}${STRINGS.useInstall}</span>${RIBBI.icon('down')}</summary>
            <p class="settings__text">${STRINGS.useInstallText}</p>
            <p class="settings__text"><a href="https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios" target="_blank" rel="noopener">${STRINGS.guideIphone}${external}</a></p>
            <p class="settings__text"><a href="https://support.google.com/chrome/answer/9658361?hl=es" target="_blank" rel="noopener">${STRINGS.guideChrome}${external}</a></p>
          </details>
          <details>
            <summary class="settings__row"><span>${RIBBI.icon('offline')}${STRINGS.useOffline}</span>${RIBBI.icon('down')}</summary>
            <p class="settings__text">${STRINGS.useOfflineText}</p>
          </details>
        </div>
      </section>
      <section class="settings__group">
        <h2 class="settings__title">${STRINGS.links}</h2>
        <div class="settings__card">
          <a class="settings__row" href="${RIBBI.url('pages/network.html#colaborar')}"><span>${RIBBI.icon('chat')}${STRINGS.contactOptions}</span>${RIBBI.icon('right')}</a>
          <a class="settings__row" data-config-href="links.saucillo" data-config-optional="links.saucillo" target="_blank" rel="noopener"><span>${RIBBI.icon('tree')}${STRINGS.saucillo}${external}</span>${RIBBI.icon('external')}</a>
        </div>
      </section>`;

  const columns = () => `
    <div class="settings__cols">
      <div class="settings__col">${preferences(true)}${privacyGroup()}</div>
      <div class="settings__col">${appGroups()}</div>
    </div>`;

  const form = (page) => `<form class="settings">${page ? columns() : preferences(false)}</form>`;

  const inputs = (name) => document.querySelectorAll(`input[name="${name}"]`);

  function renderTheme() {
    for (const input of inputs('theme')) input.checked = input.value === RIBBI.theme.mode;
  }

  function renderLanguage() {
    for (const input of inputs('language')) input.checked = input.value === RIBBI.i18n.lang;
  }

  function renderWhatsapp() {
    for (const input of inputs('whatsapp-button')) input.checked = !RIBBI.whatsappButton?.hidden;
  }

  function renderAnalytics() {
    for (const row of document.querySelectorAll('[data-analytics-only]')) row.hidden = !RIBBI.analytics?.enabled;
    for (const input of inputs('analytics'))
      input.checked = RIBBI.storage.get(RIBBI.storage.KEYS.consent) === 'granted';
  }

  function renderNotifications() {
    for (const row of document.querySelectorAll('[data-push-only]')) row.hidden = !RIBBI.push?.configured;
    const supported = 'Notification' in window;
    const permission = supported ? Notification.permission : 'unsupported';
    let message = '';
    if (RIBBI.push?.configured) {
      if (!supported)
        message = RIBBI.install?.standalone ? STRINGS.notificationsUnavailable : STRINGS.notificationsUnsupported;
      else if (permission === 'denied') message = STRINGS.notificationsDenied;
    }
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
    // The install card can be put off for 30 days; this row stays while the browser can install.
    for (const row of document.querySelectorAll('[data-install-row]'))
      row.hidden = installed || !(RIBBI.install?.available || RIBBI.install?.ios);
  }

  // iPhone and iPad only have the Add to Home Screen steps.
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

  function setChip(selector, icon, text) {
    for (const chip of document.querySelectorAll(selector)) chip.innerHTML = RIBBI.icon(icon) + text;
  }

  function renderNetwork() {
    if (navigator.onLine) setChip('[data-network-label]', 'online', STRINGS.online);
    else setChip('[data-network-label]', 'offline', STRINGS.offline);
  }

  function renderMode() {
    if (RIBBI.install?.standalone) setChip('[data-display-label]', 'device', STRINGS.modeApp);
    else setChip('[data-display-label]', 'web', STRINGS.modeBrowser);
  }

  function renderOffline() {
    const served = /^https?:$/.test(location.protocol) && window.isSecureContext;
    if (!('serviceWorker' in navigator) || !served)
      return setChip('[data-offline-label]', 'close', STRINGS.offlineNone);
    setChip('[data-offline-label]', 'install', STRINGS.offlinePreparing);
    navigator.serviceWorker.ready.then(() => setChip('[data-offline-label]', 'saved', STRINGS.offlineReady));
  }

  async function checkUpdate() {
    const registration = RIBBI.pwa && RIBBI.pwa.registration;
    if (!registration) return setText('[data-update-status]', STRINGS.updateUnsupported);
    if (!navigator.onLine) return setText('[data-update-status]', STRINGS.updateNeedsNetwork);
    for (const each of document.querySelectorAll('[data-check-update]')) each.disabled = true;
    setText('[data-update-status]', STRINGS.updateChecking);
    try {
      await registration.update();
      setText(
        '[data-update-status]',
        registration.waiting
          ? STRINGS.updateReady
          : registration.installing
            ? STRINGS.updateDownloading
            : STRINGS.updateNone
      );
      registration.installing?.addEventListener(
        'statechange',
        ({ target }) =>
          setText('[data-update-status]', target.state === 'redundant' ? STRINGS.updateFailed : STRINGS.updateReady),
        { once: true }
      );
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
    if (event.target.closest('[data-check-update]')) checkUpdate();
    const installRow = event.target.closest('[data-install-row]');
    if (installRow) install(installRow);
  }

  function initPopover() {
    if (document.documentElement.dataset.display === 'standalone') return;
    const link = document.querySelector('.site-nav__settings');
    const panel = document.getElementById('settings-popover');
    // Without the Popover API the gear stays a link to app/settings.html.
    if (!link || !panel || !('popoverTargetElement' in HTMLButtonElement.prototype)) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = link.className;
    trigger.title = STRINGS.settings;
    trigger.setAttribute('aria-label', STRINGS.settings);
    trigger.popoverTargetElement = panel;
    trigger.append(...link.childNodes);
    link.replaceWith(trigger);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', panel.id);
    trigger.setAttribute('aria-expanded', 'false');
    panel.insertAdjacentHTML(
      'afterbegin',
      `<div class="settings-popover__head"><h2>${STRINGS.preferences}</h2><button class="settings-popover__close" type="button" popovertarget="${panel.id}" popovertargetaction="hide" aria-label="${STRINGS.close}">${RIBBI.icon('close')}</button></div>`
    );
    const closeOutside = ({ target }) => {
      if (!trigger.contains(target) && !panel.contains(target)) panel.hidePopover();
    };
    panel.addEventListener('toggle', (event) => {
      const open = event.newState === 'open';
      trigger.setAttribute('aria-expanded', String(open));
      if (open) document.addEventListener('focusin', closeOutside);
      else document.removeEventListener('focusin', closeOutside);
    });
  }

  RIBBI.register('component:settings-panel', {
    init(app) {
      for (const panel of document.querySelectorAll('[data-settings-panel]'))
        panel.innerHTML = form(Boolean(panel.closest('.settings-page')));
      // Wired before the renders: a content blocker can drop analytics, push or WhatsApp, and these must still work.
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
})((self.RIBBI = self.RIBBI || {}));
