/*
 * Instagram loads only when the reader asks for it, as the privacy notice says.
 * Without JavaScript the caption links to it instead.
 */
(function (RIBBI) {
  'use strict';

  function initGallery() {
    const dialog = document.querySelector('.gallery');
    if (!dialog?.showModal) return;
    const photos = Array.from(document.querySelectorAll('.cima-media img'));
    const frame = dialog.querySelector('.gallery__frame');
    const status = dialog.querySelector('[role=status]');
    let current = 0;
    function show(index) {
      current = (index + photos.length) % photos.length;
      const photo = photos[current].cloneNode();
      photo.loading = 'eager';
      photo.removeAttribute('style');
      frame.replaceChildren(photo);
      status.textContent = `${current + 1} / ${photos.length}`;
    }
    for (const link of document.querySelectorAll('.cima-media a')) {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        show(photos.findIndex((photo) => photo.src === link.href));
        dialog.showModal();
      });
    }
    dialog.querySelector('.gallery__close').addEventListener('click', () => dialog.close());
    for (const button of dialog.querySelectorAll('[data-step]')) {
      button.addEventListener('click', () => show(current + Number(button.dataset.step)));
    }
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });
  }

  RIBBI.register('page:events', {
    init() {
      for (const reel of document.querySelectorAll('.reel')) {
        reel.hidden = false;
        reel.nextElementSibling.hidden = true;
        reel.querySelector('.reel__cover').addEventListener(
          'click',
          () => {
            reel.replaceChildren(document.importNode(reel.querySelector('template').content, true));
            reel.querySelector('iframe').focus();
            window.ScrollTrigger?.refresh();
          },
          { once: true }
        );
      }
      initGallery();
    }
  });
})((self.RIBBI = self.RIBBI || {}));
