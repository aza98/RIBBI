# Offline and PWA

## Pieces

| Piece | Path |
| --- | --- |
| Identity | [manifest.webmanifest](../manifest.webmanifest) |
| Worker entry and local Workbox 7.4.1 | [sw.js](../sw.js), `vendor/workbox/7.4.1/` |
| Caches and limits | [service-worker/config.js](../service-worker/config.js) |
| Precache inventory and route | [precache-manifest.js](../service-worker/precache-manifest.js), [precache.js](../service-worker/precache.js) |
| Runtime routes and offline redirect | [routes.js](../service-worker/routes.js) |
| Update protocol | [messages.js](../service-worker/messages.js), [updates.js](../assets/js/pwa/updates.js) |
| Registration and install prompt | [register.js](../assets/js/pwa/register.js), [install.js](../assets/js/pwa/install.js) |
| Push (OneSignal) | [services/push.js](../assets/js/services/push.js), its own worker [onesignal-worker.js](../service-worker/onesignal-worker.js) |
| Screens | `app/splash.html`, `app/offline.html`, `app/settings.html` |

`sw.js` imports `assets/js/core/version.js`, then Workbox (local production modules,
`debug: false`), then the `service-worker/*.js` modules. Every
`importScripts` happens during the worker's first evaluation.

## Precache

```sh
node tools/verify.mjs --write-precache
node tools/verify.mjs
```

In `precache-manifest.js`, edit `pages`, `extra` and `ignore` by hand; `files` is generated
with a content hash per file. The generator follows the `link`/`script` tags of the listed
pages, `url()` inside their stylesheets, the manifest and its icons, plus
`extra`. **It does not follow `@import`, `img`, `srcset` or URLs built in JS**: images that are not in
`extra` are cached only once viewed. RIBBI precaches the eight pages (`404.html` is the server's, not precached), the app logo, the interface icons (`ui.svg`),
the Conexión panorama, the CIMA images and the logos that are the event titles on Eventos. `ignore` lists
`assets/data/`: pages preload the church data, and a precached copy would be served before
the network-first route below, so corrected records would wait for a release.

## Runtime strategies

The precache route is registered first and wins.

| Request not answered by the precache | Strategy |
| --- | --- |
| Navigation | Network first, 3 s timeout; no network and no copy → redirect to `app/offline.html?from=<url>`. Navigation preload is off: every page is precached and served from the precache, so a preload would download HTML no one reads |
| `assets/data/*.json` | Network first, 3 s; warmed at install so the finder works offline |
| Own images | Stale-while-revalidate (the cached copy shows at once; a replaced file shows on the next view), 80 entries, 30 days |
| OpenStreetMap tiles | Cache first, 200 tiles, 7 days: only tiles already viewed (requested with CORS); no bulk prefetch, as the OSM policy requires. Same setting as IBMty |
| Google Analytics, OneSignal, Instagram | Network only |

On activation, `ribbi-*` caches that are not current are deleted; Workbox cleans its own
precache. The parameters `source`, `from`, `utm_*` and `fbclid` are ignored when matching
precached files. The offline page's «Reintentar» goes back to the `from` page, and so does
the connection coming back.

## Updates and installation

1. Registration after `load`, scope = site root, `updateViaCache: 'none'`; updates are
   also checked when the app returns to the foreground.
2. A new worker installs its precache and waits. The page shows «Hay una nueva versión de
   RIBBI.» with «Actualizar».
3. Accepting sends `SKIP_WAITING` to the worker waiting at that moment (a newer release may have
   replaced the first one); the page reloads once it takes control, or at once if another tab
   already applied the update. A page opened offline shows the offer when the connection returns.
4. On the very first install there is no previous worker: it activates and claims pages.

`pwa/install.js` keeps `beforeinstallprompt`; `prompt()` resolves to the person's choice. The install
offer is a floating card on the public pages (`components/notices.js`). When cookies still need
a decision, the next card shows a preview below them. It offers installation in the browser or
notifications in the installed app, subject to support and saved preferences. Closing the expanded
install offer folds it for 30 days into the floating «Instalar app» button. The gear popover keeps an «Instalar la app» row (iPhone/iPad:
the Add to Home Screen steps) while the browser can install.

## Identity and limits

Keep `id: "./"`, `scope: "./"`, `display: "standalone"` and
`start_url: "app/splash.html?source=pwa"` unless a migration is intended. Push runs in
OneSignal's own worker (`service-worker/onesignal-worker.js`, scope `service-worker/onesignal/`,
where no page lives), as OneSignal recommends next to an existing worker: the app worker never
loads OneSignal, and the two never replace each other. With `onesignal.appId` set, the page SDK
loads only when the visitor turns notifications on or off, and then on each visit while they
stay on (`ribbi:push`). Maps, embeds and push are not fully offline.

Evidence is recorded in [status](status.md). Chromium tests do not establish Safari/iOS
installation or notification behavior; test real devices before claiming support.
