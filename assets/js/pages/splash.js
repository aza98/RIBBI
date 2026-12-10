/*
 * Launch splash of the installed app (start_url). The intro is CSS (pages/splash.css); once the
 * last letter lands the page zooms out and goes to Home, which the page prefetched meanwhile.
 * Any tap or key skips it; with reduced motion it shows still for half a second. The intro plays on
 * the first launch only (storage KEYS.splash): later launches open Home at once.
 */
(function() {
    'use strict';
    document.documentElement.classList.add('has-js');
    const splash = document.querySelector('.splash');
    const goHome = () => location.replace(document.querySelector('.splash__skip').href);
    let seen = false;
    try {
        seen = localStorage.getItem('ribbi:splash') !== null;
        localStorage.setItem('ribbi:splash', 'true')
    } catch {}
    if (seen) return goHome();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTimeout(goHome, 500)
    } else {
        splash.querySelector('.splash__word span:last-child').addEventListener('animationend', () => {
            splash.classList.add('is-leaving');
            splash.addEventListener('animationend', (event) => {
                if (event.target === splash) goHome();
            })
        }, {
            once: !0
        });
        setTimeout(goHome, 2500)
    }
    addEventListener('pointerdown', goHome);
    addEventListener('keydown', goHome)
})()