/*
 * Notices:
 * - Offers that sit in the page flow, after the content and before the onward links, so they never
 *   cover it: the push opt-in (installed app, OneSignal configured, push off) on Inicio and Eventos,
 *   where the reader is already looking at events, and the install offer (web, while the browser
 *   can install or on iPhone/iPad) on the public pages. «Ahora no» is remembered for 30 days and
 *   leaves a one-line note on where to do it later (Ajustes); then the offer returns once more.
 *   Installing or turning push on shows a short confirmation in its place.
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
        installTitle: 'Instalar la app',
        installText: 'Instala RIBBI para abrirla como una app desde tu pantalla de inicio.',
        installIos: '<strong>iPhone y iPad:</strong> en el navegador, toca Compartir y elige “Agregar a inicio”.',
        installNow: 'Instalar',
        installGotIt: 'Entendido',
        installLater: 'Ahora no',
        installLaterNote: 'Puedes instalarla cuando quieras desde Ajustes.',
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

    // The offer becomes one line in the same place; keyboard focus stays on it instead of falling to the page.
    function settle(card, icon, text) {
        const hadFocus = card.contains(document.activeElement);
        const note = document.createElement('p');
        note.tabIndex = -1;
        note.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i><span></span>`;
        note.lastChild.textContent = text;
        card.dataset.state = 'done';
        card.replaceChildren(note);
        if (hadFocus) note.focus();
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
        const wanted = RIBBI.install.standalone && RIBBI.push?.configured && PUSH_PAGES.includes(page()) &&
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
        RIBBI.storage.set(KEYS().installPrompt, Date.now());
        settle(card, 'fa-gear', STRINGS.installLaterNote);
    }

    function renderInstall() {
        const card = shown('install');
        const wanted = !RIBBI.install.standalone && (RIBBI.install.available || RIBBI.install.ios) &&
            INSTALL_PAGES.includes(page()) && !paused(KEYS().installPrompt);
        if (card && card.dataset.state === 'offer' && !wanted) card.remove();
        if (!wanted || card) return;
        // iPhone and iPad have no install prompt: the card gives the Add to Home Screen steps.
        if (RIBBI.install.available) offer('install', 'fa-download', STRINGS.installText, ['later', STRINGS.installLater], ['now', STRINGS.installNow], chooseInstall);
        else offer('install', 'fa-download', STRINGS.installIos, null, ['later', STRINGS.installGotIt], chooseInstall);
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
            window.addEventListener('online', renderNetwork);
            window.addEventListener('offline', renderNetwork);
            renderNetwork();
        }
    });
})(self.RIBBI = self.RIBBI || {});
