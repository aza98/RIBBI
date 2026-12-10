# CIMA 2026 gallery

Photos from @cima.ribbi, retrieved 2026-11-17 and exported at 800 px (`-800`) wide,
JPEG quality 55:

- `familia-800.webp`: first slide of https://www.instagram.com/p/DfzgT4UG5OU/
- `conferencia-800.webp`: first slide of https://www.instagram.com/p/DfxfOzJI0EL/
- `recibimiento.webp`: 524 px wide (its source is smaller than 800 px), converted on
  2026-11-27 from a PNG; the source post was not recorded.

The 1600 px exports and the original PNG, which no page uses, are kept in
`source-assets/site-images/images/events/cima/gallery/`.

To add a photo, export it at 800 px with the same name pattern and add one `<li>` to
`.cima-gallery__grid` in `pages/events.html` before the Instagram tile; the grid needs
no CSS change. The first item is the large one.
