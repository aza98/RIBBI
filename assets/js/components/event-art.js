/* Motion of the camp posters, the clocks and the CIMA recap. */
(function (RIBBI) {
  'use strict';

  RIBBI.register('component:event-art', {
    init() {
      if (!window.gsap || !window.ScrollTrigger) return;
      gsap.registerPlugin(ScrollTrigger);
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const enter = (trigger) => ({ trigger, start: 'top 78%', once: true });
        for (const scene of document.querySelectorAll('.camp-scene')) {
          const rider = scene.querySelector('.ride');
          if (rider) {
            gsap.from(rider, { x: -130, y: -40, duration: 1.25, ease: 'power2.out', scrollTrigger: enter(scene) });
          } else {
            gsap.from(scene.querySelectorAll('.embers circle'), {
              y: 90,
              opacity: 0,
              stagger: 0.14,
              duration: 0.95,
              ease: 'power2.out',
              scrollTrigger: enter(scene)
            });
          }
        }
        for (const clock of document.querySelectorAll('[data-countdown]')) {
          gsap.from(clock.querySelectorAll('b'), {
            y: 8,
            opacity: 0.55,
            stagger: 0.055,
            duration: 0.38,
            ease: 'power2.out',
            scrollTrigger: enter(clock)
          });
        }
        const gallery = document.querySelector('.cima-media');
        if (gallery)
          gsap.from(gallery.querySelectorAll('img'), {
            scale: 1.09,
            stagger: 0.1,
            duration: 0.85,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: enter(gallery)
          });
      });
    }
  });
})((self.RIBBI = self.RIBBI || {}));
