# Status and pending work

Source review: **2026-12-23**. The code is version **2.0.4** ([version.js](../assets/js/core/version.js)), published
on 2026-12-23 (tag `v2.0.4`) at <https://www.ribbi.org> as a pilot that search engines cannot index; «launch» below
means opening it to them. The [repository](https://github.com/aza98/RIBBI) starts at 1.0.0: earlier entries have no
history there.

## Implemented

| Area | Scope |
| --- | --- |
| Pages | Inicio, Conexión, Iglesias, Eventos, Privacidad; app screens splash, offline and settings; 404 ([architecture](architecture.md)) |
| Shared interface | Theme (light, dark, automatic), Spanish/English, navigation for browser and installed app, settings popover, footer, WhatsApp button, notices |
| Church finder | 28 churches and missionary records from `assets/data/`, clustered map, filter, card navigation, `#church-<id>` links |
| Events | CIMA 2026 recap (photo gallery, speakers, playlist), EJES and ESCAPE with countdowns and Instagram embeds loaded on request |
| Integrations | GA4 consent banner and switch (measurement ID set on 2026-11-27; collection in Analytics not tested); OneSignal push with opt-in card in the installed app (App ID set on 2026-11-27; real delivery not tested) |
| Privacy | Privacy notice under the 2025 federal law (`pages/privacy.html`), linked from the footer, settings and the cookie notice; ARCO email from `privacy.arcoEmail` |
| PWA | Registration, generated precache, offline redirect, update prompt, install guidance, cached viewed map tiles |

This describes implementation, not a full functional test.

## Pending

| Priority | Item | Evidence / done when |
| --- | --- | --- |
| Before launch | Final brand-approved PWA icons, email, address, Instagram (production URL set on 2026-11-17: `https://www.ribbi.org/`) | Empty in [config.js](../assets/js/core/config.js) or not supplied; `contact.email` and `contact.address` show in the footer once set |
| Before launch | EJES and ESCAPE details; per-number explanations of 3·5·7·10 on Conexión | Owner content |
| Before launch | Legal review of the privacy notice (text, purposes split into necessary/additional, transfer clause, minors, directory of churches and missionaries) | Drafted on 2026-10-30 from the law text; not reviewed by a lawyer. Controller is Iglesia Bautista de Monterrey, A.R. (owner decision) |
| Before launch | Confirm permission of the pastors and missionaries published in the directory | `assets/data/churches.json`, `missionaries.json`; the notice offers ARCO correction/removal but does not claim their authorization |
| Before launch | Review the English texts | Written during the pairing (2026-10-24); pending owner review |
| Owner decision | Churches `zumpango`, `arteaga` and `tulancingo` have no location (listed, no map pin) | Verifier warnings |
| Before claiming support | Test Safari/iOS, Firefox and installed mode on real devices | Only Chromium (headless) was exercised |
| Before launch | Check the rest of the response headers (`Cache-Control` was right on 2026-12-22), the HTTPS redirect and the browser console for CSP reports; then switch `Content-Security-Policy-Report-Only` to `Content-Security-Policy` in `.htaccess`, adding the GA4 hosts if analytics is enabled | `.htaccess` was written from the code; the CSP is still report-only |
| At launch | Allow indexing: `robots.txt` and the `noindex` meta of the public pages; add `canonical`, `og:url` and `og:image` with absolute URLs on `https://www.ribbi.org/` | Indexing is off on purpose ([development](development.md#publishing)) |
| Risk | The SFTP upload accepts any server key: pin the host key | [deploy.yml](../.github/workflows/deploy.yml) works since 2026-12-22; it needs the server's public key from the owner |
| Before launch | GA4 and OneSignal (ids set in [config.js](../assets/js/core/config.js) on 2026-11-27): on a staging copy at the production URL, subscribe and unsubscribe on Chrome/Android and on an installed iPhone, send a test notification, see the visit in GA4 reports, check that the console shows no CSP reports | Code ready (GA4 with Consent Mode, OneSignal v16); only exercised with OneSignal stubbed or blocked |

## Pairing with IBMty — 2026-10-24

RIBBI was reorganized to share IBMty's structure and conventions, keeping its content and
behavior. Backups of every phase are in `../_respaldos/`; the plan and log are in
`../_respaldos/emparejamiento/PLAN.md`.

- Pages moved to `pages/` and `app/`; `css/`, `js/`, `config/`, `data/` moved under `assets/`;
  compatibility redirects (`red.html`, `iglesias.html`, `eventos.html`) removed (the site was
  not published). `manifest.json` → `manifest.webmanifest`.
- Vendor versioned in `vendor/<name>/<version>/` with `vendor.json` hashes; fonts moved there.
- `main.css` split into `core/` and `components/` with the cascade verified unchanged.
- JavaScript moved to the module registry (`self.RIBBI`, `register/prepare/init`), with the
  theme on `data-bs-theme` and storage keys `ribbi:*` (browsers used for testing lose their
  saved preferences once). One-time cleanup for those browsers: `core/storage.js` removes the
  old `ribbi-*` keys, and the `-v2` image and data caches make the worker drop the old ones.
- Service worker split into `service-worker/*.js` with a generated precache, an offline
  redirect and the same map-tile cache setting as IBMty; `workbox-window` and
  `workbox-recipes` removed.
- English dictionaries split per page; `tools/verify.mjs` shared with IBMty (replaces the
  Python checks); `tools/package.sh` added; skills reinstalled at the latest upstream commit.
- Evidence: pixel and computed-style comparison before/after each phase (all pages, 360–1440 px,
  both themes, installed mode), rendered DOM identical in Spanish and English, 49 interaction
  checks, worker install/offline/update checks, all in headless Chrome.

## Privacy notice — 2026-10-30

- New `pages/privacy.html` (12 folding panels plus a simplified summary), with
  `assets/css/pages/privacy.css`, `components/disclosure.js` (same as IBMty) and
  `pages/privacy.js`. The footer, the settings panel and the cookie card link to it;
  «Próximamente» placeholders removed.
- Text follows the Ley Federal de Protección de Datos Personales en Posesión de los Particulares
  published in the DOF on 2025-03-20 (last reform 2025-11-14): arts. 7, 8, 11, 15, 16, 19, 28, 31,
  34, 35, 40. Authority: Secretaría Anticorrupción y Buen Gobierno.
- Parts that describe an integration (`[data-feature]`) show only while it is configured, so the
  notice never describes a service that is off. Third-party content that loads without a choice
  (OpenStreetMap tiles, Google Maps and Spotify embeds on Eventos) is listed.
- `privacy.arcoEmail` in config holds the ARCO address; `config-bindings.js` gained
  `data-config-pending` and a mailto subject/body.
- Version 0.7.7.

## Production readiness from IBMty — 2026-11-17

Applied from IBMty 8.0.0–8.1.0 what fits RIBBI; deployment automation was left out (owner
decision). Version 0.8.0.

- `.htaccess` (Apache): HTTPS redirect to `https://www.ribbi.org`, no directory listing,
  SSI or CGI, dotfiles answer 404 except `/.well-known/`, text compression, HSTS,
  `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and a CSP in
  report-only mode built from the hosts the code uses.
- `robots.txt` disallows everything and public pages carry `noindex, nofollow` until launch.
- `meta.productionBaseUrl` set to `https://www.ribbi.org/`.
- `tools/package.sh` ships `.htaccess` and `robots.txt` and leaves source maps out.
- Bootstrap: `assets/css/core/bootstrap-subset.css` (Reboot, `container`,
  `visually-hidden`; 9 KB) replaces the 232 KB `bootstrap.min.css` on every page.
- Font Awesome: `assets/css/core/icons.css` (the 63 icons in use) replaces the three vendor
  sheets (88 KB), and the fonts in `vendor/fontawesome/7.3.1-subset/` go from 235 KB to 7.6 KB.
- `assets/css/main.css` and its `@import` chain removed: each page links the shared sheets
  directly, in the same order. Pages preload League Spartan 700, Poppins 400 and the JSON
  they read on start.
- Service worker: navigation preload disabled (as in IBMty 8.1.0).
- `pages/privacy.html` added to the precache: it was left out when the notice was created
  (2026-10-30), so offline it fell back to the offline page.
- `tools/verify.project.mjs` gained IBMty's checks: shared sheets, `service-worker/config.js`,
  Bootstrap and Font Awesome subsets, icon glyphs. Each was tested against a broken copy.
- Evidence: computed styles of every element and full-page screenshots before and after
  (8 pages; 390 px light and dark, 1280 px light; headless Chrome, reduced motion). Computed
  styles are identical apart from the unused `--bs-*`/`--fa-*` variables; 19 of 24
  screenshots are byte-identical and the other 5 differ only by the running countdown, which
  also differs between two captures of the same code. Worker: installs, precaches 105 entries
  (subsets in, `main.css` out); with the local server stopped, Inicio, Iglesias, Eventos,
  Privacidad and Ajustes load complete and an unknown page redirects to `app/offline.html`.
  Not tested: Safari, Firefox, real devices, the `.htaccess` on a real server.

## Content and privacy fixes from the audit — 2026-11-27

- Home showed EJES on 20 March 2027 while Eventos says 23–27 March: Home now uses Eventos' date,
  and `tools/verify.project.mjs` fails when a Home countdown date is not on Eventos.
- The Instagram reel on Eventos loaded with the page, which the privacy notice did not list. It
  now sits behind a «Ver video» cover (`assets/js/pages/events.js`) and loads only on click. The
  notice lists Instagram under «Servicios que tú activas» and drops the Spotify player it
  described (Eventos only links to the playlist); last updated 27 November 2026. The legal
  review in the pending table covers this text too. `.htaccess` no longer allows Spotify frames.
- «Avisos de la Red» asked for notification permission although nothing can send one while
  `onesignal.appId` is empty: the row now shows only when OneSignal is configured, and the
  `ribbi:notifications` key is gone. Browsers that used the old switch keep a harmless leftover
  value and the permission they granted.
- The 2026-10-30 entry above mentions Google Maps and Spotify embeds; neither exists.

## Offline data and photos — 2026-11-27

Version 0.8.1 (includes the fixes above).

- Since pages preload `assets/data/*.json` (2026-11-17), the generator had put the church data in the
  precache, which answers before the network-first data route: a corrected record waited for a
  release and the «Actualizar» prompt. `precache-manifest.js` now lists `assets/data/` under
  `ignore`; the install still stores a copy, so the finder works offline (103 precache entries).
- Same-origin images went from cache first to stale-while-revalidate: a photo replaced under the
  same file name shows on the next view instead of after up to 30 days.
- Evidence (headless Chrome, local server, no external network): a 0.8.0-style install with the data
  precached updated through the prompt and dropped it from the precache; a changed record showed
  on the first reload; a replaced pastor photo was in the cache after one view; offline, Iglesias
  listed 28 cards with cached photos and unknown pages went to `app/offline.html`; every page loaded
  without JS errors or CSP violations (CSP enforced). Not tested: Safari, Firefox, real devices.

## Accessibility and English fixes — 2026-11-27

Still version 0.8.1 (not published yet).

- Church carousel (below 992px): when «Siguiente» or «Anterior» becomes disabled at an end, focus
  moves to the other button instead of falling to the page; the «n de total» counter is a polite
  status region, written only when the position changes and not announced on load.
- CIMA pink `#EF1361` → `#E3115C`: white on it went from 4.25:1 to 4.67:1 («Concluido» chip on
  Eventos, recap pill on Home). Defined in `cima-hero.css` and `events.css`.
- English: the screen-reader labels «Horario:» and «Desde:» on the cards now translate (pattern in
  `i18n/en/churches.js`), and missionary places render country and continent as separate texts so
  «Eslovaquia · Europa» and «Oceanía» use their entries.
- Evidence (headless Chrome, 390px): 27 Enter presses on «Siguiente» reach «28 de 28» with focus on
  «Anterior», and back again with focus on «Siguiente»; the counter changed 27 times; the contrast
  check finds only the white-on-cyan exception in both themes; no Spanish left on any page in English.
  Not tested: a real screen reader.

## Cleanup from the audit — 2026-11-27

Still version 0.8.1 (not published yet).

- `contact.email` and `contact.address` had no consumer: the footer now shows the email (in Redes)
  and the address (under the network's name) once set; empty, they stay hidden as before.
- Removed what nothing used: `components/cima-hero.js` (no page loaded it), `analytics.runReport()`,
  `rows()` and `analytics.reportsEndpoint`, the worker routes for own CSS/JS and `vendor/` (every
  linked file is precached; the activate cleanup drops their old caches), and the inline `onerror`
  on missionary photos (an enforced CSP would block it; the verifier checks image paths).
- League Spartan: one `@font-face` (weights 600–700) for the variable font; its byte-identical copy
  `league-spartan-600.woff2` is gone. Rendering is unchanged (same text widths at 400–800).
- `recibimiento.png` (281 KB) became `recibimiento.jpg` (37 KB). Images no page used (about 1.9 MB,
  with that PNG) moved to `source-assets/site-images/` under their former paths; `package.sh`
  does not ship them.

## Integrations before enabling them — 2026-11-27

Still version 0.8.1 (not published yet). Both integrations stay off (empty ids).

- OneSignal ran inside the app worker (`service-worker/push.js` imported its worker SDK from the CDN
  at install, for every visitor) and its page SDK loaded on every page as soon as an App ID was set,
  while the privacy notice said it loaded only on the visitor's choice. Now OneSignal has its own
  worker, `service-worker/onesignal-worker.js`, with the scope `service-worker/onesignal/` (no page
  lives there), as OneSignal's documentation recommends next to an existing worker; `sw.js` no
  longer loads OneSignal. The page SDK loads only when the visitor turns notifications on or off,
  and then on each visit while they stay on (`ribbi:push`). The notice says so.
- This also settles the audit's open question about the OneSignal SDK registering `sw.js` with its own
  query parameters and replacing the app worker: the two workers have separate scopes and files.
- `.htaccess` CSP: GA4 hosts from Google's CSP guide (Analytics without Ads features) added to
  `img-src` and `connect-src`; the loader host was already in `script-src`.
- Evidence (headless Chrome, CSP enforced, a local stand-in for OneSignal's CDN that registers its
  worker with `?appId=&sdkVersion=`): with an App ID set nothing reached OneSignal before the choice;
  turning notifications on loaded the SDK and registered its worker at its own scope while the app
  worker stayed unchanged (no waiting worker, no update prompt, an explicit update found nothing);
  the next visit loaded the SDK again; after turning them off nothing loaded. With a GA4 id, «Aceptar»
  requested the gtag loader with no CSP report. Every page loaded and offline navigation still works.
  Not tested: OneSignal's real SDK and dashboard, iPhone, the installed-app push card, GA4 collection.

## UX review, high priority: install and push offers — 2026-11-27

From the Laws of UX and design review (Impeccable, Interaction Design and Laws of UX skills).
Of four patterns compared (current floating card; delayed floating card; in-flow card with a
pause; Settings only), the in-flow one scored best on Selective attention, Flow, Peak-End,
Fitts, Tesler and Zeigarnik while keeping the offer visible.

- The install offer (web) and the push opt-in (installed app) are no longer floating cards on
  every page: the same card sits in the page flow, after the content and before the onward
  links, never over it (install on Inicio, Conexión, Iglesias, Eventos; push on Inicio and
  Eventos). «Ahora no» is remembered for 30 days (`ribbi:install-prompt`, `ribbi:push-prompt`)
  and leaves one line saying where to do it later; installing or turning push on confirms in
  place. The floating «Instalar app» button and the push bell are gone. The gear popover adds
  an «Instalar la app» row while the browser can install (the steps on iPhone and iPad), and
  the floating WhatsApp button steps aside over the offer's buttons. `pwa/install.js` now
  reports whether the person accepted. Recorded as D11 in [ecosystem design](ecosystem-design.md):
  IBMty still follows D10 until its owner decides.
- The privacy notice lists the new stored choice (only the date of «Ahora no»).
- Evidence (headless Chrome, 390 and 1280 px, CSP enforced): the card appears in the flow on the
  four pages and not on Privacidad or Ajustes; «Ahora no» leaves the note with focus on it, stores
  the date and the next page shows no card; the popover row shows; the iPhone variant shows the
  steps with one «Entendido» and the popover row reveals them; in the installed app the push card
  shows only on Inicio and Eventos, clear of the tab bar, and «Activar» with OneSignal unreachable
  returns to its buttons with focus kept; the WhatsApp button hides over the card; English notes
  translate; no JS errors. Not tested: Safari/iOS and Android devices, the real install dialog and
  the real OneSignal permission flow, a screen reader.

## UX review, medium priority: church finder and event covers — 2026-11-27

- Iglesias opened its map on the whole world (zoom 1), so 23 of 26 churches were a speck in Mexico.
  It now opens on the Americas like Home's preview (one shared rule, `RIBBI.churchMap.frame` in
  `components/church-map.js`); the Misioneros filter still frames the missionaries. (Tesler)
- «Ir a una iglesia»: a native picker beside «Cerca de mí» lists the 26 churches by place
  («Colosio · Acapulco») and jumps to the card and its pin; with the Misioneros filter on, it first
  shows every card again. (Hick, Jakob: the phone's own picker)
- Each church card gives its first contact a labeled ghost button under «Cómo llegar»: «WhatsApp»
  (8 churches) or else «Llamar» (13); that icon leaves the contact row. (Von Restorff)
- Event covers on Eventos are 16:9 in one column (170 px at 390 px, was about 375 px) and keep 4:5
  beside the copy from 880px; a line says «Se carga desde Instagram». (Cognitive load)
- Evidence (headless Chrome, 390 and 1280 px, both themes, English): the finder map opens at zoom 4
  showing the Mexico clusters, the Misioneros filter frames the two missionaries and «Todos»
  returns to the Americas; the picker lists 26 places and, from the Misioneros filter, «Puebla»
  switched to Todos, selected and centered the card and zoomed the map to the church; 8 WhatsApp
  and 13 Llamar buttons, none repeated as an icon, cards still one height; covers 170 px tall on
  phones; English texts translate; no JS errors. Not tested: real phones (native picker), screen reader.

## UX review, low priority: small fixes — 2026-11-27

- Home's CIMA recap: «Concluido · ¡Gracias por ser parte!» is now the small chip used on Eventos, not
  a large pill that read as a second button beside «Revive CIMA 2026». (Similarity)
- From 992px the header's «Formar parte» is an outline, so each page's own primary action (Buscar
  iglesia…) leads; the phone menu keeps it filled. (Von Restorff)
- Eventos' jump strip is one row per event below 480px («Transformación» no longer breaks mid-word).
- Conexión: the closing links drop «Ver iglesias», already the families' button just above.
- Home's photo wall: church names wrap to a second line instead of being cut («Valle de Mé…»).
- Installed app: the splash intro plays on the first launch only; later launches open Home at once
  (`ribbi:splash`, listed in the privacy notice; D12 in [ecosystem design](ecosystem-design.md)). (Doherty)
- «Conexión» as the label of the page about the Network stays: renaming it needs a short test with
  visitors first (where would you read what RIBBI is?).
- Home hero (found while checking the above): with reduced motion, or without scroll-driven
  animations (Firefox), the photo wall is not clipped and, from 768px, the centered copy fell below
  the first screen (headline at y=677 of 800). There the copy now starts at the top and stays pinned
  while the photos scroll; the animated layout is unchanged. Checked at 1280 and 820 px: «Buscar
  iglesia» visible on the first screen and after scrolling 700 px.


## Integrations on, ESCAPE post and console cleanup — 2026-11-27

Version 0.8.2 (not published yet).

- OneSignal App ID and Safari web ID set in `config.js`; `push.js` passes `safari_web_id`. The SDK still
  loads only after the visitor turns notifications on; OneSignal's floating bell is not used.
- GA4 measurement ID `G-XY3S5L98NC` set (the only ID in the owner's container `GTM-WBPMP7DF`; Tag
  Manager itself is not loaded). gtag.js loads only after «Aceptar».
- ESCAPE on Eventos shows the post https://www.instagram.com/p/DYNDqTwky59/ behind a «Ver publicación»
  cover, like the EJES reel; the privacy notice lists it. The old snapshot moved to `source-assets/`.
- `service-worker/precache-manifest.js` had been reformatted, so `--write-precache` reported a rebuild
  but wrote nothing; the closing `  };` is restored. Keep formatters off that file.
- Chrome Issues: the CIMA images on Home declare their aspect ratio (lazy images sized only by
  `height:auto` were flagged) and the church jump select has a `name`.
- Evidence (headless Chrome 158, 1280 and 390 px, all 8 pages): no console errors or Issues from site
  code; remaining Issues come from gtag.js (`document.cookie`) and Instagram's iframe cookies. The worker
  installs on Live Server (port 5500) with 104 cache entries. Chrome's info line «Banner not shown:
  beforeinstallpromptevent.preventDefault() called» is expected: `pwa/install.js` keeps the event for
  its own install button. Not tested: real OneSignal delivery, GA4 reports, Safari/iOS, production.

## Icons from the corrected mark — 2026-11-30

Still version 0.8.2 (not published yet).

- App icons (192, 512, maskable 256 and 512, Apple touch) rendered from `RIBBI-geometry.svg` (exact
  45/90° angles) with the previous proportions. `logo.svg` replaces `logo.png` on every page, the footer
  and the settings panel. New `favicon.svg` and `favicon.ico` (16, 32, 48) with a simplified drawing.
- The previous PNG files are in `source-assets/site-images/icons/app/previous-2026-11-30/`.
- Evidence: see the pixel and headless Chrome checks of this change. Not tested: installed icons on real
  devices, Safari, production.

## RIBBI mark color — 2026-11-30

Still version 0.8.2 (not published yet). Owner decision: RIBBI's mark is no longer cyan.

- Site logo: slate `#4E5670` in light theme, light gray `#D9DEE7` in dark (`--color-logo`), cross and waves
  transparent; pages draw `logo.svg#mark` with `<use>`. Splash tile: slate.
- App icons: opaque white background with the slate mark. IBMty was not changed (its icons already use
  white with the cyan mark).
- Favicon follows the browser color scheme; the `.ico` is middle gray.
- Previous cyan files: `source-assets/site-images/icons/app/previous-2026-11-30-cyan/`.
- Not tested: Safari, installed icons on real devices, iOS dark/tinted icon appearance, production.

## Edits of 2026-12-02 (not recorded)

`assets/icons/app/favicon.svg`, `index.html`, `pages/network.html`, `pages/events.html` and
`app/offline.html` were edited on 2026-12-02 and the precache was regenerated; what changed was not
recorded and, with no Git history or backup, cannot be reconstructed. The 2026-12-07 audit below found
them consistent (verifier passes, no console errors).

## Audit before the first commit — 2026-12-07

Still version 0.8.2 (not published yet).

- Push: «Activar» and the Ajustes switch now ask for the notification permission first, while the tap
  still counts as a user gesture, and only then load OneSignal (`services/push.js`). Before, the request
  waited for the SDK to download and start, and Safari can ignore a request made that late.
- Files no page used moved to `source-assets/site-images/` under their former paths:
  `assets/images/events/escape/logo.webp`, `assets/icons/app/icon-maskable-256.png` (the manifest only
  lists the 512 maskable icon) and the README of the empty `assets/images/events/instagram/`.
- `tools/package.sh` leaves out the full Bootstrap and Font Awesome copies (about 1.1 MB; only
  `tools/verify.project.mjs` reads them); their LICENSE files still ship.
- Git: `.gitignore` keeps the agent tools (`.agents/`, `.claude/`, `.codex/`, `.impeccable/`,
  `.mcp.json`, `skills-lock.json`) and `source-assets/` (about 32 MB of originals) out of the repository.
- Evidence (headless Chrome, local server): the verifier passes with the known Zumpango warning; seven
  pages load with no console errors; the worker installs and Ajustes shows «Listo sin conexión»; a real
  click on the Ajustes switch, with OneSignal blocked and a stub permission, asked for the permission
  with user activation and before the SDK script was added; the package keeps the vendor LICENSE files
  and none of the moved files. Not tested: real OneSignal and iPhone, Safari, Firefox, production.

## WebP images — 2026-12-10

- The 57 JPG and PNG files under `assets/images/` are now WebP (logos lossless, photos quality 82):
  1.91 MB to 1.20 MB. App icons and the favicon stay PNG/ICO for the manifest and iOS.
- The replaced files are in `source-assets/site-images/images/`, under their former paths.

## Audit fixes — 2026-12-10

- Eventos: the keyboard focus ring takes its colour from each event card (it was invisible on the
  EJES, ESCAPE and CIMA panels).
- Reduced motion: colour and fade transitions stay; movement and size changes are immediate.
- 44 px targets: the «Inicio» breadcrumb on Privacidad and the Instagram links on Eventos.
- `DESIGN.md` front matter now lists the dark theme, the event palettes and the radius scale.

## Favicon drawing — 2026-12-10

- `favicon.ico` still had the simplified drawing (plain cross, no fork). It now uses the `logo.svg` geometry;
  the old file is in `source-assets/site-images/icons/app/previous-2026-12-10/`.
- Small sizes: `favicon.svg` and the 16/32 px entries of `favicon.ico` are now pixel-grid drawings of the same
  mark (cross, fork and wave stay separate). `logo.svg` and the app icons did not change.

## Version 1.0.0, pilot — 2026-12-10

Includes the entries of this date above. `.gitattributes` now keeps `vendor/` byte-identical: line-ending
conversion broke the recorded hash of `leaflet.css` on a clean checkout. The pending items above still apply.

## Settings panel with blocked scripts — 2026-12-10

Version 1.0.1. A content blocker that dropped `analytics.js`, `push.js`, `whatsapp-button.js` or
`install.js` stopped `settings-panel.js` halfway: the gear opened `app/settings.html` instead of the
popover and the theme did not change. The panel now wires its controls first and treats those modules
as optional. Reproduced and checked in headless Chrome by blocking each script; the cause on the
reporting device is not confirmed.

## Missions on the map and Monterrey photo — 2026-12-17

Version 1.0.2. Panamá, Santo Domingo, Sevilla, San José de la Rinconada and Revolución (Houston) carry
`"kind": "mission"` in `churches.json`: missionary pin, badge, filter and count, with their church card
data kept (21 churches, 7 missionaries). Home's Monterrey photo was replaced. Counts and missionary cards
checked in headless Chrome on a local server; English, the light theme and installed mode not tested.

## 28 churches, 9 missionaries — 2026-12-18

Arteaga and Tulancingo added with no data (no pin). Belenguer Puente and Yeni Chaires added to
`missionaries.json` from https://www.ibmty.com/ (no photos); "Danka" is taken to be the Slovakia record.
The five mission churches count in both totals. Iglesias names the 9 missionaries in a hard-coded line.
Acts 1:8 is KJV in English and both languages name the version.

## Install card, tab bar, event jump and Instagram buttons — 2026-12-18

- The install offer floats (like the analytics card, which it waits for) with art, title, a close
  button (also Escape) and one action; «Ahora no» still pauses it 30 days.
- The tab bar's current-page indicator is a 2.5rem circle instead of a pill.
- Eventos' jump strip shows three tall tiles side by side at every width (Spanish hyphenation).
- EJES and ESCAPE keep one Instagram button each, the media cover, which names the account; «Seguir»
  is gone and the caption link shows only without JavaScript, when the cover cannot.
- Evidence: headless Chrome at 320, 360 and 390px, light and dark. Not tested: the iPhone variant of the
  card on a real device, the English overlay of the new strings in a browser, installed mode on a device.
- Follow-up the same day: closing the install card (X, Escape or «Entendido») folds it into an «Instalar app»
  floating button at the bottom left (WhatsApp's is at the right) for the 30-day pause; it installs on tap,
  or reopens the steps on iPhone/iPad. The jump strip became one aligned row per event (name · edition over
  date · round arrow) below 720px, three tiles from there. «El Saucillo» moved under the Instagram post.
  Checked in headless Chrome at 320, 390 and 1024px, light and dark.

Version 1.1.0 includes the 2026-12-18 entries above.

## Review fixes — 2026-12-22

Version 1.1.1 includes the entries of this section. Published on 2026-12-22 (tag `v1.1.1`).

- Server: `.htaccess` sends `Cache-Control: no-cache` and no ETag, so a corrected record shows on the next
  visit; the SFTP upload sends the worker last ([development](development.md#sftp-deployment)).
- Privacy: the gear popover has the «Estadísticas de uso» switch; the notice uses that name and carries this date.
- Updates: «Actualizar» works after two releases in a row, after updating in another tab and after opening offline.
- Iglesias: nothing jumps while the list loads (CLS 0.53 → 0, phone size on emulated slow 4G); a picked or linked church stays
  on its card; WhatsApp no longer covers the arrows; a map that fails is explained; phones carry `+` and country code.
- Eventos and Inicio: at zero the countdown says «Ya comenzó». The state chip, dates and next edition are still
  edited by hand after each event. The three title logos are precached (CIMA's: 164 → 51 KB, shown at the same
  size; original in `source-assets/site-images/images/events/cima/`).
- Notices: cancelling the install on Android no longer leads to the iPhone steps; notifications can be tried
  again after a failed download; «Instalar la app» is translated.
- Evidence: headless Chrome at 320, 360, 375, 390, 412 and 1366 px, light and dark, both languages: 46 checks and
  7 update/offline scenarios with the real worker, each one compared with the previous code; two visits
  against a local Apache 2.4.67 with this `.htaccess`. Not tested: the real host and SFTP upload, real
  iPhone and Android devices, Firefox, real GA4 and OneSignal (OneSignal was simulated).

Church data, same day (owner-supplied): new schedules for Colosio, San Nicolás and La Fe; La Fe's pastor is
Jesús Escamilla (no photo yet); new email for Revolución; Tulancingo has pastor, schedule, phone, email and
address but no location (no map pin) and no photo.

Second round, same day (rest of the review):

- Weight of a first visit without scrolling: Inicio 624 → 380 KB and no map tiles (before, 12 on a phone and 20 on
  a desktop); Eventos 406 → 189 KB. Home's map is created 400 px before it shows; the photo wall is 400 px
  (606 → 297 KB); every image below the first event loads lazily.
- Motion: nothing moves on its own for more than 5 s. The endless loops of the network drawing are gone, the map
  pins pulse once, the offline node blinks twice and the CIMA globe turns with the scroll.
- Eventos for screen readers: the countdowns are no longer broken lists, the video buttons say that they load from
  Instagram and the «Qué vivirás» sections have their own names (axe: 11 failures → 0).
- Iglesias: the line with the missionaries is built from the records (full names, as on the cards), so a new record
  is enough; it hides if `missionaries.json` fails. «Danka» and the surnames Carmona and López are not in the data.
- Robustness: Privacidad stays complete and the offline notice shows when another script fails to load; «Buscar
  actualizaciones» says when the download ends or fails; `--write-precache` fails when it cannot write the list.
- Removed: DrawSVGPlugin (the signature uses the same line drawing as the rest), 16 icons and their glyphs, old
  styles and strings, `GET_VERSION`, and the clean-up of the old `ribbi-*` keys. `RIBBI.root` and `i18n.locale` are
  unused here but stay: the `core/` modules are shared with IBMty, which uses `root` (`locale` is unused there too).
  (2.0.0 removed both from RIBBI.)
- Evidence: headless Chrome at 360, 390, 1080, 1366 and 1920 px, both languages: 45 checks (28 of them fail on the
  previous code), the 46 checks and 7 update/offline scenarios of the first round again, and 4 update checks from
  Ajustes with the real worker. Pixel comparison of 7 pages, phone and desktop, light and dark: only the photo wall,
  the missionaries line and image resampling differ. Map tiles were simulated. Not tested: the same list as above,
  plus Safari and a real screen reader.
- Inicio: «Revive CIMA 2026» now lands on the CIMA card (it pointed to an id that did not exist).

## Interface audit: icon first and visual first — 2026-12-22

Part of version 2.0.0. Asked by the owner: audit with Laws of UX and a heuristic critique, fix with
Impeccable, one own SVG icon set, less text.

- Icons: `assets/icons/ui.svg` (66 symbols, 14.5 KB, about 3.5 KB compressed) replaces Font Awesome, which left
  `vendor/`. Rules in [DESIGN.md](../DESIGN.md#icons).
- Text on screen at 390 px, folds closed (words): Conexión 633 → 251, Inicio 208 → 139, Eventos 335 → 251, Privacidad
  280 → 165. Conexión is 28 % shorter to scroll. Story, principles and doctrine stay word for word behind «Leer más»;
  the notice has the same words.
- Sentences taken out of the site (owner may ask for them back; they are in Git, `v1.1.1`): Inicio, the network's full
  name in the lead (still on Conexión and in the footer), the 1988 paragraph (on Conexión), «De Monterrey a Panamá…»,
  «Los siguientes encuentros…», «Así se ven los domingos…»; Eventos, «No es un campamento común», the countries of the
  EJES youth, the ends of the nine «Qué vivirás» lines; Conexión, the long invitations to families and pastors.
- Iglesias: first card at 713 px of an 844 px screen (before, about 950); address and pending data on every card;
  labelled contacts. Ajustes: each note under its own row, an icon per state. New `404.html`.
- Laws of UX review: applied Jakob, Similarity, Proximity, Common Region, Hick, Fitts, Chunking, Cognitive Load, Occam,
  Prägnanz, Selective Attention, Von Restorff, Serial Position, Tesler, Mental Model, Paradox of the Active User, Uniform
  Connectedness, Aesthetic-Usability. Already met: Doherty, Postel, Peak-End, Choice Overload, Working Memory, Miller.
  Not applicable (no long tasks or forms): Parkinson, Goal-Gradient, Zeigarnik, Flow. Not verifiable without
  usage data: Pareto, Cognitive Bias.
- Open, for the owner: rename «Conexión» (it reads like «Sin conexión»; «La Red» is clearer), the day of each schedule,
  better photos for Guadalupe and Saltillo.
- Evidence, headless Chrome: 96 views (8 pages at 320, 360, 390, 768, 992 and 1440 px, both languages) without sideways
  scroll, clipped labels, empty icons or small controls; 25 checks of the folds, the kept text and the labels; 13 of
  the finder, menu, states and forced colors; the 46 and 45 checks of the earlier rounds (two of the 45 fail by
  design: the missionaries line waits for its filter); 8 update/offline scenarios with the real worker; axe on
  phone, light and dark: only white on brand cyan. The 404 page was served by a local Apache 2.4.67 from the
  built package. Map tiles were simulated. Not tested: Safari, Firefox, real phones, a real screen reader, real
  visitors, the update from the published 1.1.1.

## Color audit — 2026-12-22

Part of version 2.0.0. Asked by the owner: one uniform palette with cyan and white leading; no change of
structure, content or behavior.

- «White» was cream (`#FFFDF8`, `#F7F3EA`, `#EFE8DA`): it is now pure white with cyan-tinted surfaces. The dark theme
  neutrals moved to the same hue. Brand cyan `#00C0F6` and white on cyan did not change.
- Links, highlighted heading words and icons used navy on some pages, cyan or gold on others: all `--color-brand-strong`.
- «Cerca de mí» was navy beside cyan primary buttons: cyan. Outline buttons share one border and hover.
- Map pins, legend, chips and event artwork carried loose hex values (two pinks, three golds, two navies): tokens now.
- Settings cards and the verse got the card border; the invitation panel on Conexión uses the card surface.
- Event cards keep their own palettes: they match the logos and posters of each event.

- WhatsApp button: on phones it never showed on Iglesias, Eventos and Privacidad, because it stepped aside for whole
  sections. It now steps aside for their links and buttons only (`ribbi:churches-rendered` tells it the cards exist).

## Version 2.0.0: whole-project audit — 2026-12-22

Published on 2026-12-22 (tag `v2.0.0`). Asked by the owner: check that everything works, remove dead code, keep only the essential comments, fix the
indentation, update the documents and raise the version. It also carries the two audits above and the photos of
Tulancingo (pastor and church, owner-supplied; originals in `source-assets/`).

- Fixed: an address with a malformed anchor (`#%`) stopped `hash-align.js` with an error; a tab kept its language after
  another tab cleared the storage.
- Removed from the scripts: `RIBBI.root`, the `app:ready` event, `i18n.locale`, `config.release`,
  `meta.productionBaseUrl`, `brand.brandColor`, the exported `push.init`, options of the notice and consent cards that
  nobody passed, and the import of `config.js` in the worker, which did not read it.
- Removed from the styles: Reboot rules for elements the site does not have (tables, code, dates, `textarea`, `h5`, `h6`…)
  with their variables, about 200 lines of `bootstrap-subset.css`; `.container-fluid`; class names without styles.
- Format: two spaces in every own file (HTML, CSS, JS, SVG, manifest, tools), one declaration per line in CSS, booleans
  written as `true`/`false`. Comments state a reason, a limit or a browser quirk ([rule](architecture.md#module-contract)).
- Kept on purpose: `churches/hills.svg` and `churches/journey.svg` look unused, but `pages/churches.js` builds their path.
- Evidence, headless Chrome with a local server: every element's box, text, attributes and computed style before and
  after the cleanup (9 pages; 390, 820 and 1366 px, light and dark, both languages, installed mode at 390 px: 144
  views, 65,684 elements): no differences. 70 checks of the interface, 81 of the content of every page (finder, map
  failure, geolocation, countdown at zero, gallery, notice, offline, 404, splash) and 43 of the worker: update from
  the published 1.1.1 to 2.0.0, first install, every page offline. The verifier passes with its three known warnings.
- Not tested: Safari, Firefox, real phones, a real screen reader, real OneSignal and GA4, real map tiles, the host. The
  Claude Security plugin could not run in that session (its workflow tool was off); security was reviewed by hand.

Owner changes made after the audit, also part of 2.0.0:

- Notices: analytics consent, install offer and notification opt-in share one card with a drawing (`cookie-art`,
  `install-art`, `bell-art` in `ui.svg`), a title, one short line and the actions, with new Spanish and English texts.
  The space a floating notice needs is now measured by `components/notices.js` for the whole page, not by the footer.
  A failed install or notification request says so, and the push card waits for the analytics choice.
- Launch: the splash follows the theme, with one cyan stroke through the wave of the mark (960 ms, still with reduced
  motion). Inicio and the splash declare both color schemes before the shared styles load. The manifest
  `background_color` is the dark canvas (`#0C1823`), so a light-theme launch of the installed app can show it briefly:
  check on a real phone.
- Evidence, headless Chrome with a local server: 86 checks of the notices and the splash (320, 390 and 1366 px, light
  and dark, Spanish and English, install accepted, dismissed and failed, iPhone steps, push card, settings and privacy
  inline), the 70 interface, 81 content and 43 worker checks again, the verifier and the package. The install prompt
  and notification permission were simulated. Not tested: real devices, Safari, Firefox, real OneSignal.

## Version 2.0.1 — 2026-12-22

Owner changes. Published on 2026-12-22 (tag `v2.0.1`).

- The installed tab bar sits 21px from the screen edge on phones with a 34px bottom inset.
- Launch: the wave plays on every launch, 1.8 s on the first one and 1.4 s on return (static for 0.8 and 0.5 s with
  reduced motion). The mark itself is the link to Inicio; tap or a key still skips.
- The old `vendor/fontawesome/` and `DrawSVGPlugin.min.js` files now answer 404 on the server.
- Evidence, headless Chrome with a local server: 22 checks of the tab bar (insets of 0 to 48px, content above the bar)
  and the launch (timing, skipping, without scripts), the 70 interface, 82 content, 86 notice and 43 worker checks
  (update from 2.0.0), the verifier and the package. Safe areas were simulated. Not tested: real devices, Safari, Firefox.

## Version 2.0.2 — 2026-12-22

Owner changes. Published on 2026-12-22 (tag `v2.0.2`).

- The notification offer floats above the installed tab bar on Inicio and Eventos (it was inline).
- While the analytics choice is open, the next offer (install on the web, notifications in the installed app) peeks
  below it with only its drawing and title; it expands after either answer ([ecosystem design](ecosystem-design.md)
  D14). The three cards share one compact size.
- ESCAPE has new artwork, four friends around a campfire (`campfire-friends.webp`, 84 KB, precached) with three
  sparks; it replaces `escape-camp.svg`.
- Evidence, headless Chrome with a local server: 412 checks of the stacked cards and the artwork (web and installed
  app, four sizes, light and dark, both languages, keyboard, reduced motion; two that need a visible tab were rerun
  one tab at a time), the 70 interface, 82 content, 86 notice and 43 worker checks (update from 2.0.1) and the
  verifier. Not tested: real devices, Safari, Firefox, real install and notification prompts, real safe areas.
- After publishing, the 113 live files compared (precache list and worker) matched the repository. Uploads never delete
  server files: the unused `assets/images/events/escape-camp.svg` is still there and can be removed by hand.

## Version 2.0.3 — 2026-12-23

Owner changes. Published on 2026-12-23 (tag `v2.0.3`); the 113 live files compared (precache list and worker) matched.

- Apodaca: new WhatsApp and phone, church email, address, map pin and link, social links and Linktree.
- `tools/verify.mjs` accepts folders in the precache `extra` list and is byte-identical in IBMty
  ([development](development.md)).
- Evidence, headless Chrome with a local server: 72 checks (the Apodaca card at three widths and both languages, the
  eight pages in Spanish and English, the update from 2.0.2 and offline use), the folder case on a copy, the verifier
  and the package; the new map link opens on the new coordinates. The wider interface, content and notice suites of
  earlier versions were not rerun. Not tested: real devices, Safari, Firefox, calls, WhatsApp and email delivery.

## Version 2.0.4 — 2026-12-23

Fix for a reported bug: church links did not open on phones. Published on 2026-12-23 (tag `v2.0.4`).

- Cause, present since 2.0.0: Safari does not focus a tapped link, so focus jumped from «Más formas de contacto» to
  `<main>`. The tray took that as leaving, closed before the click and swallowed it. It affected Safari's engine, in the
  browser and in the installed app; Chrome focuses the link and worked.
- The tray now ignores focus that moves to an ancestor, and a tap elsewhere in the church list closes it.
- «Llamar» and «Correo» in the tray no longer ask for a new tab (preventive: no failure was reproduced).
- Evidence: real clicks in macOS WebKit on the 145 links of the 32 cards (in 2.0.3, 27 of 38 on the first six cards did
  not open), the same 145 with touch in headless Chrome plus keyboard and closing, 72 checks of the pages, the update
  from 2.0.3 and offline use, the verifier and the package. Not tested: a real iPhone or Android phone, real calls or email.
