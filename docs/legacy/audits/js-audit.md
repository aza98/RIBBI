# JS audit: RIBBI (temporary task record, do not commit)

Phase 1 (read-only audit) and Phase 2 (refactor), 2026-10-12. Final status is the last column of §2 and §3; Phase 2 results are in §7.

Phase 1, read-only, 2026-10-12. The working tree includes the uncommitted CSS refactor and footer fix; neither was touched.
Scope: js/main.js, js/pages/*.js, js/services/*.js, sw.js and config/config.js (1531 lines). vendor/ and the inline early-theme script are out of scope.

## 1. Load map (`<script>` order)

| Page | Scripts, in order (all `defer`) |
| --- | --- |
| index | leaflet → markercluster → workbox-window → config → churches-service → analytics-service → push-service → main → **eventos.js** → index.js |
| red | gsap → ScrollTrigger → workbox-window → config → analytics-service → push-service → main → red.js |
| iglesias | leaflet → markercluster → workbox-window → config → churches-service → analytics-service → push-service → main → iglesias.js |
| eventos | gsap → ScrollTrigger → workbox-window → config → analytics-service → push-service → main → eventos.js |
| settings | workbox-window → config → analytics-service → push-service → main (no page script) |
| offline | early-theme inline script only |
| splash | gsap → splash.js (no config, no main.js) |

Every page with main.js also has the inline early-theme script in `<head>`.

### Cross-file globals

Only bindings consumed by another file are listed. Everything else is file-local.

| Defined in | Global | Consumed by |
| --- | --- | --- |
| config.js | `APP_CONFIG` | main.js (`getConfigValue`), sw.js (`meta.appVersion`) |
| main.js | `getConfigValue` | analytics-service, push-service |
| main.js | `readStorage`, `CONSENT_STORAGE_KEY` | analytics-service |
| main.js | `renderPushUi` | push-service |
| churches-service | `getChurches`, `escapeHtml`, `renderChurchMap` | index.js, iglesias.js |
| churches-service | `hasLocation`, `getChurchIcon` | iglesias.js |
| analytics-service | `isAnalyticsEnabled`, `applyAnalyticsConsent` | main.js |
| push-service | `isPushConfigured`, `pushActive`, `initPush`, `requestPush`, `disablePush` | main.js |
| vendor | `L` | churches-service, index.js |
| vendor | `gsap`, `ScrollTrigger` | red.js, eventos.js, splash.js |
| vendor | `workbox` | main.js |

The services reference main.js bindings that are defined after them in load order. That works because every call happens at DOMContentLoaded or later. Keep it that way: no service may call those bindings at evaluation time.

### What eventos.js does on index.html

- **Side effects:** `renderCountdowns()` runs once, then `setInterval` re-renders it every second for the page's lifetime. It writes the hidden seconds and minutes digits too, but skips writes when the text is unchanged.
- **Missing dependencies:** `initEventosMotion()` returns at its `!window.gsap` guard because GSAP isn't loaded on index. There are no errors and no `registerPlugin` call.
- **Wasted work:** about 8 `querySelector` calls per second plus the hidden-digit updates. That's negligible, and no change is proposed (see J14).

## 2. Findings ranked by benefit/risk (zero behavior change)

| ID | file:line | Category | Evidence | Proposed change | Risk | Lines saved | Move target + pages | Behavior change | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| J01 | main.js:7-8 | Dead code | `UI_STRINGS.settings` and `settingsTrigger` have 0 references, and there's no bracket access to UI_STRINGS anywhere. | Delete both keys. | low | 2 | – | N | applied (−2) |
| J02 | main.js:228-247, 269-296 | Duplicate | The analytics banner and the push banner build the same `.consent` card: `div` + region role + aria-label + `p > i + span` + ghost and primary `.consent__button`s. Only the strings, icon and data attributes differ. | One local helper in main.js returns the card element; both call sites pass label, icon, text and two button specs. The DOM output stays identical. | low | ~10 | main.js; all pages with main.js | N | applied: `createConsentCard()` in main.js. The consent banner markup is byte-identical; the push banner only loses indentation whitespace inside its innerHTML |
| J03 | main.js:329-339 | Duplicate | `setTheme` repeats the guarded `localStorage` set/remove that `writeStorage` (:185) already does. Do **not** fold `getThemePreference` into `readStorage`: its catch falls back to `dataset.theme`, which `readStorage` can't express. | `writeStorage(THEME_STORAGE_KEY, theme === 'light' \|\| theme === 'dark' ? theme : null)`. | low | 5 | main.js | N | applied |
| J04 | main.js:109; churches-service.js:50, 54 | Convention (strings) | Shared user-visible strings sit outside UI_STRINGS: "Cerrar menú"/"Abrir menú" (the nav on every page), plus "Acercar"/"Alejar" and the OSM attribution (map service, index + iglesias). | Add UI_STRINGS keys and reference them. The service reads them at call time, after main.js has evaluated. | low | −4 | main.js UI_STRINGS; all pages / index, iglesias | N | applied: 5 UI_STRINGS keys (`menuOpen`, `menuClose`, `mapZoomIn`, `mapZoomOut`, `mapAttribution`); the service reads them at call time |
| J05 | index.js:69, 81; iglesias.js:3, 173 | Duplicate (strings) | `n + ' iglesias'` is built four times, including a copy of `CHURCH_STRINGS.count`'s prefix inline at iglesias.js:173. | Add `UI_STRINGS.churchCount(n)`; use it in index.js and inside `CHURCH_STRINGS.count` and the `mapUnavailable` status. Output text stays identical. | low | 1 | main.js UI_STRINGS; index, iglesias | N | applied: `UI_STRINGS.churchCount()`; text identical |
| J06 | iglesias.js:178-184 | Dead code | `linkedId` duplicates `linkedChurch.id` and is only used once, inside a guard. | Use `linkedChurch.id` directly. | low | 2 | – | N | applied |
| J07 | eventos.js:1-3; main.js:500 | Duplicate | `Math.max(0, new Date(x).getTime() - Date.now())` appears in `getTimeLeft` and inline in `renderDaysLeft`. | Move `getTimeLeft` to main.js and use it in both. eventos.js loads after main.js on every consumer page. | low | 1 | main.js; index, eventos | N | applied: `getTimeLeft` moved to main.js; the same ISO/UTC-6 parsing (countdowns verified at three clock values) |
| J08 | red.js:121-123 | Convention (comments) | "// Firma." is immediately repeated as "// Firma: …", and the comment is a 3-line block. | Keep one line. | low | 2 | – | N | applied |
| J09 | main.js:133 | Dead code (unverified) | `setActiveNavItem` toggles `.is-active`, but no CSS or JS reads it (the CSS audit confirmed no rule). `aria-current` is the contract and stays. | Remove the class toggle only. | low | 1 | – | N (DOM class only) | applied: the only DOM difference (20 snapshots); `aria-current` unchanged |
| J10 | index.js, iglesias.js, eventos.js | Convention (style) | These three files read like beautified minified code: 15, 37 and 12 lines without semicolons; `!0`/`!1` for booleans; `function()` without the space used everywhere else; a 3-line destructuring at eventos.js:29-31. main.js, the services and sw.js use semicolons and `true`/`false`. | Normalise to the main.js style. ASI-safe: no line starts with `(`, `[` or a backtick after an unterminated line. | low | 0 | – | N | applied: token-equivalent (only semicolons, whitespace and `!0`/`!1` changed); `node --check` OK |
| J11 | index.js:18 | Convention (strings) | The carousel labels "Reanudar carrusel"/"Pausar carrusel" are page-only. iglesias.js keeps its page strings in `CHURCH_STRINGS`; index.js inlines them. | Optional: a small local constant, or UI_STRINGS if you want one place for every string. Single page, so it stays local by rule. | low | 0 | stays local (index) | N | not in this pass |
| J12 | analytics-service.js:7-9, 47-85 | Dead code (unverified) | `hasReportsEndpoint`, `runAnalyticsReport` and `getAnalyticsRows` have no callers. CONTEXT §3 documents this as the prepared GA4 Data API layer. | Keep. Delete `hasReportsEndpoint` only if you decide the prepared API doesn't need it. | – | 0–3 | – | N | applied (partial): `hasReportsEndpoint` removed after confirming it had no callers; `runAnalyticsReport` and `getAnalyticsRows` kept |
| J13 | config.js:4, 9, 14-15 | Dead config (contract) | `meta.productionBaseUrl`, `brand.brandColor`, `contact.email` and `contact.address` have no JS or `data-config-*` consumer. `brandColor` is documented as coordinated with the manifest theme_color; the empty contact values must stay empty. | Keep (APP_CONFIG contract). | – | 0 | – | N | not in this pass |
| J14 | eventos.js:94-98 on index | Robustness / perf | Runs on index for the countdowns: a 1-second interval for the page's lifetime; the motion init exits at its GSAP guard; no console errors. | No change. A slower tick would delay the visible minutes digit once a countdown is under a day (behavior change). | – | 0 | – | N | not in this pass |
| J15 | eventos.js:15-19 | Robustness | `countdown.querySelector('[data-unit=…]')` runs per unit per tick with no null guard. The markup on index and eventos has all four units. | No change. Caching would add code; the markup is verified. | – | 0 | – | N | not in this pass |
| J16 | splash.js:5-10 | Convention (GSAP guard) | The GSAP timeline isn't inside `gsap.matchMedia`, but `playSplash` checks `prefers-reduced-motion` first and skips GSAP entirely. Same effect. | No change. Converting it would restructure the reduced-motion and missing-GSAP redirect paths. | – | 0 | – | N | not in this pass |
| J17 | index.js, iglesias.js, main.js | Safety (clean) | Every data → `innerHTML` path goes through `escapeHtml`. Card URLs use `getSafeUrl` (http/https only); phone and WhatsApp are reduced to digits; the address is URI-encoded; the hash is compared through `encodeURIComponent`. Config values only reach the DOM via `textContent` and `setAttribute`. Remaining notes: config hrefs aren't scheme-validated (trusted repo config), and `pastorPhoto` goes into `img src` escaped but without a scheme check (the contract says relative path; `img src` can't execute script). | No change. | – | 0 | – | N | not in this pass |
| J18 | sw.js:11-100 | sw.js (clean) | All 52 list entries exist on disk. Every own CSS/JS file referenced by the HTML is in `OWN_STATIC`; every vendor file in the HTML is precached; all 8 event images are warmed and used. Precache revision = `APP_CONFIG.meta.appVersion` (importScripts config.js). Every route checks `isSameOrigin`, so third-party requests (OSM, Maps, Spotify, GA, OneSignal) are never cached. `SKIP_WAITING` handling matches `wb.messageSkipWaiting()`. | No change (but see J20). | – | 0 | – | N | not in this pass |
| J19 | main.js, iglesias.js, red.js, index.js | Robustness (clean) | No duplicated listeners. The leaks are page-lifetime only (the eventos interval, the iglesias `resize`). GSAP loops are paused off-screen; red.js's `pointermove` is removed on toggle and in the matchMedia cleanup. Scroll and pointer listeners are passive, and no `touchmove`/`wheel` listener blocks scrolling. No layout thrashing: reads happen in rAF or on explicit actions. | No change. | – | 0 | – | N | not in this pass |

**Total for the zero-change findings:** about 23 lines saved (1.5% of the JS). The JS is already lean; most of the value is in consistency (J04, J05, J10).

## 3. Bug exceptions (behavior change, approve individually)

| ID | file:line | Category | Evidence | Proposed change | Risk | Lines | Behavior change | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| J20 | sw.js:3-6 | Contract / privacy | The worker always runs `importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js')`, even though `onesignal.appId` is empty. That's a third-party request on every worker install or update, against "OneSignal inactive without IDs". config.js is already imported on line 1. | Wrap the import in `if (APP_CONFIG.onesignal && APP_CONFIG.onesignal.appId)`. Imported scripts are byte-checked on worker updates, so setting the ID later still triggers an update. | low | +1 | Y: no CDN request while unconfigured | applied (Y): verified |
| J21 | main.js:290-293, 317-327, 471; push-service.js:8-15, 27-46 | Async | (a) `setNotifications()` is called without a catch, and `requestPush().then(…)` has no catch, so a OneSignal error becomes an unhandled rejection. (b) If the OneSignal page SDK is blocked (for example by an ad blocker), `OneSignalDeferred` never runs: `requestPush` never settles, the "Activar" banner disappears and nothing replaces it, and the Settings switch stays stale. Inactive today (no appId). | Add `.catch` handlers that re-render (`renderPushUi` / `renderNotificationState`). Add `script.onerror` in `initPush` so callers settle. | low-med | +6 | Y: failure path only | applied (Y): verified |
| J22 | main.js:563-575 | Robustness | `showUpdatePrompt` appends a new toast for every `waiting` event (two deploys while open give stacked toasts), and each click adds another `controlling` listener. | Return early if `.update-toast` already exists; register the `controlling` reload once. | low | +2 | Y: at most one toast | applied (Y): verified |

## 4. Console baseline (current tree)

- **Setup:** `python3 -m http.server 8000 --bind 127.0.0.1`; headless Chrome 155 with a fresh profile, real timers and network, service worker allowed; one tab, pages loaded sequentially.
- **Matrix:** 7 pages at 360 and 1200px, normal and reduced motion (28 loads). Each page was scrolled top to bottom so ScrollTrigger and lazy content ran.
- **Result:** 0 console errors, 0 warnings, 0 uncaught exceptions, 0 unhandled rejections, 0 failed requests in both runs.
  - A self-test proved the logger captures warnings and unhandled rejections.
  - The service worker reaches `active` on every page.
  - splash.html stays put while its GSAP timeline plays; under reduced motion it redirects to index.html after about 0.7s, as designed.
- **Environment note:** on one cold first load, `http.server` (listen backlog 5) reset a few parallel connections (`ERR_CONNECTION_RESET` for index.css and leaflet.js). This is server noise, not app code; the two baseline runs had none.
- **`node --check`:** passes on all 11 in-scope files.
- **Tests:** none exist (no package.json or tests/).

## 5. Contradictions between docs and code (reported, not fixed)

1. **CONTEXT §6** lists the APP_CONFIG groups as meta, brand, contact, social, links and analytics. config.js also has an `onesignal` group (`appId`).
2. **CONTEXT §7** says "start_url is index.html" and "no service worker or offline support exists". manifest.json has `start_url: splash.html` (as CONTEXT §3 says), and sw.js plus offline.html are implemented (as §3 and §11 say).
3. **CONTEXT §7** says the settings panel shows "an honest notifications-unavailable notice". main.js renders a working Notificaciones switch with permission flow and unsupported/denied messages, an Analítica row (when configured), and PWA-only WhatsApp, links, legal and about sections.
4. **CONTEXT §3** describes OneSignal as "standalone only". `initPush()` runs in every display mode once `appId` is set (main.js:602), and the Settings switch can use it in the browser; only the banner and bell are standalone-only. Inactive today.
5. **DESIGN_CONTEXT §4** says the Home map cue uses the hand-pointer "on touch/PWA". index.js:47 chooses it by `L.Browser.mobile` only; standalone desktop gets the arrow.

## 6. Phase 2 constraints applied to these proposals

- Targeted edits only; no new files.
- No changes to HTML `<script>` tags or the sw.js file lists (J20 touches neither).
- Global names consumed across files stay as they are.
- Shared logic moves only to main.js or an existing service.
- Verification per approved ID: `node --check`, the console baseline above, and a DOM snapshot comparison for the zero-change IDs.

## 7. Phase 2 results (2026-10-12)

**Outcome.**
- Applied: J01–J10, J12 (partial) and J20–J22.
- Reverted: none.
- Not in this pass: J11 and J13–J19.

**Lines** (measured against a pristine copy taken before the first edit):

| File | Before | After |
| --- | --- | --- |
| main.js | 610 | 614 |
| index.js | 88 | 90 |
| iglesias.js | 202 | 203 |
| eventos.js | 98 | 93 |
| red.js | 139 | 138 |
| analytics-service.js | 85 | 81 |
| push-service.js | 64 | 72 |
| sw.js | 106 | 108 |

churches-service.js stays at 68 lines (2 lines edited). splash.js and config.js are unchanged.

- **Total:** 1531 → 1538 (+7).
- **Zero-change IDs alone:** −10 lines (0.65%). J04/J05 add UI_STRINGS keys, and J10 adds blank lines between top-level declarations.
- **Bug fixes:** +17 lines (J21 +10, J22 +5, J20 +2).

**Harness.** Throwaway, kept in the session scratchpad.
- Headless Chrome 155 over CDP with Node 26.
- Fixed clock (Date override). Third-party requests are blocked and logged. Storage writes are instrumented. DOM snapshots are taken post-init with whitespace collapsed, and scrollbars are neutralised.
- **Baseline:** pristine JS served from a mirror (symlinks to the repo plus copies of the pristine js/, config/ and sw.js). Two runs matched exactly (0 of 69 scenarios differ).
- **Scenarios (69):**
  - 28 page loads: 7 pages × 360/1200 × normal/reduced motion.
  - Navigation: aria-current, menu open/close/Escape, popover, version, on 5 pages.
  - Theme: normal and storage-blocked.
  - Config bindings: 3 pages × browser/standalone, with JS and CSS standalone emulation.
  - Home: carousel pause/resume/next, count, cue, marker → `iglesias.html#church-<id>`, map click → iglesias.html, Leaflet blocked.
  - Iglesias: 25 cards, "n de 25", prev/next, locate, deep link at 360 and 1200, Leaflet blocked.
  - Countdowns: Home and Eventos at three clock values.
  - GSAP: Red and Eventos, normal and reduced motion.
  - Splash: reduced, running and frozen clock.
  - Consent: accept/reject with an injected GA ID.
  - Push: injected OneSignal ID with the SDK blocked (banner, Activar, Ahora no → bell, Settings switch), plus the unconfigured case.
  - Service worker: install with empty and injected appId; two consecutive updates through a file-based sw.js mirror.

**Final run against the pristine baseline.** Differences only where expected:
- **J09:** the `is-active` token in 20 DOM snapshots.
- **J20:** `sw/install-appid-empty` makes no OneSignal SDK request (before: `OneSignalSDK.sw.js`). `sw/install-appid-set` still loads it.
- **J21:**
  - "Activar" with the SDK blocked now settles. Before: the banner vanished with nothing in its place. After: the bell appears and `ribbi-push-prompt=dismissed` is stored.
  - The Settings switch no longer stays on (`true` → `false`).
  - The bell click now settles and re-renders the bell (before: the promise hung).
  - No unhandled rejections in any scenario.
- **J22:** after a page load with a worker already waiting plus one more update, toasts go from 2 to 1 and `controlling` listeners from 2 to 1. Reloads stay at 1, and the new worker activates.

Console: zero errors or warnings, apart from the vendor markercluster `L is not defined` when Leaflet is deliberately blocked, which is identical before and after. One harness flake is excluded from comparisons: the League Spartan 600 font request depends on render timing (pristine code: 1 of 4 runs).

**Quality gate.**
- No project tests exist.
- `node --check` passes on all 11 files.
- No removed identifiers are referenced; all 53 UI_STRINGS keys are used.
- Every HTML script and asset reference and every sw.js list entry resolves.
- config.js values are untouched; no `<script>` tags or sw.js lists were edited.

**Flags.**
- `meta.appVersion` not bumped. The sw.js bytes changed (J20), so browsers pick up the new worker on their next update check. Precached vendor files keep their current revision.

**Pending.**
- Safari/iOS and other WebKit.
- Real installed-app JS: only `matchMedia` display-mode was emulated.
- A real OneSignal app ID with push delivery, and the OneSignal SDK actually loading.
- A real GA property; gtag was only observed being requested, then blocked.
- Unthrottled real networks.

**Assumptions.**
- The server was the scratchpad copy of `SimpleHTTPRequestHandler` with a larger listen backlog. The required `python3 -m http.server` reset parallel connections (backlog 5).
- The fixed clock is a Date override, not CDP virtual time.
- SW updates were simulated by rewriting a mirror's sw.js on port 8001, because CDP interception never sees the update-check fetch.
- No OneSignal web-SDK skill is available (only mobile/journeys skills); J20 and J21 follow the OneSignal Web SDK v16 API already used in push-service.js.
