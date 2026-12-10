/*
 * Eventos: the Instagram embeds (EJES reel, ESCAPE post) load only when the reader asks for them
 * (privacy notice, «Servicios que tú activas»). Until then each card shows a cover button; without
 * JavaScript the cover stays hidden and the caption still links to Instagram.
 */
(function(RIBBI) {
    'use strict';

    RIBBI.register('page:events', {
        init() {
            for (const reel of document.querySelectorAll('.reel')) {
                reel.hidden = false;
                reel.querySelector('.reel__cover').addEventListener('click', () => {
                    reel.replaceChildren(document.importNode(reel.querySelector('template').content, true));
                    reel.querySelector('iframe').focus();
                }, {
                    once: true
                });
            }
        }
    });
})(self.RIBBI = self.RIBBI || {});