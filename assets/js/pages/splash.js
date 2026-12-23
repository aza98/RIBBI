/* Show a shorter wave on return launches. The mark links to Inicio even without JS. */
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
    if (!seen) localStorage.setItem('ribbi:splash', 'true');
  } catch {}

  skip.addEventListener('click', (event) => {
    event.preventDefault();
    goHome();
  });
  addEventListener('pointerdown', goHome);
  addEventListener('keydown', goHome);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setTimeout(goHome, seen ? 500 : 800);
    return;
  }

  splash.querySelector('.splash__wave').addEventListener('animationend', goHome, { once: true });
  if (seen) splash.classList.add('is-returning');
  splash.classList.add('is-playing');
  setTimeout(goHome, 2100); // Also leave if the animation is cancelled or CSS fails.
})();
