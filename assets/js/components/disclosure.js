/*
 * Folding panels: [data-disclosure] holds a heading with a .disclosure__summary button and a
 * .disclosure__body. A heading button, not <details>, so screen readers keep moving by heading.
 * Without JavaScript every panel stays open. Closed bodies use hidden="until-found", so find in
 * page still reaches (and opens) them. A [data-disclosure-all] button opens or closes every panel,
 * a link to a panel's id (privacy.html#arco) opens it, and everything opens before printing.
 */
(function(RIBBI) {
    'use strict';
    RIBBI.register('component:disclosure', {
        init() {
            const panels = Array.from(document.querySelectorAll('[data-disclosure]'));
            if (!panels.length) return;
            const toggleAll = document.querySelector('[data-disclosure-all]');
            const button = (panel) => panel.querySelector('.disclosure__summary');
            const body = (panel) => panel.querySelector('.disclosure__body');
            const isOpen = (panel) => !body(panel).hidden;
            const sync = () => {
                if (!toggleAll) return;
                const allOpen = panels.every(isOpen);
                toggleAll.setAttribute('aria-expanded', String(allOpen));
                toggleAll.querySelector('[data-disclosure-label]').textContent = allOpen ? 'Cerrar todo' : 'Abrir todo'
            };
            const setOpen = (panel, open) => {
                body(panel).hidden = open ? !1 : 'until-found';
                button(panel).setAttribute('aria-expanded', String(open));
                sync()
            };
            panels.forEach((panel) => {
                setOpen(panel, !1);
                button(panel).addEventListener('click', () => setOpen(panel, !isOpen(panel)));
                body(panel).addEventListener('beforematch', () => setOpen(panel, !0))
            });
            if (toggleAll) {
                toggleAll.hidden = !1;
                toggleAll.addEventListener('click', () => {
                    const opening = !panels.every(isOpen);
                    panels.forEach((panel) => setOpen(panel, opening))
                });
                sync()
            }
            const openFromHash = () => {
                const panel = panels.find((item) => `#${item.id}` === location.hash);
                if (panel) setOpen(panel, !0);
            };
            openFromHash();
            window.addEventListener('hashchange', openFromHash);
            window.addEventListener('beforeprint', () => panels.forEach((panel) => setOpen(panel, !0)))
        }
    })
})(self.RIBBI = self.RIBBI || {})