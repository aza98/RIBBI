/*
 * Floating WhatsApp button. It steps aside while it would cover a control, a map, an offer or the
 * footer. It observes controls, not whole sections: one taller than the screen would hide it for good.
 */
(function (RIBBI) {
  'use strict';
  const read = () => RIBBI.storage.get(RIBBI.storage.KEYS.whatsappButton) === 'hidden';

  function apply() {
    document.documentElement.toggleAttribute('data-whatsapp-hidden', read());
    RIBBI.emit('whatsapp-change');
  }

  function tuck(button) {
    if (!('IntersectionObserver' in window)) return;
    let observer = null;
    const covered = new Set();
    const watch = () => {
      const style = getComputedStyle(button);
      const bottom = parseFloat(style.bottom) || 0;
      const right = parseFloat(style.right) || 0;
      const top = Math.max(0, window.innerHeight - bottom - 64);
      const left = Math.max(0, document.documentElement.clientWidth - right - 64);
      if (observer) observer.disconnect();
      covered.clear();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) covered.add(entry.target);
            else covered.delete(entry.target);
          }
          button.classList.toggle('is-tucked', covered.size > 0);
        },
        { rootMargin: `${-top}px ${-right}px ${-bottom}px ${-left}px` }
      );
      for (const target of document.querySelectorAll(
        '.site-footer, .next-pages, .church-map, .church-nav, .church-card :is(a, button, summary), .home-events, .jump, .ev :is(a, button), .vision-steps, .vision-verse, .story-years, .story-copy .reading-copy, .principles, .network-join .visual-title, .network-beliefs .visual-title, .consent--inline, .privacy-intro a, .privacy-essentials a, .privacy-notice :is(a, button)'
      ))
        observer.observe(target);
    };
    watch();
    window.addEventListener('resize', watch);
    RIBBI.on('offer-change', watch);
    RIBBI.on('churches-rendered', watch);
  }
  RIBBI.whatsappButton = {
    get hidden() {
      return read();
    },
    setHidden(hidden) {
      RIBBI.storage.set(RIBBI.storage.KEYS.whatsappButton, hidden ? 'hidden' : null);
      apply();
    }
  };
  RIBBI.register('component:whatsapp-button', {
    init(app) {
      if (document.querySelector('.tabbar')) {
        const button = document.createElement('a');
        button.className = 'whatsapp-button';
        button.target = '_blank';
        button.rel = 'noopener';
        button.hidden = true;
        button.dataset.configHref = 'contact.whatsappNumber';
        button.dataset.hrefPrefix = 'https://wa.me/';
        button.dataset.configOptional = 'contact.whatsappNumber';
        button.setAttribute('aria-label', 'WhatsApp');
        button.innerHTML = app.icon('whatsapp');
        document.querySelector('main').appendChild(button);
        tuck(button);
      }
      apply();
      window.addEventListener('storage', (event) => {
        if (event.key === app.storage.KEYS.whatsappButton || event.key === null) apply();
      });
    }
  });
})((self.RIBBI = self.RIBBI || {}));
