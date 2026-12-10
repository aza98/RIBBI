/*
 * Marks the current page in the navbar and tab bar (aria-current, from
 * body[data-page] and [data-nav-id]) and turns the navbar into a collapsible
 * menu on small screens (.is-enhanced; closes on a link, the gear or Escape).
 */
(function(RIBBI) {
    'use strict';
    const STRINGS = {
        menuOpen: 'Abrir menú',
        menuClose: 'Cerrar menú'
    };

    function markActive() {
        for (const item of document.querySelectorAll('[data-nav-id]')) {
            if (item.dataset.navId === document.body.dataset.page) item.setAttribute('aria-current', 'page');
            else item.removeAttribute('aria-current')
        }
    }

    function initMenu() {
        const nav = document.querySelector('.site-nav');
        const button = nav && nav.querySelector('.site-nav__menu');
        if (!button) return;
        const setOpen = (open) => {
            nav.classList.toggle('is-open', open);
            button.setAttribute('aria-expanded', String(open));
            button.setAttribute('aria-label', open ? STRINGS.menuClose : STRINGS.menuOpen);
            button.querySelector('i').className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'
        };
        button.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
        nav.addEventListener('click', (event) => {
            if (event.target.closest('a, .site-nav__settings')) setOpen(!1);
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && nav.classList.contains('is-open')) {
                setOpen(!1);
                button.focus()
            }
        });
        nav.classList.add('is-enhanced')
    }
    RIBBI.register('component:navigation', {
        init() {
            markActive();
            initMenu()
        }
    })
})(self.RIBBI = self.RIBBI || {})