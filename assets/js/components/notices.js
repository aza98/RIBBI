/*
 * Notices:
 * - Push opt-in (installed app, OneSignal configured, push off) on Inicio and Eventos, where the
 *   reader is already looking at events. It sits in the page flow, after the content and before the
 *   onward links, so it never covers them. «Ahora no» is remembered for 30 days and leaves a
 *   one-line note on where to do it later (Ajustes).
 * - Install offer (web, while the browser can install or on iPhone/iPad) on the public pages: a card
 *   that floats like the analytics one, and waits for it. Closing it (X, Escape or «Entendido»)
 *   folds it for 30 days into the floating «Instalar app» button.
 * - Turning push on or installing shows a short confirmation in the card's place.
 * - Update toast from pwa/updates.js when a new version is waiting.
 * - Offline toast while the connection is down (same message and behavior as IBMty); it also
 *   mirrors the state on <html data-network="online|offline">.
 * RIBBI.notices { renderPush(), renderInstall(), showUpdate(onAccept) }; renderPush emits
 * ribbi:notifications-change so Settings refreshes its switch.
 */
(function(RIBBI) {
    'use strict';
    const STRINGS = {
        notifications: 'Notificaciones',
        pushText: 'Activa las notificaciones para enterarte de eventos y avisos de la Red.',
        pushEnable: 'Activar',
        pushLater: 'Ahora no',
        pushLaterNote: 'Puedes activarlas cuando quieras en Ajustes.',
        pushOn: 'Listo: te avisaremos de eventos y avisos de la Red.',
        pushDenied: 'Bloqueaste las notificaciones. Actívalas desde los ajustes de tu dispositivo.',
        installTitle: 'Instala RIBBI',
        installText: 'Ábrela como una app desde tu pantalla de inicio, sin la barra del navegador.',
        installIos: '<strong>iPhone y iPad:</strong> en el navegador, toca Compartir y elige “Agregar a inicio”.',
        installNow: 'Instalar',
        installGotIt: 'Entendido',
        installLater: 'Ahora no',
        installFab: 'Instalar app',
        installDone: 'Listo: RIBBI ya está en tu pantalla de inicio.',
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
    // RIBBI's diamond behind a phone with a download arrow and a gold spark (colors from tokens.css).
    const INSTALL_ART = `
    <svg class="install-card__art" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <rect class="install-art__ring" x="20" y="20" width="56" height="56" rx="12" transform="rotate(45 48 48)" />
      <rect class="install-art__ground" x="25" y="25" width="46" height="46" rx="9" transform="rotate(45 48 48)" />
      <ellipse class="install-art__shadow" cx="48" cy="80" rx="24" ry="3.5" />
      <rect class="install-art__phone" x="32" y="19" width="32" height="56" rx="7" />
      <rect class="install-art__screen" x="36" y="25" width="24" height="27" rx="4" />
      <rect class="install-art__arrow" x="46.5" y="29" width="3" height="10" rx="1.5" />
      <path class="install-art__arrow" d="M42 38 L48 44.5 L54 38 Z" />
      <rect class="install-art__arrow" x="41" y="46.5" width="14" height="2.6" rx="1.3" />
      <rect class="install-art__line" x="37" y="58" width="22" height="3" rx="1.5" />
      <rect class="install-art__line" x="37" y="64" width="15" height="3" rx="1.5" />
      <path class="install-art__spark" d="M76 26 Q76 30 80 30 Q76 30 76 34 Q76 30 72 30 Q76 30 76 26 Z" />
    </svg>`;

    // After the page's content and before its onward links (.next-pages), or at the end of <main>.
    function place(card) {
        const main = document.querySelector('main');
        main.insertBefore(card, main.querySelector(':scope > .next-pages'));
        RIBBI.emit('offer-change');
    }

    function offer(name, icon, text, ghost, primary, onChoice) {
        const card = RIBBI.consent.card(`consent consent--inline consent--${name}`, name === 'push' ? STRINGS.notifications : STRINGS.installTitle, icon, text, name, ghost, primary);
        card.dataset.state = 'offer';
        card.addEventListener('click', (event) => {
            const choice = event.target.closest(`[data-${name}]`);
            if (choice && card.dataset.state === 'offer') onChoice(card, choice.dataset[name]);
        });
        place(card);
    }

    // A floating card, like the analytics one: art, title, steps, a close button and one action.
    function floatInstall(text, primary) {
        const card = document.createElement('aside');
        card.className = 'consent consent--install install-card';
        card.dataset.state = 'offer';
        card.setAttribute('aria-labelledby', 'install-card-title');
        card.innerHTML = `
        <button class="install-card__close" type="button" data-install="later" aria-label="${STRINGS.installLater}" title="${STRINGS.installLater}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        <div class="install-card__body">${INSTALL_ART}<div><h2 class="install-card__title" id="install-card-title">${STRINGS.installTitle}</h2><p>${text}</p></div></div>
        <div class="consent__actions"><button class="action-link${primary[0] === 'later' ? ' action-link--ghost' : ''}" type="button" data-install="${primary[0]}"><i class="fa-solid ${primary[2]}" aria-hidden="true"></i>${primary[1]}</button></div>`;
        card.addEventListener('click', (event) => {
            const choice = event.target.closest('[data-install]');
            if (choice && card.dataset.state === 'offer') chooseInstall(card, choice.dataset.install);
        });
        document.body.appendChild(card);
    }

    // The offer becomes one line in the same place; keyboard focus stays on it instead of falling to the page.
    // A floating card leaves after a few seconds.
    function settle(card, icon, text) {
        const hadFocus = card.contains(document.activeElement);
        const note = document.createElement('p');
        note.tabIndex = -1;
        note.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i><span></span>`;
        note.lastChild.textContent = text;
        card.dataset.state = 'done';
        card.replaceChildren(note);
        if (hadFocus) note.focus();
        if (!card.classList.contains('consent--inline')) setTimeout(() => card.remove(), 4000);
    }

    // While the browser answers, the buttons stay focusable (aria-disabled) so focus is not lost.
    function pending(card, busy) {
        card.dataset.state = busy ? 'pending' : 'offer';
        for (const button of card.querySelectorAll('button')) button.setAttribute('aria-disabled', String(busy));
    }

    async function choosePush(card, choice) {
        if (choice === 'later') {
            RIBBI.storage.set(KEYS().pushPrompt, Date.now());
            settle(card, 'fa-gear', STRINGS.pushLaterNote);
        } else {
            pending(card, true);
            await RIBBI.push.request().catch(() => {});
            if (RIBBI.push.active) settle(card, 'fa-check', STRINGS.pushOn);
            else if ('Notification' in window && Notification.permission === 'denied') settle(card, 'fa-bell', STRINGS.pushDenied);
            else pending(card, false);
        }
        RIBBI.emit('notifications-change');
    }

    function renderPush() {
        const card = shown('push');
        const denied = 'Notification' in window && Notification.permission === 'denied';
        const wanted = RIBBI.install?.standalone && RIBBI.push?.configured && PUSH_PAGES.includes(page()) &&
            !RIBBI.push.active && !denied && !paused(KEYS().pushPrompt);
        if (card && card.dataset.state === 'offer' && !wanted) card.remove();
        if (wanted && !card) offer('push', 'fa-bell', STRINGS.pushText, ['later', STRINGS.pushLater], ['enable', STRINGS.pushEnable], choosePush);
        RIBBI.emit('notifications-change');
    }

    async function chooseInstall(card, choice) {
        if (choice === 'now') {
            pending(card, true);
            if (await RIBBI.install.prompt() === 'accepted') return settle(card, 'fa-check', STRINGS.installDone);
        }
        // Closed or «Entendido»: the card folds into the floating button, and stays folded for 30 days.
        const hadFocus = card.contains(document.activeElement);
        RIBBI.storage.set(KEYS().installPrompt, Date.now());
        card.remove();
        // A cancelled install leaves nothing to offer on Android until the browser allows it again.
        if (RIBBI.install.available || RIBBI.install.ios) showFab(hadFocus);
    }

    function cardFor() {
        // iPhone and iPad have no install prompt: the card gives the Add to Home Screen steps.
        if (RIBBI.install.available) floatInstall(STRINGS.installText, ['now', STRINGS.installNow, 'fa-download']);
        else floatInstall(STRINGS.installIos, ['later', STRINGS.installGotIt, 'fa-check']);
    }

    // The same offer, folded: one tap installs (or reopens the steps on iPhone and iPad).
    function showFab(focus) {
        if (document.querySelector('.install-fab')) return;
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'install-fab';
        fab.innerHTML = `<i class="fa-solid fa-download" aria-hidden="true"></i><span>${STRINGS.installFab}</span>`;
        fab.addEventListener('click', () => {
            if (RIBBI.install.available) return RIBBI.install.prompt();
            fab.remove();
            cardFor();
            shown('install')?.querySelector('button[data-install]:not(.install-card__close)')?.focus();
        });
        document.body.appendChild(fab);
        if (focus) fab.focus();
    }

    function renderInstall() {
        const card = shown('install');
        const fab = document.querySelector('.install-fab');
        const eligible = !RIBBI.install?.standalone && (RIBBI.install?.available || RIBBI.install?.ios) && INSTALL_PAGES.includes(page());
        const folded = paused(KEYS().installPrompt);
        if (card && card.dataset.state === 'offer' && (!eligible || folded)) card.remove();
        if (fab && !eligible) fab.remove();
        // Waits for the analytics card, which floats in the same place (consent.js renders again after it).
        if (!eligible || document.querySelector('[data-consent]')) return;
        if (folded) showFab(false);
        else if (!card && !fab) cardFor();
    }

    function showUpdate(onAccept) {
        if (document.querySelector('.update-toast')) return;
        const toast = document.createElement('div');
        toast.className = 'update-toast';
        toast.setAttribute('role', 'status');
        toast.innerHTML = `<p>${STRINGS.updateReady}</p><button class="settings__button" type="button"><i class="fa-solid fa-rotate" aria-hidden="true"></i>${STRINGS.updateButton}</button>`;
        toast.querySelector('button').addEventListener('click', onAccept, {
            once: true
        });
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
    RIBBI.notices = {
        renderPush,
        renderInstall,
        showUpdate
    };
    RIBBI.register('component:notices', {
        init(app) {
            app.on('push-change', renderPush);
            app.on('install-change', renderInstall);
            renderPush();
            renderInstall();
            document.addEventListener('keydown', (event) => {
                const card = shown('install');
                if (event.key === 'Escape' && card?.dataset.state === 'offer') chooseInstall(card, 'later');
            });
            window.addEventListener('online', renderNetwork);
            window.addEventListener('offline', renderNetwork);
            renderNetwork();
        }
    });
})(self.RIBBI = self.RIBBI || {});
