/* Analytics consent card, shown until the visitor chooses. notices.js reuses its markup. */
(function (RIBBI) {
  'use strict';

  const STRINGS = {
    title: 'Cookies de Google Analytics',
    text: '¿Podemos medir las visitas?',
    accept: 'Aceptar',
    reject: 'Rechazar',
    privacy: 'Privacidad'
  };

  // One labelled region per choice. Only the install offer can fold into a shortcut.
  function card({ className, title, art, text, action, secondary, primary, close }) {
    const element = document.createElement('div');
    element.className = className;
    element.setAttribute('role', 'region');
    element.setAttribute('aria-labelledby', `${action}-title`);
    const button = ([value, label, icon], outline = false) =>
      `<button class="action-link${outline ? ' action-link--ghost' : ''}" type="button" data-${action}="${value}">${icon ? RIBBI.icon(icon) : ''}${label}</button>`;
    element.innerHTML = `
      <div class="consent__body">
        <svg class="consent__art" viewBox="0 0 64 64" aria-hidden="true"><use href="${RIBBI.url('assets/icons/ui.svg')}#${art}"></use></svg>
        <div>
          <h2 class="consent__title" id="${action}-title">${title}</h2>
          <p>${text}</p>
        </div>
        ${close ? `<button class="install-card__close" type="button" data-install="later" aria-label="${close}" title="${close}">${RIBBI.icon('close')}</button>` : ''}
      </div>
      <div class="consent__actions">
        ${secondary ? button(secondary, true) : ''}
        ${button(primary, primary[0] === 'later')}
      </div>
    `;
    return element;
  }

  function set(value) {
    RIBBI.storage.set(RIBBI.storage.KEYS.consent, value);
    RIBBI.analytics.applyConsent();
    RIBBI.emit('consent-change', value);
  }

  RIBBI.consent = { card, set };

  RIBBI.register('component:consent', {
    init(app) {
      if (!app.analytics.enabled) return;
      app.analytics.applyConsent();
      if (app.storage.get(app.storage.KEYS.consent)) return;
      const intro = document.querySelector('.privacy-intro');
      const privacy = document.querySelector(':root[data-display=standalone] .settings__privacy');
      const text =
        intro || privacy
          ? STRINGS.text
          : `${STRINGS.text} <a href="${app.url('pages/privacy.html')}">${STRINGS.privacy}</a>`;
      const banner = card({
        className: 'consent consent--analytics',
        title: STRINGS.title,
        art: 'cookie-art',
        text,
        action: 'consent',
        secondary: ['denied', STRINGS.reject],
        primary: ['granted', STRINGS.accept]
      });
      banner.addEventListener('click', (event) => {
        const choice = event.target.closest('[data-consent]');
        if (!choice) return;
        set(choice.dataset.consent);
        privacy?.querySelector('input[name="analytics"]')?.focus({ preventScroll: true });
      });
      // The switch under the gear answers the same question.
      app.on('consent-change', () => {
        const keyboard = banner.querySelector(':focus-visible');
        banner.remove();
        RIBBI.notices.renderPush();
        RIBBI.notices.renderInstall();
        if (keyboard)
          document.querySelector('[data-push=later], .install-card__close, .install-fab')?.focus({ preventScroll: true });
      });
      if (intro || privacy) banner.classList.add('consent--inline');
      if (privacy) privacy.prepend(banner);
      else (intro || document.body).appendChild(banner);
    }
  });
})((self.RIBBI = self.RIBBI || {}));
