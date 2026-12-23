# Architecture

Static multipage site with progressive enhancement. Every HTML file is its own entry;
classic deferred scripts, no ES modules or bundler. Libraries and fonts are local in
`vendor/`; external services still need a network. The layout, the `core/` modules and
`tools/verify.mjs` are shared with IBMty; content and configuration are not.

## Pages

| File | `data-page` / nav id | Content |
| --- | --- | --- |
| `index.html` | `home` | Hero and church photo wall, Fruto poster, map preview, EJES/ESCAPE countdowns, CIMA recap |
| `pages/network.html` | `network` | Vision, history, Great Commission, principles, doctrine, collaboration (`#colaborar`) |
| `pages/churches.html` | `churches` | Map-first church and missionary finder; `#church-<id>` selects a church |
| `pages/events.html` | `events` | EJES and ESCAPE posters with on-demand Instagram embeds, CIMA photo gallery |
| `pages/privacy.html` | `privacy` | Privacy notice (summary, folding panels, ARCO request); parts about GA4 and push show only while configured |
| `app/settings.html` | `settings` | Settings tab of the installed app |
| `app/splash.html` | `splash` | PWA launch (manifest `start_url`), no navigation |
| `app/offline.html` | `offline` | Where the worker sends uncached navigations, no navigation |
| `404.html` | `not-found` | Apache's `ErrorDocument`, at any depth (`<base href=/index.html>`: it needs the site at the domain root) |

## Repository map

