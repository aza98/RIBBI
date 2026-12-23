/*
 * The browser scrolls to #hash before the layout settles and lands short: align again,
 * unless the reader has already scrolled.
 */
(function () {
  'use strict';

  function realign() {
    let target = null;
    try {
      target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
      // Malformed hash, such as #%.
    }
    if (!target) return;
    let moved = false;
    const stop = () => {
      moved = true;
    };
    window.addEventListener('wheel', stop, { once: true, passive: true });
    window.addEventListener('touchstart', stop, { once: true, passive: true });
    window.addEventListener('keydown', stop, { once: true });
    const align = () => {
      if (!moved) target.scrollIntoView({ behavior: 'auto', block: 'start' });
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      requestAnimationFrame(align);
      setTimeout(align, 400);
    });
  }
  window.addEventListener('load', realign);
})();
