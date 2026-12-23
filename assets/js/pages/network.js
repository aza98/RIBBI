/* Live church count, and motion only with GSAP and without reduced motion. */
(function (RIBBI) {
  'use strict';

  function initNetworkPage() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      function drawFrom(paths) {
        paths.forEach(function (path) {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        });
      }
      // Keep the plane and the dashed trail on the same curve at every width.
      const path = document.getElementById('flight-path');
      const plane = document.querySelector('.vision-plane');
      const length = path.getTotalLength();
      const flight = { distance: 0 };
      const fly = () => {
        const point = path.getPointAtLength(flight.distance);
        const previous = path.getPointAtLength(Math.max(0, flight.distance - 1));
        const next = path.getPointAtLength(Math.min(length, flight.distance + 1));
        const angle = (Math.atan2(next.y - previous.y, next.x - previous.x) * 180) / Math.PI;
        plane.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
      };
      const original = plane.getAttribute('transform');
      fly();
      gsap
        .timeline({
          scrollTrigger: { trigger: '.vision-scene', start: 'top 85%', once: true },
          defaults: { duration: 3, ease: 'power1.inOut' }
        })
        .from('.vision-sun', { y: 45, duration: 2, ease: 'power2.out' })
        .fromTo('.vision-trace', { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0 }, 0)
        .to(flight, { distance: length, onUpdate: fly }, 0);
      gsap
        .timeline({
          scrollTrigger: { trigger: '.vision-scene', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          defaults: { ease: 'none' }
        })
        .fromTo('.vision-clouds', { x: -32 }, { x: 45 })
        .fromTo('.vision-boat', { x: -36 }, { x: 20 }, 0);

      const generations = document.querySelectorAll('.story-tree__people > g');
      const story = gsap.timeline({
        scrollTrigger: { trigger: '.story-tree', start: 'top 90%', end: 'center 60%', scrub: 0.45 }
      });
      document.querySelectorAll('.story-tree__branches').forEach((group, index) => {
        const paths = group.querySelectorAll('path');
        drawFrom(paths);
        story
          .to(paths, { strokeDashoffset: 0, duration: 0.45, ease: 'none' })
          .from(
            generations[index].children,
            { scale: 0.55, opacity: 0, transformOrigin: '50% 50%', duration: 0.2 },
            '-=.08'
          );
      });
      story.from('.story-tree__future', { opacity: 0, duration: 0.2 }, '-=.1');

      gsap.utils.toArray('.principle').forEach(function (item) {
        const lines = gsap.utils.toArray('.principle-icon__line', item);
        drawFrom(lines);
        gsap
          .timeline({ scrollTrigger: { trigger: item, start: 'top 75%' }, defaults: { ease: 'expo.out' } })
          .to(lines, { strokeDashoffset: 0, duration: 1.2, stagger: 0.12 })
          .from(item.querySelector('.principle-icon__fill'), { scale: 0, duration: 0.8 }, 0.3);
      });
      // Counter-rotate the pans to keep them level.
      gsap.from('.beliefs-balance__beam, .beliefs-balance__pan', {
        svgOrigin: (index) => ['210 50', '76 54', '344 54'][index],
        rotation: (index) => (index === 0 ? -7 : 7),
        duration: 1.3,
        ease: 'back.out(2.5)',
        scrollTrigger: { trigger: '.beliefs-balance', start: 'top 84%', once: true }
      });
      gsap.from('.network-join__path', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        stagger: 0.12,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.network-join__paths', start: 'top 85%' }
      });
      const strokes = gsap.utils.toArray('.signature-line__stroke');
      drawFrom(strokes);
      gsap.to(strokes, {
        strokeDashoffset: 0,
        duration: 0.9,
        stagger: 0.55,
        ease: 'power1.inOut',
        scrollTrigger: { trigger: '.signature-line', start: 'top 80%', once: true }
      });
      // «Leer más» moves everything below it: the triggers need their new places.
      const refresh = () => ScrollTrigger.refresh();
      const folds = document.querySelectorAll('.more');
      folds.forEach((fold) => fold.addEventListener('toggle', refresh));
      return function () {
        folds.forEach((fold) => fold.removeEventListener('toggle', refresh));
        plane.setAttribute('transform', original);
      };
    });
  }
  async function showChurchCount() {
    try {
      const [churches, missionaries] = await Promise.all([RIBBI.churches.list(), RIBBI.churches.missionaries()]);
      const missions = missionaries.length + churches.filter((church) => church.kind === 'mission').length;
      document.getElementById('story-count').textContent =
        `${RIBBI.churches.countLabel(churches.length)} · ${missions} misioneros`;
    } catch {}
  }
  RIBBI.register('page:network', {
    init() {
      showChurchCount();
      initNetworkPage();
    }
  });
})((self.RIBBI = self.RIBBI || {}));
