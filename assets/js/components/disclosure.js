/*
 * Folding panels. A heading button, not <details>, so screen readers keep moving by heading.
 * Closed bodies use hidden="until-found": find in page still reaches and opens them.
 */
(function (RIBBI) {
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
        toggleAll.querySelector('[data-disclosure-label]').textContent = allOpen ? 'Cerrar todo' : 'Abrir todo';
      };
      const setOpen = (panel, open) => {
        body(panel).hidden = open ? false : 'until-found';
        button(panel).setAttribute('aria-expanded', String(open));
        sync();
      };
      panels.forEach((panel) => {
        setOpen(panel, false);
        button(panel).addEventListener('click', () => {
          const closing = isOpen(panel);
          const pinned = closing && panel.getBoundingClientRect().top < button(panel).getBoundingClientRect().top - 1;
          setOpen(panel, !closing);
          if (pinned) panel.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
        body(panel).addEventListener('beforematch', () => setOpen(panel, true));
      });
      if (toggleAll) {
        toggleAll.hidden = false;
        toggleAll.addEventListener('click', () => {
          const opening = !panels.every(isOpen);
          panels.forEach((panel) => setOpen(panel, opening));
        });
        sync();
      }
      const openFromHash = () => {
        const panel = panels.find((item) => `#${item.id}` === location.hash);
        if (panel) setOpen(panel, true);
      };
      openFromHash();
      // A second visit to the same hash does not fire hashchange.
      for (const link of document.querySelectorAll('a[href^="#"]')) {
        link.addEventListener('click', () => {
          if (link.hash === location.hash) openFromHash();
        });
      }
      window.addEventListener('hashchange', openFromHash);
      window.addEventListener('beforeprint', () => panels.forEach((panel) => setOpen(panel, true)));
    }
  });
})((self.RIBBI = self.RIBBI || {}));