| Path | Responsibility |
| --- | --- |
| `assets/css/core/` | `bootstrap-subset` (vendor subset), `icons` (the `.icon` class), `tokens`, `fonts`, `base`, `layout` |
| `assets/css/components/` | One sheet per shared component |
| `assets/css/pages/` | Single-page styles |
| `assets/js/boot/` | Run synchronously in `<head>`: theme and display mode before first paint |
| `assets/js/core/` | `version`, `config`, `app` (registry), `storage`, `i18n` |
| `assets/js/i18n/en/` | English dictionaries: `common.js` plus one per page |
| `assets/js/services/` | `analytics` (GA4 with consent), `push` (OneSignal), `churches` (data access) |
| `assets/js/components/` | Footer, settings panel, navigation, WhatsApp button, notices, consent, countdown, event artwork motion, config bindings, church map, hash alignment, illustrated heading motion, disclosure (privacy panels) |
| `assets/js/pwa/` | Worker registration, update protocol, install prompt |
| `assets/js/pages/` | Page modules |
| `assets/data/` | `churches.json`, `missionaries.json` |
| `assets/images/`, `assets/icons/app/` | Photos, event material, app icons and logo |
| `assets/icons/ui.svg` | The interface icons, one `<symbol>` each ([design](../DESIGN.md#icons)) |
| `sw.js`, `service-worker/` | Worker entry and its modules ([offline and PWA](offline-pwa.md)) |
| `vendor/<name>/<version>/`, `vendor/vendor.json` | Third-party files, licenses and hashes ([licensing](licensing.md)) |
| `source-assets/` | Original photos for editing, and in `site-images/` the images the site no longer uses (same paths as under `assets/`); never published and not in Git |
| `tools/` | `verify.mjs` (shared with IBMty), `verify.project.mjs`, `package.sh` |

## Load order

1. In `<head>`: `boot/theme.js` and `boot/pwa-launch.js` (synchronous); preloads of the
   heading and body fonts (League Spartan 700, Poppins 400) and of the page's JSON; then
   CSS, each sheet linked on its own (no `@import`, so the browser finds them all at once):
   `core/bootstrap-subset.css`, `core/icons.css`, page libraries (Leaflet), `core/` tokens →
   fonts → base → layout, `components/` in the order of `index.html`, page CSS. Every page
   but the splash links the same shared sheets (`tools/verify.project.mjs` checks it); the
   splash skips the Bootstrap subset and the icons.
2. Deferred scripts: vendors, `core/version` → `config` → `app` → `storage` → `i18n` →
   `i18n/en/common.js` → `i18n/en/<page>.js`, services, components, `pwa/`, page-only
   component (`church-map`) and the page module. Order matters only where
   one module uses another at init; the registry starts them in script order.
3. On `DOMContentLoaded`, `core/app.js` awaits every `prepare()` and then calls every
   `init()`.

## Module contract

```js
(function (RIBBI) {
  'use strict';
  RIBBI.register('page:churches', {
    async prepare(app) { /* optional: load and render data before components start */ },
    init(app) { /* app.config, app.storage, app.i18n, app.on, app.emit, app.url, app.escapeHtml, app.icon */ }
  });
})(self.RIBBI = self.RIBBI || {});
```

- `page:*` modules run only when the name matches `body[data-page]`. A failing module is
  logged and isolated.
- `RIBBI.emit('name', detail)` dispatches `ribbi:name` on `document`; `RIBBI.on('name', fn)`
  listens. Events in use: `theme-change`, `language-change`, `consent-change`,
  `whatsapp-change`, `notifications-change`, `push-change`,
  `install-change`, `offer-change`, `churches-rendered`, `pwa:registered`.
- `RIBBI.url(path)` resolves a path from the site root (taken from the manifest link), so
  shared code works from `pages/` and `app/`.
- Shared UI strings live in the module that renders them, in Spanish (the i18n keys).
- Style: IIFE, `'use strict'`, two-space indentation, lines up to about 120 characters. Comments say only what the
  code cannot: a reason, a limit or a browser quirk. A file that explains itself has none.

## Configuration and data

`assets/js/core/config.js` defines the frozen `RIBBI.config` (`meta`, `brand`, `contact`,
`social`, `privacy`, `onesignal`, `analytics`, `links`). Empty values stay empty until
supplied. `version.js` holds `RIBBI_RELEASE` (version and date) for pages and worker.

`components/config-bindings.js` fills the DOM from dotted paths: `data-config-text`
(text), `data-config-href` (href, with optional `data-href-prefix`), `data-config-optional`
(hidden while empty). It runs after footer, settings and WhatsApp button render.

`services/churches.js` reads `assets/data/*.json` and resolves image paths from the site
root. Every church shares one shape; missing values are `null`: `id` (unique slug),
`name`, `pastor`, `pastorPhoto`, `residentPastor`, `schedule`, `whatsapp` (digits with
country code), `phone` (`+` and country code, so it dials from any country), `email`,
`website`, `address`, `city`, `location {lat, lng}`, `mapsUrl`, `facebook`, `instagram`,
`youtube`, `linktree`, `bible`, `spotify`.
Both datasets accept an optional `illustration` path for the card cover. Church `photo`
and missionary `image` take priority. A missionary photo fills the width at its natural
aspect ratio. Only `pastor` and optional `pastorPhoto` produce a pastor row. The directory
uses 240 × 240 WebP portraits and full covers from `assets/images/missionaries/`.
Original photos stay in `source-assets/missionaries/` outside the release.
Artwork in `assets/images/churches/places/` uses a 16:9 viewBox for churches and 11:10
for missionary profiles. The illustration is decorative and independent of the marker
coordinates. A record with neither photo nor illustration gets `churches/hills.svg` (church)
or `churches/journey.svg` (missionary); `pages/churches.js` builds that path.
Missionaries share `id`, `name` and `location` and get `kind: 'mission'`; a church record with
`"kind": "mission"` keeps its church fields but gets the missionary pin and badge and counts as both a church and a missionary. Cards omit null
fields; churches without location appear only in the list; card URLs accept http(s) only.
If the map fails, the list stays usable. `tools/verify.mjs` checks ids, names, locations
and image paths.

## Navigation, theme and storage

Navigation markup is repeated in every HTML and works as plain links;
`components/navigation.js` marks `aria-current` from `body[data-page]` and `data-nav-id`
and turns the header into a collapsible menu (`.is-enhanced`; `.has-js` is set by
`boot/theme.js` and removed on load if enhancement failed). Only the
installed app shows the bottom tab bar (at every width). A ResizeObserver supplies
`--tabbar-height` for content, focus margins and floating notices when labels reflow.
The tab bar passes the tapped destination ID through `sessionStorage` under
`ribbi:tab-press`. The next document consumes it once to finish the icon gesture
without delaying navigation. Blocked storage leaves the press feedback intact.
The compact menu closes on outside interaction, focus exit, Escape, orientation
changes and switches to the wide header. The gear sits in the left cell of the
phone pill and last in the wide pill, and opens `#settings-popover` when the
Popover API exists, otherwise it links to `app/settings.html`.

The theme is `html[data-bs-theme="light|dark"]` (shared with Bootstrap); automatic follows
the system and is the default. `RIBBI.theme { mode, resolved, set() }`.
`html[data-display="standalone|browser"]` marks the installed app.

Persisted keys are declared in `core/storage.js` (JSON values): `ribbi:theme`, `ribbi:lang`,
`ribbi:whatsapp-button`, `ribbi:analytics-consent`,
`ribbi:push-prompt`, `ribbi:install-prompt` (dates of «Ahora no» on the offers), `ribbi:push`,
`ribbi:splash` (the intro already played). Storage may be blocked; every caller tolerates it.

## Manifest

`manifest.webmanifest`: `id` and `scope` `./`, `start_url` `app/splash.html?source=pwa`,
`display: standalone`, icons in `assets/icons/app/`. Keep the manifest `theme_color`, the pages'
`theme-color` and `--color-brand` coordinated.
