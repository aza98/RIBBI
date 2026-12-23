/* Play the wave once per device. All later launches go straight to Inicio. */
(function () {
  'use strict';
  const splash = document.querySelector('.splash');
  const skip = splash.querySelector('.splash__skip');
  let leaving = false;
  function goHome() {
    if (leaving) return;
    leaving = true;
    location.replace(skip.href);
  }

  let seen = false;
  try {
    seen = localStorage.getItem('ribbi:splash') !== null;
    localStorage.setItem('ribbi:splash', 'true');
  } catch {}
  if (seen) return goHome();

  skip.hidden = true;
  addEventListener('pointerdown', goHome);
  addEventListener('keydown', goHome);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setTimeout(goHome, 500);
    return;
  }

  splash.querySelector('.splash__wave').addEventListener('animationend', goHome, { once: true });
  splash.classList.add('is-playing');
  setTimeout(goHome, 1200); // Also leave if the animation is cancelled or CSS fails.
})();
