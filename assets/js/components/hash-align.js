/*
 * The browser scrolls to #hash before fonts, images and scripts finish changing the
 * layout, so it lands short; align again once the page settles, unless the reader
 * has already scrolled.
 */
(function() {
    'use strict';

    function realign() {
        const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (!target) return;
        let moved = false;
        const stop = () => {
            moved = true
        };
        window.addEventListener('wheel', stop, {
            once: true,
            passive: true
        });
        window.addEventListener('touchstart', stop, {
            once: true,
            passive: true
        });
        window.addEventListener('keydown', stop, {
            once: true
        });
        const align = () => {
            if (!moved) target.scrollIntoView({
                behavior: 'auto',
                block: 'start'
            })
        };
        (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
            requestAnimationFrame(align);
            setTimeout(align, 400)
        })
    }
    window.addEventListener('load', realign)
})();