/* One short gesture per illustrated heading. Its layers are ordered <use> elements on a 96 × 80 canvas. */
(function (RIBBI) {
  'use strict';

  const gestures = {
    visit(tl, [map, pin]) {
      tl.from(map, { scaleX: 0.9, svgOrigin: '48 50' }).from(
        pin,
        { y: -12, scale: 0.85, svgOrigin: '59 50', ease: 'back.out(1.8)' },
        0.1
      );
    },
    date(tl, [calendar, check]) {
      tl.from(calendar, { rotation: 7, svgOrigin: '44 14' }).from(
        check,
        { scale: 0.45, svgOrigin: '70 57', ease: 'back.out(2)', duration: 0.38 },
        0.2
      );
    },
    roots(tl, [, sprout, fruit]) {
      tl.from(sprout, { scale: 0.58, rotation: -6, svgOrigin: '46 63', duration: 0.62 }).from(
        fruit,
        { scale: 0.35, svgOrigin: '70 46', ease: 'back.out(1.6)' },
        0.26
      );
    },
    together(tl, [left, right, center]) {
      tl.from(left, { x: -6 }).from(right, { x: 6 }, 0).from(center, { y: 7, scale: 0.9, svgOrigin: '48 72' }, 0.12);
    },
    bible(tl, [book, ribbon]) {
      tl.from(book, { scaleX: 0.76, svgOrigin: '48 62' }).from(
        ribbon,
        { x: -4, scaleY: 0.5, svgOrigin: '68 45', ease: 'power2.inOut' },
        0.14
      );
    },
    privacy(tl, [paper, shield]) {
      tl.from(paper, { rotation: 6, svgOrigin: '45 40' }).from(
        shield,
        { y: 7, scale: 0.78, svgOrigin: '65 48', ease: 'back.out(1.3)' },
        0.12
      );
    },
    settings(tl, [, top, bottom]) {
      tl.from(top, { x: 20, y: -2.1, ease: 'power2.inOut' }).from(
        bottom,
        { x: -20, y: 2.1, ease: 'power2.inOut' },
        0.1
      );
    }
  };

  RIBBI.register('component:visual-title', {
    init() {
      if (!window.gsap || !window.ScrollTrigger) return;
      gsap.registerPlugin(ScrollTrigger);
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        for (const art of document.querySelectorAll('.visual-title > svg[data-art]')) {
          const animate = gestures[art.dataset.art];
          if (!animate) continue;
          const tl = gsap.timeline({
            defaults: { duration: 0.5, ease: 'power2.out' },
            scrollTrigger: { trigger: art, start: 'top 82%', once: true }
          });
          animate(tl, art.children);
        }
      });
    }
  });
})((self.RIBBI = self.RIBBI || {}));
