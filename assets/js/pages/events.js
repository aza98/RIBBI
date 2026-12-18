/*
 * Eventos: the Instagram embeds (EJES reel, ESCAPE post) load only when the reader asks for them
 * (privacy notice, «Servicios que tú activas»). Until then each card shows a cover button; without
 * JavaScript the cover stays hidden and the caption links to Instagram instead: one Instagram
 * button per event either way.
 */
(function(RIBBI) {
    'use strict';

    RIBBI.register('page:events', {
        init() {
            for (const reel of document.querySelectorAll('.reel')) {
                reel.hidden = false;
                reel.nextElementSibling.hidden = true;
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