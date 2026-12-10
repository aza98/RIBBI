# HTML audit: RIBBI (temporary task record, do not commit)

Phase 1 (read-only audit) and Phase 2 (refactor), 2026-10-12. Final status is the last column of §3; Phase 2 results are in §8.

Phase 1, read-only, 2026-10-12. The working tree includes the uncommitted CSS and JS refactors; neither was touched.
Scope: index, red, iglesias, eventos, settings, offline and splash (`.html`), plus manifest.json.

## 1. Head map

| Page | `lang` / `data-page` | Title | Description / OG | theme-color | Icons | Theme script | CSS (after vendor) | Scripts (all `defer`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| index | es / home | Inicio · RIBBI | none / none | #00C0F6 | icon, apple-touch, manifest | yes | bootstrap, fa×3, leaflet, cluster → main → index | leaflet, cluster, workbox-window, config, churches, analytics, push, main, **eventos**, index |
| red | es / red | Conexión · RIBBI | none / none | #00C0F6 | icon, apple-touch, manifest | yes | bootstrap, fa×3 → main → red | gsap, ScrollTrigger, workbox-window, config, analytics, push, main, red |
| iglesias | es / iglesias | Iglesias · RIBBI | none / none | #00C0F6 | icon, apple-touch, manifest | yes | bootstrap, fa×3, leaflet, cluster → main → iglesias | leaflet, cluster, workbox-window, config, churches, analytics, push, main, iglesias |
| eventos | es / eventos | Eventos · RIBBI | none / none | #00C0F6 | icon, apple-touch, manifest | yes | bootstrap, fa×3 → main → eventos | gsap, ScrollTrigger, workbox-window, config, analytics, push, main, eventos |
| settings | es / settings | Configuración · RIBBI | none / none | #00C0F6 | icon, apple-touch, manifest | yes | bootstrap, fa×3 → main → settings | workbox-window, config, analytics, push, main |
| offline | es / offline | Sin conexión · RIBBI | none / none | #00C0F6 | icon, manifest (**no apple-touch**) | yes | bootstrap, fa core+solid → main | none |
| splash | es / splash | RIBBI | none / none | #00C0F6 | icon, apple-touch, manifest | **no** | main → splash | gsap, splash |

- **Shared head elements:** every page has `charset utf-8` and `width=device-width, initial-scale=1.0, viewport-fit=cover`.
- **Brand colour:** theme-color #00C0F6 equals manifest `theme_color`/`background_color` and `APP_CONFIG.brand.brandColor`.
- **Theme script:** the inline early-theme script is byte-identical on the 6 pages that have it (normalised hash `b53bd563`), uses `ribbi-theme`, and is the only inline script anywhere.
- **Load order:** CSS order is vendor → main.css → page sheet; script order matches CONTEXT §6.

## 2. Repeated chrome diff (index.html as reference)

| Block | red | iglesias | eventos | settings | offline / splash |
| --- | --- | --- | --- | --- | --- |
| Skip link → `#main-content` | = | = | = | = | none (no chrome, by design) |
| Header: menu button, brand, 4 links (`data-nav-id` home/red/iglesias/eventos), gear, CTA | = | = | **whitespace only** (multi-line formatting) | = | none |
| Settings popover (`role=dialog`, `aria-label`) | = | = | = | = (duplicates the in-page panel; see H20) | none |
| `<footer class="site-footer">` | = | = | = | **absent** | none |
| Tabbar (5 items; label **"Ajustes"**) | = | = | **whitespace only** | = | none |
| `<main id="main-content" … tabindex="-1">` | = | = | = | = | offline: same attributes in a different order; splash: `class="splash"`, no tabindex |

With whitespace normalised, all chrome on the 5 public pages is identical: the same labels, `data-nav-id` values, hrefs, ARIA attributes and icons. eventos.html is the only formatting outlier (2,907 B of chrome against 2,481 B elsewhere).

## 3. Findings, ranked by benefit/risk

Change type: none / visual / behavior / copy / SEO. Bug, copy and SEO rows are exceptions to approve individually.

| ID | file:line | Category | Evidence | Proposed change | Risk | Change type | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H01 | css/pages/index.css:205 (Home ESCAPE card, index.html:134) | **Bug (a11y contrast)** | axe `color-contrast`: in light theme the Home ESCAPE date renders #f9ecef on #c43d5a at **4.39:1** (13px, weight 500; needs 4.5:1). The cause is `opacity: .9` on `.home-event-mini .event-countdown__date`. EJES (violet) and dark theme pass. | Drop the `opacity` (white on #c43d5a passes) or limit it to the EJES card. | low | visual (tiny) | applied: 4.39 → 5.05:1 (light), 5.62 → 6.55:1 (dark) |
| H02 | css/main.css:531-556 (`.site-nav:not(.is-enhanced)` fallback) + js/main.js `initSiteMenu` (adds `is-enhanced`) | **Bug (CLS)** | Measured with a PerformanceObserver over 5 runs. Until main.js runs, the header sits in document flow with `main { padding-top: 2rem }`. Enhancement makes it fixed and switches `main` to `--navbar-clearance`, so **`main` shifts**. Throttled (4× CPU, 1.6 Mbps, 150 ms): **0.27 at 360px** (above the 0.25 "poor" threshold) and **0.14 at 1200px** on red, and the same shift on index. Unthrottled it appears whenever first paint precedes the deferred scripts (up to 0.27). The JS-injected prototype shifts about 0.002, because `main` reserves the clearance from first paint. | Keep HTML navigation (contract) and remove the shift. **Option A (recommended):** the early theme script (already inline on every page) also sets `document.documentElement.classList.add('has-js')`, and CSS applies the enhanced spacing and fixed position for `.has-js .site-nav` from first paint; without JS the in-flow fallback is unchanged. Failure mode: if main.js fails after the head script ran, phones (<992px) show a menu button that does nothing, so a small "menu not ready" guard is also proposed. **Option B:** reserve the fallback nav's height so the switch doesn't move `main` (fragile, because the fallback wraps differently by width). | med | visual (removes the jump) + behavior | applied (Option A): CLS ≤ 0.05 on every page except iglesias (residual, see §8); the nav shift is gone |
| H03 | js/pages/index.js `renderChurchChips` (`loop.hidden = !items`) / index.html:65 | **Bug (CLS)** | The church carousel starts `hidden` and is revealed after `getChurches()`, pushing everything below it: shift **0.13 at 360px** (the fruit band moves) and **0.05–0.07 at 1200px** (hero re-centres), in both navigation variants. | Reserve its space from first paint (render it visible with a fixed-height empty track and fill it), keeping `hidden` only for the fetch-failure path. | low | visual (removes the jump) | applied: carousel-sourced shift 0.13 → 0 (`min-height` 9.21rem ≤ final 147.375px) |
| H04 | all 5 public pages, `<head>` | **SEO** | No `<meta name="description">` on any page. | Add descriptions built **only from existing copy**: **index** "Somos RIBBI, la Red de Iglesias Bíblicas Bautistas Interdependientes: iglesias autónomas que trabajan juntas para cumplir la Gran Comisión." (hero lead) · **red** "RIBBI es una Red de Iglesias Bíblicas Bautistas Interdependientes: iglesias autónomas que decidimos trabajar juntas, de manera voluntaria, para cumplir la Gran Comisión." (hero lead) · **iglesias** "Encuentra una iglesia cerca de ti. De Monterrey a Panamá y Santo Domingo: consulta horarios, pastores y cómo llegar a cada iglesia." (h1 + Home map copy) · **eventos** "Tres encuentros que nos mueven: CIMA (13–16 de noviembre, San Luis Potosí), EJES (20 de marzo de 2027) y ESCAPE (16 de septiembre de 2027)." (h1 + lineup dates) · **settings** "Configuración de RIBBI: aspecto, notificaciones e instalación de la app." (panel section titles). | low | SEO | applied on 6 pages; splash skipped (no descriptive copy of its own; it is noindex) |
| H05 | manifest.json | **SEO / manifest** | No `description`. | Add `"description"` with the index lead sentence (same text as H04 index). | low | SEO | applied |
| H06 | all 5 public pages, `<head>` | **SEO** | No Open Graph or Twitter tags, so link previews fall back to scraping. | Add the relative-safe set: `og:type=website`, `og:site_name=RIBBI`, `og:title` (= `<title>`), `og:description` (= H04), `twitter:card=summary`. `og:locale` needs owner confirmation (es_MX?), so it's omitted by default. | low | SEO | applied on the 5 navigation pages; offline/splash skipped (noindex utility pages) |
| H07 | offline.html, splash.html `<head>` | **SEO** | The offline fallback and the launch splash are indexable utility pages; the splash redirects immediately. | Add `<meta name="robots" content="noindex">` to both (settings.html is optional, owner's call). | low | SEO | applied |
| H08 | index.html:78, 102, 106; eventos.html:75, 159, 222 | Dead markup | These classes have no consumer in css/, js/ or vendor CSS: `home-network`, `home-events__intro`, `home-cima`, `events-intro`, `cima-pricing`, `cima-speakers`. `home-network` and `events-intro` lost their only rules in the CSS refactor (C03, C06). | Remove the class tokens (keep the elements). | low | none | applied (consumers re-confirmed: none) |
| H09 | eventos.html:38-62, 363-385 | Chrome drift (formatting) | The header and tabbar are pretty-printed across lines; the other 4 pages use one line per element. Content is identical after normalisation; the trailing spaces in link text collapse, so they're invisible. | Re-format to the one-line style used elsewhere, so a plain `diff` can verify the copies (enables H10). | low | none | applied (byte-identical to index after normalisation) |
| H10 | (process) | Chrome drift check | 5 copies × 4 chrome blocks (skip link, header, popover, tabbar). No check exists today. | Without dependencies: a documented one-liner in CONTEXT §11 that extracts each block with `sed` and `diff`s it against index.html (needs H09 first). Optionally a tiny `tools/check-chrome.py` (stdlib only) if you approve a new file. | low | none | applied: `tools/check-chrome.py` (passes; fails with exit 1 on a deliberate drift, test reverted) |
| H11 | red.html:95 | **Copy** | "Colonia del Valle de San Pedro, **Garza García**": the comma splits the municipality name; index.html:81 writes "San Pedro Garza García". | "…de San Pedro Garza García…" (owner to confirm). | low | copy | applied |
| H12 | iglesias.html:83 | **Copy** | "es **sólo** el comienzo": the RAE recommends "solo" without a tilde, and eventos.html:258 already writes "No solo ores". | "solo". | low | copy | applied |
| H13 | eventos.html:264 | **Copy** | "**Co-pastor**": by the RAE prefix rule, "co-" attaches directly ("copastor"). Owner-supplied text. | "Copastor" (owner to confirm). | low | copy | applied |
| H14 | red.html:117; index.html:109 and eventos.html:105 (`alt`) | **Copy (typography)** | Ranges use a hyphen ("Gálatas 5:22-23", "SLP 13-16 NOV") where the site elsewhere uses an en dash ("Isaías 54:2–3", "13–16 de noviembre"). | Use an en dash (–). The alt text mirrors the image text, so that part is optional. | low | copy | applied (visible text only; the alt text is unchanged) |
| H15 | tabbar on 5 pages (e.g. index.html:151) | Copy (terminology) | The tabbar says "Ajustes"; the gear `aria-label`/`title`, popover label, page title and h1 all say "Configuración". | Pick one term (owner decision). "Ajustes" fits the tabbar width; "Configuración" is used everywhere else. | low | copy | applied: 5 gear labels/titles, 5 popover labels, settings title and h1. No UI_STRINGS key held the term. README's mention describes config.js, not UI, and is unchanged |
| H16 | js/main.js `renderWhatsappButton` (JS-rendered `a.whatsapp-button`) | **Bug (a11y, moderate)** | axe `region` on 20 of 20 chrome pages: the floating WhatsApp link is appended to `<body>` outside every landmark. | Append it at the end of `<main>` instead of `<body>`. It's fixed-position, so nothing moves visually; it moves earlier in focus order (before the footer and tabbar). | low | behavior | applied (button appended to `<main>`; pixel-identical) |
| H17 | manifest.json; all `<link rel="apple-touch-icon">` | **Bug (iOS icon)** | icon-192.png and Logo.png are about 80% transparent (corner alpha 0). iOS fills transparent apple-touch-icons with black, so the home-screen icon sits on black. | Needs a new opaque 180×180 asset (cyan or white background), which means a new file to approve. No HTML change until the asset exists. | med | visual (iOS) | not in this pass (opaque icon pending from owner) |
| H18 | offline.html:12-14 | Head consistency | The only page without `apple-touch-icon`; CONTEXT §7 says pages link it. | Add the same `<link rel="apple-touch-icon">` line. | low | none | applied (conditional, change type none) |
| H19 | index.html:82; red.html:56 | Copy (button rule) | "Nuestra historia" isn't verb-first; "Desliza y conócenos" is 19 characters (rule: 1–3 words, verb first, about 16 characters or less). | Report only: wording is the owner's (for example "Ver historia", "Desliza"). | – | copy | not in this pass (owner decision) |
| H20 | settings.html:47 | Redundancy | settings.html carries the settings popover too, so the gear on that page opens a duplicate of the panel already shown. | Optional: drop the popover from settings.html (the gear then reloads settings.html). | low | behavior | not in this pass (owner decision) |
| H21 | splash.html `<head>` | Head consistency | No early theme script, so the splash dots (secondary/accent) follow the system scheme, not a stored theme. The screen is brand cyan either way. | No change recommended. | – | none | no action (conditional: its recommendation is no change) |
| H22 | all pages | SEO (pending) | canonical, `og:url` and `og:image` need absolute URLs; `meta.productionBaseUrl` is empty. | Pending until a production URL exists; no placeholder URLs. | – | SEO | not in this pass (needs production URL) |
| H23 | manifest.json `icons` | Manifest | No `purpose`, so both icons default to `any`. Logo.png is transparent with no safe-zone background, so it **isn't valid as maskable**; Android shows it in its legacy padded treatment. | Don't declare `maskable` with the current files. A dedicated maskable asset is future work (new file). | – | none | no action (conditional: recommendation is not to declare maskable) |
| H24 | index.html:89; red.html:110, 148; iglesias.html:58 | Dead markup (unverified) | The ids `descubre`, `principios`, `creencias` and `iglesias` have no CSS/JS/href consumer, but they're section anchors (`section[id]` gets `scroll-margin`) and may be linked externally. | Keep. | – | none | not in this pass |
| H25 | 20 chrome-page cases | a11y (accepted) | axe `color-contrast`: 146 of 148 failing nodes are white on #00C0F6 (2.12:1): cyan pills, cluster badges, the "Fruto" scale. That's the documented brand exception (DESIGN_CONTEXT §2). | No change. | – | none | not in this pass |
| H26 | (decision) | Navigation | See §5. | Keep the navigation in HTML (contract); add H09 + H10. | – | none | no separate action (conditional: implemented through H02 + H09 + H10) |
| H27 | all pages | Validity / a11y (clean) | 0 unclosed or misnested tags, stray ends, deprecated elements or attributes, inline styles, handlers or non-theme scripts. 0 duplicate ids or broken `aria-controls`/`labelledby`/`describedby`. 0 unnamed icon-only controls; all buttons typed; all FA icons `aria-hidden`; one h1 per page with no heading jumps; every `<section>` named; 0 nested interactive, blocks inside phrasing, or invalid list children. Both iframes have `title`, `loading=lazy` and `referrerpolicy`. Every `target=_blank` has `rel`. | No change. | – | none | not in this pass |
| H28 | all pages | Resources / config (clean) | Every local `href`/`src` resolves; every `<img>` has width and height; below-the-fold images are lazy; every `data-config-*` path exists in config.js; every page is in the sw.js lists (offline via `offlineFallback`). red.html:183 `href="#"` is a hidden placeholder that JS replaces, with an honest no-contact note shown without JS. offline "Reintentar" `href=""` intentionally reloads the requested URL. | No change. | – | none | not in this pass |
| H29 | settings.html | Chrome divergence (likely intentional) | No `<footer class="site-footer">`, even in the browser. Undocumented. | Confirm it's intentional (a PWA tab page); if so, note it in DESIGN_CONTEXT §4. | – | none | not in this pass (owner confirmation) |

## 4. axe and validator summary

- **axe-core 4.10.2:** injected from the scratchpad (not added to the project) into headless Chrome 155.
- **Matrix:** 7 pages × 360/1200px × light/dark (28 runs, 0 harness errors).
- **Run conditions:** reduced motion (so GSAP entrance states don't hide content), third-party requests blocked, scrollbars neutralised.
- **Violations:**
  - `color-contrast` (serious): 148 nodes in 20 cases. 146 are the brand white-on-cyan exception (H25) and 2 are the Home ESCAPE date (H01).
  - `region` (moderate): 20 nodes, all `.whatsapp-button` (H16).
- **Needs review:** `color-contrast` (gradients and images: theme previews, chip initials); `aria-valid-attr-value` on `.site-nav__settings` (its `aria-controls` targets the closed popover); `frame-tested` (cross-origin iframes were blocked).
- **Validator:** a throwaway Python checker (HTML parser plus content-model rules) found 0 errors on all 7 pages (details in H27).
  - It is not a full spec validator: no complete content-model or attribute-value grammar.
  - The W3C Nu service wasn't used, to avoid sending site content to a third party.

## 5. Navigation decision: keep HTML copies (recommended) vs JS-generated

The JS-generated option was measured with a scratchpad prototype of index and red. The prototype removes the header and tabbar from the HTML and injects the identical markup from a deferred `nav-inject.js` that runs before main.js.

| Measure | HTML copies (current) | JS-generated (prototype) |
| --- | --- | --- |
| JS disabled | 7 header links visible and usable (brand, 4 pages, gear → settings.html, CTA); no-JS layout in document flow | **0** header links |
| main.js blocked (404) | Same as JS disabled: 7 links | 0 links (if the injector shares main.js's fate) |
| Visible links without JS | index 14, red 12 | index **7**, red **5** |
| Internal links in raw HTML (non-rendering crawlers) | index 18, red 15 | index **6**, red **3** |
| Link previews (OG scrapers) | Unaffected: they read `<head>` (no description/OG today, see H04/H06) | Unaffected |
| CLS (median of 5; throttled = 4× CPU, 1.6 Mbps, 150 ms) | red: **0.27** (360) / **0.14** (1200) throttled. index: 0.42 / 0.24 throttled, of which 0.27 / 0.14 is the navigation switch and the rest the carousel reveal (H03). Unthrottled: 0 to 0.27, depending on whether first paint beats the deferred scripts | red: **0.002** / **0.003** throttled. index: 0.15 / 0.10 throttled (carousel reveal only, H03) |
| Bytes | 2.5 KB raw, **≈470–550 B gzip per page** (7% of red's gzipped HTML up to 45% of settings'); about 2.5 KB gzip across all 5 pages, SW-cached after the first visit | About 0.5 KB gzip once in a cached script; saves about 2 KB gzip per full 5-page visit |
| Drift risk | 5 copies; measured drift today: **0 semantic differences**, 1 formatting outlier (eventos) | None (one source) |

**Recommendation:** keep the copies in HTML. That's the contract: navigation must work without JS, and it currently survives a failed main.js. The no-JS and crawler link counts drop by more than half under injection, while the byte saving is about 2 KB gzipped per full visit. Two follow-ups:

- Fix the one real cost of the current approach, the enhancement layout shift (H02, Option A: a class set by the existing early script so the enhanced layout applies from first paint). That reaches the prototype's CLS without losing the no-JS fallback.
- Catch drift with H09 (normalise eventos formatting) plus H10 (a dependency-free `sed`/`diff` check).

## 6. Contradictions between docs and code (reported, not fixed)

1. **CONTEXT §7** says pages "link icon-192.png as favicon and apple-touch-icon". offline.html has no apple-touch-icon (H18).
2. **DESIGN_CONTEXT §5** requires button and onward-link labels of 1–3 words, verb first, about 16 characters or less. "Nuestra historia" (index) and "Desliza y conócenos" (red) don't comply. CONTEXT §6 itself fixes the noun-phrase label "Cómo llegar", so the two docs are in tension.
3. **DESIGN_CONTEXT §4** says the offline page has an "Inicio link"; the link reads "Ir al inicio".
4. **DESIGN_CONTEXT §4** describes the footer as present on public pages and hidden only in the installed PWA. settings.html has no footer in the browser either (H29).
5. Navigation terminology isn't specified anywhere: tabbar "Ajustes" versus "Configuración" in the rest of the UI (H15).

## 7. Quality gate (this phase)

- **Tests:** no project tests exist (no package.json or tests/).
- **Validator and axe:** run across the full matrix (§4).
- **Local references:** all resolve (H28).
- **Server:** `python3 -m http.server 8000 --bind 127.0.0.1`; the prototype mirror ran on 8003 from the scratchpad.
- **Pending:** Safari/iOS (the apple-touch-icon behaviour in H17 is documented platform behaviour, not observed here), real screen readers, real devices, and a full W3C Nu validation.

## 8. Phase 2 results (2026-10-12)

**Outcome.**
- Applied: H01–H16 and H18.
- Conditional with no action needed: H21, H23 and H26 (H26 is realised through H02, H09 and H10).
- Not in this pass: H17, H19, H20, H22, H24, H25, H27, H28 and H29.
- Reverted: none.

**Files changed** (lines added / removed):

| File | Added / removed |
| --- | --- |
| index.html | +19 / −6 |
| red.html | +17 / −4 |
| iglesias.html | +16 / −3 |
| eventos.html | +31 / −52 (formatting normalised) |
| settings.html | +17 / −4 |
| offline.html | +9 / −0 |
| splash.html | +1 / −0 |
| manifest.json | +1 / −0 |
| css/main.css | +7 / −6 |
| css/pages/index.css | +11 / −2 |
| js/main.js | +2 / −1 |
| js/pages/index.js | +5 / −0 |
| CONTEXT.md | +13 / −3 |
| **tools/check-chrome.py** | +48 (new; the only new file) |

DESIGN_CONTEXT.md is unchanged: it never names the settings label.

**Bugs, before → after.**

| Bug | Before | After |
| --- | --- | --- |
| H02 CLS, red (navigation shift only), throttled | 0.27 (360px), 0.14 (1200px) | 0.0024, 0.0026 (prototype: 0.002) |
| H02 CLS, settings, throttled | 0.32, 0.41 | 0.0006, 0.001 |
| H02 CLS, eventos, throttled | 0.32, 0.18 | 0.051, 0.042 |
| H02/H03 CLS, index, throttled | 0.42, 0.21 | 0.014, 0.046 (remaining: font-swap reflow; no carousel-sourced shift) |
| H01 Home ESCAPE date contrast | 4.39:1 light, 5.62:1 dark | 5.05:1, 6.55:1 |
| axe violations (70 runs) | contrast 365, region 50 | contrast 360 (all white-on-cyan brand nodes), region 0 |

**Navigation guard** (5 pages × 360/1200): with JS disabled or main.js blocked, the header is in document flow with 7 clickable links, no visible menu button and no `has-js` class. With JS, the header is fixed and enhanced, with `has-js`. The theme script is byte-identical on all 6 pages and keeps its storage guard.

**Checks run.**
- **Visual and computed:** headless Chrome 155. 7 pages × 360/768/991/992/1200 × light/dark, plus no-JS, main.js-blocked and standalone (JS + CSS emulation) at 360/1200: 112 cases. The baseline was captured twice (1 noisy case).
- **Pixel differences:** confined to approved text regions only: H01 dates, H11/H14 red text, H12 "solo", H13 "Copastor", H15 settings h1.
- **Computed differences:** expected only. Opacity (H01), track `min-height` (H03), the WhatsApp button moved into `main` (H16), and visibility inside a `display: none` pending carousel when no JS runs.
- **Behaviour:** the 69 JS-phase scenarios (menu, theme, settings, map, carousel, countdowns, consent, push, service worker). DOM snapshots differ only by the approved changes (0 unexplained); config bindings differ only in order (H16); one service-worker timing flake was re-run twice and matched.
- **CLS:** PerformanceObserver, 7 pages × 360/1200, 3 runs each, unthrottled and throttled (4× CPU, 1.6 Mbps, 150 ms).
- **axe-core 4.10.2:** 70 runs.
- **Validator:** the throwaway checker plus content model, 0 errors.
- **Drift check:** passes, and fails on a deliberate edit.
- **Other:** `node --check` on js/main.js and js/pages/index.js; all local references resolve; no project tests exist.

**New observations (not fixed).**
1. iglesias still shifts 0.29–0.65 (throttled). The finder list revealing after `getChurches()` pushes the next-pages section and footer. The fix is analogous to H03 (reserve the list's space).
2. Robustness regression from the JS phase (J04/J05): with main.js blocked, iglesias.js:173 and index.js throw `UI_STRINGS is not defined`. On iglesias the cards render, but the status, card nav and deep link stop; on Home the map is hidden. A guarded fallback string or a local constant would restore the old failure mode.
3. In the 320px standalone tabbar, "Conexión" wraps to two lines (pre-existing; not truncated).

**Flags.**
- `meta.appVersion` not bumped.
- sw.js and its lists untouched (tools/ is not served).
- The guard removes `has-js` only at `load`, so on a page whose main.js failed, the inert menu button is visible until loading finishes.

**Pending.**
- Safari/iOS.
- Real installed-app JS.
- Real link previews (WhatsApp, Facebook).
- Real devices and screen readers.
- A full W3C Nu validation.

**Assumptions.**
- The server was the scratchpad copy of `http.server`'s handler with a larger listen backlog, because the default resets parallel connections.
- `has-js` reuses the class name splash.js already sets.
- The carousel reserve (`9.21rem`) is just under the measured final track height (147.375px), so the final layout is unchanged.
