/*
 * Push opt-in (installed app), install offer (web) and the update and offline toasts.
 * When and where each one shows: DESIGN.md, «Components, accessibility and motion».
 */
(function (RIBBI) {
  'use strict';
  const STRINGS = {
    notifications: 'Notificaciones',
    pushText: 'Recibe avisos de próximos eventos y noticias de la Red.',
    pushRetry: 'No pudimos activar los avisos. Vuelve a intentarlo.',
    pushEnable: 'Activar',
    pushLater: 'Ahora no',
    pushLaterNote: 'Puedes activarlas cuando quieras en Ajustes.',
    pushOn: 'Te avisaremos de los próximos eventos.',
    pushDenied: 'Bloqueaste las notificaciones. Actívalas desde los ajustes de tu dispositivo.',
    installTitle: 'Instala RIBBI',
    installText: 'Ábrela con un toque desde tu pantalla de inicio.',
    installIos: 'Toca <strong>Compartir</strong> y elige “Agregar a inicio”.',
    installNow: 'Instalar',
    installFailed: 'No se pudo abrir la instalación. Vuelve a intentarlo desde el navegador.',
    installGotIt: 'Entendido',
    installLater: 'Ahora no',
    installFab: 'Instalar app',
    installDone: 'RIBBI ya está en tu pantalla de inicio.',
    updateReady: 'Hay una nueva versión de RIBBI.',
    updateButton: 'Actualizar',
    offline: 'Sin conexión. Estás viendo el contenido guardado en este dispositivo.'
  };
  const PUSH_PAGES = ['home', 'events'];
  const INSTALL_PAGES = ['home', 'network', 'churches', 'events'];
  const PAUSE = 30 * 24 * 60 * 60 * 1000;
  const KEYS = () => RIBBI.storage.KEYS;
  const page = () => document.body.dataset.page;
  const paused = (key) => {
    const at = RIBBI.storage.get(key);
    return typeof at === 'number' && Date.now() - at < PAUSE;
  };
  const shown = (name) => document.querySelector(`.consent--${name}`);

  // Keep the preview over page links, but only expose its controls after the cookie choice.
  function stackOffer(card) {
    if (shown('analytics')) {
      card.setAttribute('aria-hidden', 'true');
    } else if (card.hasAttribute('aria-hidden')) {
      card.removeAttribute('aria-hidden');
      if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        card.animate?.(
          [{ transform: 'translateY(6px) scale(.95)' }, { transform: 'none' }],
          { duration: 260, easing: 'cubic-bezier(.2, 0, 0, 1)' }
        );
      }
    }
  }

  function canChoose(card) {
    return card?.dataset.state === 'offer' && !card.hasAttribute('aria-hidden');
  }

  // Floating notices change height with language, text size and state.
  function measureFloatingNotice() {
    if (!('ResizeObserver' in window)) return;
    const measure = new ResizeObserver(([{ target }]) => {
      // Opening the navbar hides the notice for a moment: keep the scroll position.
      if (!target.offsetHeight) return;
      document.documentElement.style.setProperty('--notice-height', target.offsetHeight + 'px');
    });
    function watch() {
      measure.disconnect();
      const notice = document.querySelector('body > .consent:not([aria-hidden=true]), body > .install-fab');
      if (notice) measure.observe(notice);
      else document.documentElement.style.removeProperty('--notice-height');
    }
    new MutationObserver(watch).observe(document.body, { childList: true });
    watch();
  }

  function offerPush() {
    const card = RIBBI.consent.card({
      className: 'consent consent--push',
      title: STRINGS.notifications,
      art: 'bell-art',
      text: STRINGS.pushText,
      action: 'push',
      secondary: ['later', STRINGS.pushLater],
      primary: ['enable', STRINGS.pushEnable]
    });
    card.dataset.state = 'offer';
    card.addEventListener('click', (event) => {
      const choice = event.target.closest('[data-push]');
      if (choice && canChoose(card)) choosePush(card, choice.dataset.push);
    });
    document.body.appendChild(card);
    return card;
  }

  function floatInstall(text, primary) {
    const card = RIBBI.consent.card({
      className: 'consent consent--install install-card',
      title: STRINGS.installTitle,
      art: 'install-art',
      text,
      action: 'install',
      close: STRINGS.installLater,
      primary
    });
    card.dataset.state = 'offer';
    card.addEventListener('click', (event) => {
      const choice = event.target.closest('[data-install]');
      if (choice && canChoose(card)) chooseInstall(card, choice.dataset.install);
    });
    document.body.appendChild(card);
    return card;
  }

  // Keyboard focus stays on this line instead of falling to the page.
  function settle(card, icon, text) {
    const hadFocus = card.contains(document.activeElement);
    const note = document.createElement('p');
    note.tabIndex = -1;
    note.innerHTML = `${RIBBI.icon(icon)}<span></span>`;
    note.lastChild.textContent = text;
    card.removeAttribute('aria-busy');
    card.removeAttribute('aria-labelledby');
    card.setAttribute('role', 'status');
    card.dataset.state = 'done';
    card.replaceChildren(note);
    if (hadFocus) note.focus();
    setTimeout(() => card.remove(), 4000);
  }

  // While the browser answers, aria-disabled keeps the buttons focusable.
  function pending(card, busy) {
    card.dataset.state = busy ? 'pending' : 'offer';
    card.setAttribute('aria-busy', String(busy));
    for (const button of card.querySelectorAll('button')) button.setAttribute('aria-disabled', String(busy));
  }

  async function choosePush(card, choice) {
    if (choice === 'later') {
      RIBBI.storage.set(KEYS().pushPrompt, Date.now());
      settle(card, 'settings', STRINGS.pushLaterNote);
    } else {
      pending(card, true);
      await RIBBI.push.request().catch(() => {});
      if (RIBBI.push.active) settle(card, 'check', STRINGS.pushOn);
      else if ('Notification' in window && Notification.permission === 'denied')
        settle(card, 'bell', STRINGS.pushDenied);
      else {
        pending(card, false);
        const message = card.querySelector('.consent__body p');
        message.setAttribute('role', 'status');
        message.textContent = STRINGS.pushRetry;
      }
    }
    RIBBI.emit('notifications-change');
  }

  function renderPush() {
    const card = shown('push');
    const wanted =
      RIBBI.install?.standalone &&
      RIBBI.push?.configured &&
      PUSH_PAGES.includes(page()) &&
      'Notification' in window &&
      !RIBBI.push.active &&
      Notification.permission !== 'denied' &&
      !paused(KEYS().pushPrompt);
    if (card && card.dataset.state === 'offer' && !wanted) card.remove();
    if (wanted) stackOffer(card || offerPush());
    RIBBI.emit('notifications-change');
  }

  async function chooseInstall(card, choice) {
    if (choice === 'now') {
      pending(card, true);
      try {
        if ((await RIBBI.install.prompt()) === 'accepted') return settle(card, 'check', STRINGS.installDone);
      } catch {
        return settle(card, 'install', STRINGS.installFailed);
      }
    }
    const hadFocus = card.contains(document.activeElement);
    RIBBI.storage.set(KEYS().installPrompt, Date.now());
    card.remove();
    // After a cancelled install, Android offers nothing until the browser allows it again.
    if (RIBBI.install.available || RIBBI.install.ios) showFab(hadFocus);
  }

  function cardFor() {
    // iPhone and iPad have no install prompt: show the Add to Home Screen steps.
    if (RIBBI.install.available) return floatInstall(STRINGS.installText, ['now', STRINGS.installNow, 'install']);
    return floatInstall(STRINGS.installIos, ['later', STRINGS.installGotIt, 'check']);
  }

  function showFab(focus) {
    if (document.querySelector('.install-fab')) return;
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'install-fab';
    fab.innerHTML = `${RIBBI.icon('install')}<span>${STRINGS.installFab}</span>`;
    fab.addEventListener('click', () => {
      fab.remove();
      const card = cardFor();
      card.querySelector('.consent__actions button').focus({ preventScroll: true });
      if (RIBBI.install.available) chooseInstall(card, 'now');
    });
    document.body.appendChild(fab);
    if (focus) fab.focus();
  }

  function renderInstall() {
    const card = shown('install');
    const fab = document.querySelector('.install-fab');
    const eligible =
      !RIBBI.install?.standalone && (RIBBI.install?.available || RIBBI.install?.ios) && INSTALL_PAGES.includes(page());
    const folded = paused(KEYS().installPrompt);
    if (card && card.dataset.state === 'offer' && (!eligible || folded)) card.remove();
    if (fab && !eligible) fab.remove();
    if (!eligible) return;
    if (folded) {
      if (!shown('analytics')) showFab(false);
    } else if (!fab) stackOffer(card || cardFor());
  }

  function showUpdate(onAccept) {
    if (document.querySelector('.update-toast')) return;
    const toast = document.createElement('div');
    toast.className = 'update-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `<p>${STRINGS.updateReady}</p><button class="settings__button" type="button">${RIBBI.icon('refresh')}${STRINGS.updateButton}</button>`;
    toast.querySelector('button').addEventListener('click', onAccept, { once: true });
    document.body.appendChild(toast);
  }

  function renderNetwork() {
    const online = navigator.onLine;
    document.documentElement.dataset.network = online ? 'online' : 'offline';
    const toast = document.querySelector('.update-toast--offline');
    if (online) return toast?.remove();
    if (toast) return;
    const element = document.createElement('div');
    element.className = 'update-toast update-toast--offline';
    element.setAttribute('role', 'status');
    element.innerHTML = `<p>${STRINGS.offline}</p>`;
    document.body.appendChild(element);
  }
  RIBBI.notices = { renderPush, renderInstall, showUpdate };
  RIBBI.register('component:notices', {
    init(app) {
      measureFloatingNotice();
      app.on('push-change', renderPush);
      app.on('install-change', renderInstall);
      renderPush();
      renderInstall();
      document.addEventListener('keydown', (event) => {
        const card = shown('install');
        if (event.key === 'Escape' && canChoose(card) && card.offsetHeight)
          chooseInstall(card, 'later');
      });
      window.addEventListener('online', renderNetwork);
      window.addEventListener('offline', renderNetwork);
      renderNetwork();
    }
  });
})((self.RIBBI = self.RIBBI || {}));
