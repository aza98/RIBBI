/*
 * Marks the current page in the navbar and tab bar, and makes the navbar a collapsible menu
 * on small screens.
 */
(function (RIBBI) {
  'use strict';
  const STRINGS = { menuOpen: 'Abrir menú', menuClose: 'Cerrar menú' };

  function markActive() {
    for (const item of document.querySelectorAll('[data-nav-id]')) {
      if (item.dataset.navId === document.body.dataset.page) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
  }

  function initMenu() {
    const nav = document.querySelector('.site-nav');
    const button = nav && nav.querySelector('.site-nav__menu');
    if (!button) return;
    if (document.documentElement.dataset.display === 'standalone') {
      nav.classList.add('is-enhanced');
      initTabbar();
      return;
    }
    button.insertAdjacentHTML('beforeend', RIBBI.icon('close'));
    const setOpen = (open) => {
      if (open === nav.classList.contains('is-open')) return;
      nav.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? STRINGS.menuClose : STRINGS.menuOpen);
    };
    button.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a, .site-nav__settings')) setOpen(false);
    });
    const closeOutside = (event) => {
      if (!nav.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    for (const query of ['(min-width: 992px) and (min-width: 62em)', '(orientation: landscape)']) {
      window.matchMedia(query).addEventListener('change', () => setOpen(false));
    }
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        button.focus();
      }
    });
    nav.classList.add('is-enhanced');
  }

  // Each tab opens a new document: pass the tapped id so that page finishes the gesture of the icon.
  function initTabGestures(bar) {
    const key = 'ribbi:tab-press';
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let pressed;
    try {
      pressed = sessionStorage.getItem(key);
      if (pressed) sessionStorage.removeItem(key);
    } catch {
      return;
    }
    const active = bar.querySelector('[aria-current="page"]');
    if (active && pressed === active.dataset.navId && motion.matches) {
      const clear = () => active.classList.remove('is-arriving');
      active.addEventListener('animationend', clear, { once: true });
      active.addEventListener('animationcancel', clear, { once: true });
      active.classList.add('is-arriving');
    }
    bar.addEventListener('click', (event) => {
      const tab = event.target.closest('.tabbar__item');
      if (
        !tab ||
        !motion.matches ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      try {
        sessionStorage.setItem(key, tab.dataset.navId);
      } catch {}
    });
  }

  function initTabbar() {
    const bar = document.querySelector('.tabbar');
    if (!bar) return;
    initTabGestures(bar);
    // After the browser's own focus scroll, reveal controls still behind the fixed bar.
    document.querySelector('main').addEventListener(
      'focusin',
      ({ target }) => {
        if (!target.matches(':focus-visible') || target.matches('main, .whatsapp-button')) return;
        requestAnimationFrame(() => {
          if (document.activeElement !== target) return;
          // Radios and switches can have a taller label at large text sizes.
          const box = (target.closest('.settings-page label') || target).getBoundingClientRect();
          const tabs = bar.getBoundingClientRect();
          if (box.right <= tabs.left || box.left >= tabs.right || box.bottom + 6 <= tabs.top) return;
          window.scrollBy({ top: box.bottom - tabs.top + 12, behavior: 'instant' });
        });
      },
      true
    );
    // Larger text can move tabs onto a second row.
    if (!('ResizeObserver' in window)) return;
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--tabbar-height', bar.offsetHeight + 'px');
    }).observe(bar);
  }

  RIBBI.register('component:navigation', {
    init() {
      markActive();
      initMenu();
    }
  });
})((self.RIBBI = self.RIBBI || {}));
