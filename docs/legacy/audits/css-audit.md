# Current CSS audit — Phase 2 complete, 2026-10-14

Temporary task record: **do not commit**. Phase 2 is complete within the approved Axx scope. Existing uncommitted work is preserved. The findings, estimates and source-line references below record the pre-edit Phase 1 checkout; the final status column and Phase 2 results are authoritative for this refactor. Historical Cxx findings and verification are preserved verbatim and are not current approvals or current test coverage.

Scope: `css/main.css` and six `css/pages/*.css` files, 4,845 pre-edit logical source lines (4,781 after Phase 2); `vendor/` excluded from refactoring. Read AGENTS.md, CONTEXT.md §§1–4, 8–9, 11 and DESIGN_CONTEXT.md. Applied Ponytail, Impeccable audit guidance and Context Mode within the requested CSS scope. Impeccable's context launcher returned permission denied; PRODUCT.md and DESIGN.md are absent, so the repository's supplied context was used. No installation or permission change was attempted.

## Current stylesheet load map

The following is actual `<link rel="stylesheet">` order. `fa` means `vendor/fontawesome/css/`; `pages` means `css/pages/`.

| Page | Stylesheet order |
| --- | --- |
| index.html | vendor/bootstrap/css/bootstrap.min.css → fa/fontawesome.min.css → fa/solid.min.css → fa/brands.min.css → vendor/leaflet/leaflet.css → vendor/leaflet-markercluster/MarkerCluster.css → css/main.css → pages/index.css |
| red.html | vendor/bootstrap/css/bootstrap.min.css → fa/fontawesome.min.css → fa/solid.min.css → fa/brands.min.css → css/main.css → pages/red.css |
| iglesias.html | vendor/bootstrap/css/bootstrap.min.css → fa/fontawesome.min.css → fa/solid.min.css → fa/brands.min.css → vendor/leaflet/leaflet.css → vendor/leaflet-markercluster/MarkerCluster.css → css/main.css → pages/iglesias.css |
| eventos.html | vendor/bootstrap/css/bootstrap.min.css → fa/fontawesome.min.css → fa/solid.min.css → fa/brands.min.css → css/main.css → pages/eventos.css |
| settings.html | vendor/bootstrap/css/bootstrap.min.css → fa/fontawesome.min.css → fa/solid.min.css → fa/brands.min.css → css/main.css → pages/settings.css |
| offline.html | vendor/bootstrap/css/bootstrap.min.css → fa/fontawesome.min.css → fa/solid.min.css → css/main.css |
| splash.html | css/main.css → pages/splash.css |

Home **does not load eventos.css**. CIMA hero and `.countdown` are still shared by Home and Eventos. `.event-countdown` itself now occurs only in Home's HTML; Eventos uses `.ejes.ejes--feed`.

## Current selector verification

All 766 non-keyframe selector branches were inventoried against the seven HTML pages and the actual scripts loaded by each consumer. Inspected `js/main.js`, every `js/pages/*.js` and every `js/services/*.js`, including classList, className, templates, attribute writes, dataset writes, toggleAttribute and inline style consumers. Source evidence was checked alongside rendered DOM targets; a source reference alone is not proof that a complete selector matches.

- Chrome DOM probes: seven pages × 360/1200 px × light/dark, 800 px height, reduced motion, browser display mode = **28 cases**. 699 branches had a structural target after normalizing pseudo-elements and transient interaction pseudo-classes; 67 had no observed target. Queries had no errors. This is a selector audit, not a screenshot comparison or an interaction test.
- Of the 67 absent targets, 56 correspond to source-backed states or fallbacks; nine are generic type branches with no current matching elements (`select`, `textarea`, h5/h6, dd, and countdown h2); two remain unverified: `.ejes__body` and `.ejes__embed iframe`. None is labelled dead merely because it was absent in these probes.
- Runtime evidence: menu `.is-open`/`.is-enhanced`, theme and WhatsApp attributes, consent/push/update classes in main.js; `.is-pending`, `.is-paused`, `.is-gone`, `dataset.kind` in index.js; `dataset.focus` in red.js; selected cards and list-only fallback in iglesias.js; `data-urgent` via toggleAttribute in eventos.js. `aria-current`, `aria-expanded`, checked/disabled, focus and native popover states remain part of the selector contract.
- Leaflet/MarkerCluster selectors and `church-marker`/`church-cluster` divIcon classes were retained. Thirteen branches mention vendor-generated Leaflet classes; observed DOM matches do not establish every vendor state. Disabled zoom controls, selected markers, failures, clustering variations and third-party embed replacement remain unexercised or unverified, never dead.
- Inline definitions resolve the apparent CSS-only misses: `--s/--x/--y` in eventos.html:307–313, `--i` in eventos.html:386–391, and `--n` in red.html:98–101. Computed values on their current consumers were checked in Chrome.

## Phase 1 findings and final status

Rows include actionable refactors, explicit keep decisions and contract/documentation observations. `low/med/high` describes refactor/regression risk, not user-impact severity. Savings are approximate net lines including selector/block overhead, not a promise; do not add overlapping estimates blindly. Phase 2 approved A01–A11 and A17–A19 for zero-change CSS refactoring, A25 as a separately verified behavior exception, and A22–A24 for documentation. All other IDs were explicitly skipped.

| ID | file:line | category | evidence | proposed change | risk | est. lines saved | move-to-main (Y/N + pages) | final status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A01 | css/pages/red.css:158,164,170,176,455,460,465,470 | Duplicate within page | Four `--ring`/`--ink` pairs are repeated for SVG rings/tags and the corresponding vision-step. Values match in every theme. No intervening matching token override. | Add each existing vision-step selector to its corresponding earlier ring/tag rule and remove the later duplicate block. Preserve each branch's specificity and all token names. | low | 16–20 | N — red only | applied — zero pixel/computed differences |
| A02 | css/pages/eventos.css:792,796,812,816 | Duplicate within page | `.ejes--feed .ejes__embed` appears twice (margin-top/order); `.ejes--feed .ejes__list` also appears twice (margin/order). Same context; no intervening conflicting declaration. | Merge each pair at the first rule, preserving property values. Keep desktop order resets and grid placement. | low | 6 | N — eventos only | applied — zero pixel/computed differences |
| A03 | css/pages/eventos.css:669 | Redundant cascade | `.ejes__actions .ejes__cta {margin-top:1.5rem}` duplicates the base CTA at :612; the feed rule at :808 sets 0 with higher specificity. Chrome confirms 0 on all four current CTAs at both sampled widths. | Remove this redundant rule. Base CTA fallback remains 1.5rem; feed remains 0. | low | 4 | N — eventos only | applied — zero pixel/computed differences |
| A04 | css/pages/eventos.css:496,900,901 | Overridden declarations | Both current articles in eventos.html:300,375 have `ejes--feed`. `overflow:clip` loses to :774 `overflow:visible`; desktop base columns/gap lose to `.ejes.ejes--feed` at :828, specificity (0,2,0) versus (0,1,0). Chrome confirms visible overflow and 3rem/4rem desktop gaps. No application JS creates a base-only `.ejes`. | Remove only overflow:clip and the overridden desktop grid-template-columns/gap declarations. Keep the `.ejes` grid, mobile gap, padding, tokens and all feed rules. | low | 3 | N — eventos only | applied — zero pixel/computed differences |
| A05 | css/pages/eventos.css:143; css/pages/red.css:73 | Cross-page duplicate | `.cima-highlights` and `.network-join__paths` have identical five-property blocks: grid, 1.25rem gap, zero margin/padding, no list marker. Consumers: Eventos and Red. | Move the exact selector list to the existing shared content section in main.css, then remove originals in the same edit. Retain Eventos' 768px grid/gap override and both selectors' specificity. | med | 7 | Y — eventos, red | applied — zero pixel/computed differences |
| A06 | css/pages/index.css:154; css/pages/red.css:1 | Cross-page duplicate | `.home-events` and `.network-story/.network-beliefs` share the same grid, 2rem gap and hairline border. Consumers: Home and Red; main.css already groups their section padding at :1241. | Move the three selectors' shared block next to the existing section-spacing rules. Keep Red's 768px columns/gap in red.css. | med | 5 | Y — index, red | applied — zero pixel/computed differences |
| A07 | css/pages/iglesias.css:7; css/pages/index.css:258 | Cross-page partial duplicate | Finder status and preview hint share eight declarations: inline-flex, centered items, .5rem gap, border, pill radius, primary color, weight 600 and line-height 1.3. Both use `.public-content .x`, specificity (0,2,0). | Move exactly those eight declarations to a selector list beside the shared map styles. Retain each page's position, sizing, margins, padding, background, effects and font-size. | med | 4 | Y — iglesias, index | applied — zero pixel/computed differences |
| A08 | css/main.css:60,91,114 | Repeated literal / token | `--color-focus` equals `--color-secondary` in light, explicit dark and system-dark. `.cima` independently overrides focus with mint at :2100. No inspected JS/HTML independently writes these tokens. | Set the root focus token to var(--color-secondary); remove only the two dark focus definitions. Keep the focus token name and CIMA override. | med | 2 | N — shared token definition | applied — zero pixel/computed differences |
| A09 | css/main.css:59,90,113 | Repeated literal / token | `--color-on-accent` and `--color-on-secondary` are both white in light and #201827 in both dark paths. No scoped definitions or application writes separate them in this checkout. | Alias root on-accent to var(--color-on-secondary), removing its two duplicate dark definitions. Preserve both semantic names and all consumer references. | med | 2 | N — shared token definition | applied — zero pixel/computed differences |
| A10 | css/pages/eventos.css:714,768,827,892,898,906 | Duplicate media wrappers | Four separate 992px blocks and two 768px blocks. Desktop play/rise both end at 14rem, but rise's 10rem base currently lies between two queries; naïve deletion would break it. | Consolidate 992px rules after both play bases, preserving internal order; consolidate 768px rules before desktop ejes padding so 4.5rem/4rem still wins at 992+. Preserve all thresholds. Keep both play selectors initially; any further pruning needs its own computed check. | med | 12 | N — eventos only | applied — zero pixel/computed differences |
| A11 | css/main.css:783,1041,1245,1420,2005,2297 | Duplicate media wrappers | Two 992px and four 768px blocks. Moving CIMA's 768px padding before its base at :2142 would change rendering. | Merge 992px blocks at the existing later nav block; merge 768px blocks at the final 768px block after CIMA's base. Preserve within-threshold rule order and keep 1200px overrides last. A grouping preference alone does not justify changing cascade winners. | med | 12 | N — shared sheet | applied — zero pixel/computed differences |
| A12 | css/pages/red.css:85–89; css/pages/iglesias.css:124–127; css/main.css:1686–1693 | Cross-page partial duplicate | Join path, church card and next-page tile share border, 1.25rem radius, surface background and the same .04 shadow. Different structures and hover rules. | Optional: extract only the four declarations into a shared selector list next to content tiles, retaining each original branch's specificity. Low benefit; recommend keeping this unless consolidation itself is desired. | med | 4 | Y — red, iglesias; also existing shared next-pages | skipped — per user scope |
| A13 | css/main.css:271,374,418,602,629,730,831,1013,1032,1900,1929,2132; css/pages/eventos.css:370 | Raw color / repeated literal | Thirteen declarations use #fff0 for transparency, including backgrounds, borders, invisible check color, scrollbar track and tap highlight. Historical C31 says replaced, but the current source contains them. | Optional readability change to transparent. This is not an existing color token. Computed color serialization may differ; validate pixels and transitions, and retain literals for states that cannot be verified. Zero line savings. | med | 0 | N | skipped — per user scope |
| A14 | css/main.css:778,798,2279; css/pages/eventos.css:120,216,460; css/pages/splash.css:15,51 | Raw color / existing token | Eight white-alpha declarations outside token definitions. --color-on-brand is permanently #FFFFFF in the inspected themes; using the theme-varying --ejes-fg here would alter dark mode. | If approved, use color-mix(in srgb, var(--color-on-brand) N%, transparent) with each current alpha. Keep fixed white intent. Screenshot comparison is required because serialized colors/functions change; no claim of cross-engine equivalence without testing. | med | 0 | N | skipped — per user scope |
| A15 | css/main.css:651,938,1068,1406,1412,1948,1956,1997,2106,2282; css/pages/eventos.css:210,217,390,435,436,453,459; css/pages/index.css:47,48 | Raw color (keep) | Fifteen declarations contain fixed black shadow/backdrop paints; four mask declarations use opaque #000 stops. --color-shadow-rgb is 32 24 39 in light, so substituting it for fixed black changes light-mode rendering. Mask stop semantics also differ from theme paint semantics. | Retain under zero-change scope. There is no existing invariant-black semantic token. A new scoped token/policy exception and mask compatibility review would need explicit scope, not an automatic substitution. | high | 0 | N | skipped — per user scope |
| A16 | css/pages/splash.css:37; css/main.css:755–764,799 | Raw fixed palette (keep) | Splash uses fixed rgb(0 60 90) at two alphas; preview window dots use #FF5F57/#FEBC2E/#28C840. No existing token matches these. The explicit light/dark preview palette is a theme definition and must stay independent of the active theme. | Retain intentional fixed paints; record the non-token splash/dot exceptions. Do not substitute nearby cyan, coral or active-theme tokens. Creating new scoped tokens provides no savings and changes the custom-property inventory. | high | 0 | N | skipped — per user scope |
| A17 | css/main.css:1638,1643,1726–1756 | Single-page organization | section-intro, reading-copy and scroll-cue appear only in red.html:145,128/153/164/175/184,108. scroll-nudge is consumed only by scroll-cue. | Optional: move these complete rules/keyframes to matching sections of red.css, preserving cascade relationships. They violate the shared-only organizational rule but currently render intentionally. | med | 0 | N — move to red.css | applied — zero pixel/computed differences |
| A18 | css/main.css:1647–1672,2041 | Single-page organization | availability-panel and its icon/link/768px rules are used only by iglesias.html:94–95. | Optional: move complete base and 768px rules to iglesias.css, after reviewing generic text-link overrides. No file deletion, including the minimal settings.css. | med | 0 | N — move to iglesias.css | applied — zero pixel/computed differences |
| A19 | css/main.css:2231–2265,2302 | Single-page organization | Current event-countdown wrappers/modifiers/date/heading rules target Home only (index.html:137–150). Eventos' JS references the class for animation, but creates no such elements. `.countdown` itself is used by both pages. | Optional: move only event-countdown-specific rules into index.css before its mini overrides; retain all `.countdown`, CIMA and hero rules in main.css. Preserve generic h2 branches rather than interpreting absence as dead. | med | 0 | N — move to index.css | applied — zero pixel/computed differences |
| A20 | css/pages/eventos.css:505,658 | Unverified selectors (keep) | `.ejes__body` is absent from HTML, inspected application class generation and sampled DOM. `.ejes__embed iframe` is expected from external Instagram replacement, which was blocked in probes. | Keep both until their runtime/content ownership is settled. Do not delete the iframe rule. The absent body branch is unverified, not proven dead. | high | 0 | N | skipped — per user scope |
| A21 | css/main.css:77–119 | Light/dark duplication (keep) | Explicit-dark and system-dark repeat 18 identical token definitions. The media query is necessary to avoid applying system-dark over an explicit light choice. | Preserve paired theme paths. A08/A09 are narrow independent alias candidates; replacing the remaining fallback with new color APIs or changing theme selectors requires compatibility/contract approval. | high | 0 | N | skipped — per user scope |
| A22 | DESIGN_CONTEXT.md:99; js/main.js:370–396 | Documentation contradiction | Design guide specifies Idioma first; runtime markup renders Aspecto before Idioma. CSS reordering would alter visible/keyboard order assumptions. | Report only. Do not change docs, copy, HTML, JS or visual order in this CSS refactor. | high | 0 | N | applied — documentation |
| A23 | DESIGN_CONTEXT.md:109; css/main.css:558–576; js/main.js:513–545 | Documentation / display-mode contradiction | Guide says footer hidden in installed PWA. Source hides it only in standalone below 992px; rendering JS has no standalone guard. At desktop width the CSS provides no PWA footer exclusion. | Report only. Clarify the intended desktop-standalone contract before changing it; hiding the footer there would be a visual change. | high | 0 | N | applied — documentation |
| A24 | CONTEXT.md:55–56; DESIGN_CONTEXT.md:98; eventos.html:300–453 | Documentation drift | Guides describe EJES/ESCAPE as countdown panels with unpublished details; source now includes detailed feed layouts, concept copy, decorative graphics and Instagram embeds in addition to countdowns. Current official-date/unpublished notes remain visible. | Report the stale screen description; preserve owner-supplied content and all current classes. Updating guides or event facts is outside this phase. | high | 0 | N | applied — documentation |
| A25 | css/pages/iglesias.css:55; css/main.css:72,2007 | Safe-area behavior (defer) | Mobile church-list padding uses per-side safe-area max(), but scroll-padding-inline stays var(--gutter). When an inset exceeds the gutter, the snap/scroll alignment offset can differ from visible padding. Desktop resets visual padding while inheriting that scroll-padding value. | Retain current behavior for zero-change work. A per-side correction needs an explicit behavior exception, asymmetric inset probes and snap/scroll checks; do not change breakpoints or clearance tokens incidentally. | high | 0 | N | applied — A25 exception verified |

## Totals and decisions

| Category | Rows |
| --- | ---: |
| Duplicates within a page | 2 |
| Redundant/overridden cascade | 2 |
| Cross-page complete/partial duplicates | 4 |
| Existing-token aliases | 2 |
| Duplicate media wrappers | 2 |
| Raw colors / repeated literals, including keep decisions | 4 |
| Single-page organization | 3 |
| Unverified selectors | 1 |
| Theme duplication to preserve | 1 |
| Documentation/contract drift | 3 |
| Safe-area behavior exception to defer | 1 |
| **Total** | **25** |

Additional common declarations (list resets, icon sizing, flex centering, pills) were compared across page sheets. Isolated 1–4-property coincidences are not shared components: grouping them commonly adds selector/block overhead and couples unrelated controls. Examples are event-lineup icon versus locate button, ticket/check icon versus church-detail icon, and family-age chip versus missionary badge. Do not move these merely because literals match. Home's map shadow and Iglesias' desktop map shadow also match, but their media conditions differ; moving the latter into a shared base would add an unwanted mobile shadow/border.

Max-width queries are confined to the existing 767.98px mobile Home rules, 991.98px Red reordering and 991.98px standalone navigation. They are existing width-specific overrides, not evidence of a broken mobile layout; converting them mechanically increases resets and risks behavior. The 1200px queries in main.css and eventos.css are outside 768/992, but match the documented desktop tier and content cap. Preserve all thresholds, including the fractional upper bounds.

`!important` occurs only in [hidden] and the reduced-motion universal reset (five declarations). No unnecessary occurrence established. The body min-height pair 100vh/100svh is a fallback, not a removable duplicate. Prefixed blur, masks, clamping, scrollbar, font-smoothing and tap-highlight declarations were inventoried; no support policy or Safari/Firefox verification establishes that their removal is safe. No prefix deletion is proposed. Focus, white-on-cyan, 44px targets, safe areas, clearance tokens, reduced motion and light BEM remain contracts.

RGB companions: brand and surface pairs agree in all applicable themes. Shadow RGB is intentionally warm-dark in light and black in dark, not a dark-mode companion to text-primary. Scoped CIMA mint alpha definitions agree with #2FE0B8; --cima-* definitions are allowed and remain scoped. No out-of-sync companion found.

## Phase 1 verification record (before the approved edits)

- Inspected git status and the full css/ diff without modifying existing work; captured hashes of CSS, HTML, inspected JS, config and guides. Hash comparison passes: those sources remain unchanged. Only this temporary report was edited, with the previous report preserved below.
- `rg` inventory found no application package.json, tests directory or test runner. Existing `python3 tools/check-chrome.py` passes: `chrome: in sync`.
- Throwaway Python 3.9.6 analysis outside the repo passes braces in seven CSS files, ten local CSS url() targets, defined var() names (50 CSS-defined names plus five inline names), no unused CSS token names and no empty style rules. Definitions were checked with HTML/JS, not just global :root. Explicit/system-dark token values and RGB pairs were asserted.
- Google Chrome headless via CDP, driven by Node 26.11.1, served with `python3 -m http.server 8000 --bind 127.0.0.1`: 28 DOM/computed-token probes at 360×800 and 1200×800, light/dark, reduced motion, browser mode. Local styles/scripts/data loaded. Remote requests and sw.js were blocked; external embeds and map tiles were not verified. Splash timers were suppressed in the audit browser to keep its DOM inspectable. No application JS was changed; node --check applied only to the throwaway probe.
- Scratch scripts, source-hash snapshot, full selector ledger, DOM evidence and assertions are under `/private/tmp/ribbi-css-audit-20261013`; they are not project files or tests. The complete current selector ledger is in analysis.json, and final checks are in phase1-checks.json.
- **Not run:** screenshot/visual-diff baseline; 320/768/991/992/1920 widths; full normal-motion and system-theme runs; standalone emulation or installed behavior; interaction states; safe-area/landscape/zoom; external-provider states; Safari/Firefox/real devices. Earlier historical coverage below does not cover this checkout. Browser availability is confirmed, but a zero-visual-diff refactor is not yet verified.
- After approved CSS IDs: capture a fresh full baseline before the first CSS edit, apply one approved finding per targeted edit, preserve consumers/specificity and compare each group. Revert any regression. Contract observations and keep rows do not authorize visual, behavior, breakpoint, token-rename or dependency changes.
- No stylesheet URLs or worker lists need changing for the proposed edits. No appVersion bump or sw.js edit was made. CONTEXT.md §11 requires a version bump for an eventual release; that release step remains outside the user's explicit no-version-change instruction for this task.

## Phase 2 results — 2026-10-14

Approved scope is complete. Applied: **A01–A11, A17–A19, A25 and A22–A24**. Reverted: **none**. Skipped as instructed: **A12–A16, A20, A21**. Each ID was applied in a separate targeted replacement step; every move removed its original in the same step. A25 was the final CSS edit, followed by documentation only. No project files were created, deleted or renamed in Phase 2.

### Regression check against the historical Cxx record

C31's replacement is absent: **13 `#fff0` declarations** exist in the pre-refactor checkout and remain untouched (A13 was not approved). Semantic spot checks of C01–C14, C16–C25 and C27–C30 retain the earlier removals, shared groups, token use, theme paths and safe-area work; some Red hero layout from C11 has since evolved. C15's selection rule and C26's hidden-logo width are present because the historical audit explicitly reverted them. This does not indicate a wholesale revert. Short color forms, omitted terminal semicolons and missing final newlines suggest a minifier/formatter pass; **that cause is an inference, not proven provenance**. Repository configuration/scripts and active Git hooks did not identify a responsible command or hook. Git history contains only the initial shell commit, so it cannot establish provenance for the later uncommitted Cxx changes. No historical Cxx edit was reapplied.

### Equivalence and integrity

The pre-edit reference contains **1,380 screenshot/computed pairs**: 588 regular cases, 672 forced pseudo-state cases and 120 separate open-popover cases. All seven pages, widths **320, 360, 768, 991, 992, 1200, 1920**, height 800; explicit light, explicit dark and system-dark; normal/reduced motion; browser/CSSOM-standalone. At 360/1200: forced hover, active, focus-visible (with focus) and hover+active. Menu-open, urgent countdown and synthetic consent/update/push elements were included. All DOM elements, authored/rendered pseudo-elements and all 55 CSS/inline custom-property names were snapshotted.

- A01–A04: **288 comparisons, zero differences**.
- A05–A11/A17–A19: 1,380 comparisons first exposed Leaflet startup pan/cluster drift. Unchanged-original-source controls reproduced it (60 initial cases, then six cases after an intermediate stabilization attempt), excluding CSS refactoring as its cause. The final throwaway harness waits for initialized maps/data and fonts/layout, disables Leaflet pan/zoom/cluster animations and fits the map after each settled state. It preserves application sources. Final original and refactored controls both passed (6/6 each). The 408 affected Home/Iglesias reference pairs were recaptured from the byte-identical frozen original source; the initial pre-edit goldens remain preserved. The other 972 cases passed unchanged; **all 408 corrected map-page comparisons passed**.
- Final live matrix after A25: **1,380 cases, zero pixel differences**. Fifteen cases retained different Leaflet pane/tile transforms despite identical pixels and unchanged container styles. To remove that vendor state variance, the final CSS test scene fits the source bounds after layout, clears automatic pan bounds, disables automatic resize (manual invalidateSize still measures each responsive layout) and resets the view representation. Original/current controls passed (15/15); all 408 Home/Iglesias pairs were recaptured from the frozen original source and rechecked with this canonical scene, with zero differences. The other 972 final cases were unchanged. A complete offline comparison of all **1,380 final screenshot/computed pairs passes with zero differences**. This complete saved set is the new post-A25 baseline. Initial full-run results remain in `post-A25-baseline/initial-full-summary.json`; canonical rechecks are in `final-maps/` and `offline-final-summary.json`. An intermediate canonical pass had one pixel-only map mismatch with identical computed values; the untouched original source reproduced it. That diagnostic is retained in `final-maps-auto-resize-diagnostic/` and `map-paint-original-control/`; disabling Leaflet automatic resize prevents its callback racing the screenshot. The paired run then exposed one stale popover raster in the original reference, with identical computed styles. Five warmed original/current state captures match exactly; those five reference/result pairs were replaced from the frozen source, preserving the initial failed data in `final-maps/initial-paired-summary.json` and the warm controls in `map-warm-original/`, `map-warm-current/` and `warm-raster-verified.json`.
- `python3 tools/check-chrome.py`: **chrome: in sync**. No other project test runner was found. No application JS changed, so `node --check` was not applicable to application code; the throwaway JS harness passed its syntax checks.
- Integrity: seven balanced CSS files; ten local `url()` targets resolve; 50 CSS-defined plus five inline custom-property names resolve with no unused CSS names; no empty rules. Token-name set, unique media conditions/fractional bounds, vendor-prefix inventory, five `!important` declarations and thirteen `#fff0` declarations are unchanged. White-on-cyan, focus, reduced motion and clearance contracts remain covered by computed snapshots.
- No application HTML, JS, config, vendor, Bootstrap, sw.js, version, stylesheet load order or ignored-file rules changed. Existing uncommitted work is preserved. No commit was made; this report remains untracked.

### A25 safe-area evidence

48 frozen-original-source/after cases, **288 real action probes per side of the comparison**: 844×390 with N=47, 932×430 with N=59, and 1200×800 with N=47; light/dark and browser/CSSOM-standalone, with reduced motion for immediate scroll measurements. Every case exercised first/middle/last `scrollIntoView`, delegated next/prev buttons and a cold `#church-pesqueria` navigation. Scroll padding is now `max(gutter, left inset) max(gutter, right inset)`; visual padding and breakpoints are unchanged.

| Insets (L/R) | Scroll padding before → after | Landscape first/middle/prev/next left edge | Last card right edge |
| --- | --- | --- | --- |
| 0 / 0 | 40/40 → 40/40 px | 40 → 40 px | 40 → 40 px |
| N / 0 | 40/40 → N/40 px | 40 → N px | 40 → 40 px |
| 0 / N | 40/40 → 40/N px | 40 → 40 px | N → N px |
| N / N | 40/40 → N/N px | 40 → N px | N → N px |

Thus the left-inset deficit is corrected by **7px at 844** and **19px at 932**. Next/prev counters remain 2/28 and 1/28, and the hash-selected target remains visible inside the safe snapport. At 1200 the existing desktop grid has zero horizontal range and hidden nav controls; the new per-side computed padding is verified without claiming a horizontal snap interaction there. All zero-inset images, computed snapshots and action metrics match exactly. Nonzero-inset computed changes are confined to the church-list's intended scroll-padding properties. Native cold-hash probes selected and exposed the intended target in all 48 cases; two zero-inset runs varied in vertical scroll timing. Those original captures are retained in `A25-before-native-hash/`, `A25-after-native-hash/` and `A25-native-hash-comparison.json`. For exact settled-geometry comparison, viewport height is fixed before navigation and the application's own `realignHash()` is replayed after data/fonts are ready. This is harness instrumentation, not an application JS change; natural startup callback timing remains unverified.

### Documentation edits

- A22 — DESIGN_CONTEXT settings order: Aspecto, Idioma, Preferencias, matching rendered markup.
- A23 — DESIGN_CONTEXT footer: hidden only in standalone below 992px (991.98px upper bound); shown in desktop standalone.
- A24 — CONTEXT §3 and DESIGN_CONTEXT §4: current EJES/ESCAPE feed layouts, concept copy, decorative graphics, dates/countdowns, Instagram blocks and social links; upcoming details remain unpublished.
- CONTEXT §8 — records A17–A19's resolved ownership: Red introduction/reading/cue, Iglesias availability panel, Home countdown wrappers; timer and CIMA remain shared.

### Task-only file changes

Counts compare the frozen pre-edit working tree, including its existing uncommitted work; they are not the aggregate diff against HEAD. Moved lines count as additions/removals. Logical lines include a final line without a newline.

| File | Before → after | Added / removed |
| --- | ---: | ---: |
| `css/main.css` | 2319 → 2220 | +133 / −232 |
| `css/pages/eventos.css` | 999 → 969 | +70 / −100 |
| `css/pages/iglesias.css` | 434 → 461 | +36 / −9 |
| `css/pages/index.css` | 452 → 477 | +39 / −14 |
| `css/pages/red.css` | 547 → 560 | +52 / −39 |
| `CONTEXT.md` | 361 → 367 | +9 / −3 |
| `DESIGN_CONTEXT.md` | 191 → 191 | +3 / −3 |
| `css-audit.md` | 269 → 331 | +96 / −34 |

CSS: **4,845 → 4,781 lines; 64 saved (1.32%)**, +330/−394. The unchanged settings.css (4 lines) and splash.css (90) remain present.

### Evidence, assumptions and pending checks

Scratch evidence: `/private/tmp/ribbi-css-phase2-20261014/`; source hashes/selector ledger: `/private/tmp/ribbi-css-audit-20261013/`. `baseline-initial/` preserves the initial pre-edit captures; `baseline/` contains the corrected original reference; `post-A25-baseline/` saves all final pairs; `A25-comparison.json`, `edits.json`, `integrity.json` and the group summaries contain assertions and per-ID records.

Assumptions: Google Chrome 155.0.8059.80 headless/CDP, Node 26.11.1, CSS pixel scale 1, Spanish content, frozen clock/seeded randomness and local data/assets. GSAP/CSS animations were settled, scrollbars neutralized, service worker and third-party requests blocked. Transitions were suppressed only for raster capture to avoid compositor-cache drift; authored computed transition values were restored/read synchronously in every snapshot. Map initialization was explicitly awaited and pan/zoom/cluster animations disabled; final map scenes use source fitBounds with automatic resize disabled, automatic pan bounds cleared and view representation reset after each state. This stabilizes CSS snapshots; application map fitting/pan-bound behavior was not validated. The hash probes fix viewport height before navigation and replay the existing application realignment after data readiness. These comparisons establish settled-state equivalence under that instrumentation, not startup-callback, transition-time or other-engine equivalence.

Pending: Safari/WebKit, Firefox, real devices/notches, actual installed standalone JS paths, external Instagram/other embeds, map tiles/provider failures, natural initial map fitting/pan-bound behavior, native hash startup callback timing and genuine permission/update delivery flows. CSSOM standalone tests the stylesheet rules only. **Release appVersion bump remains pending** under CONTEXT §11; user explicitly excluded a version bump and sw.js changes here.

---

# Historical CSS audit (preserved record; not current approvals)

# CSS audit: RIBBI (temporary task record, do not commit)

Phase 1 (read-only audit) and Phase 2 (refactor, 2026-10-12). Final status is the last column of §3; Phase 2 results are in §7.

Phase 1, read-only. Source baseline: working tree on 2026-10-12, including uncommitted changes.
Scope: css/main.css (2296 lines) and css/pages/*.css (1997 lines). vendor/ excluded.

## 1. Stylesheet load map (`<link>` order)

| Page | Order |
| --- | --- |
| index | bootstrap → fa (core, solid, brands) → leaflet → markercluster → main.css → pages/index.css |
| red | bootstrap → fa ×3 → main.css → pages/red.css |
| iglesias | bootstrap → fa ×3 → leaflet → markercluster → main.css → pages/iglesias.css |
| eventos | bootstrap → fa ×3 → main.css → pages/eventos.css |
| settings | bootstrap → fa ×3 → main.css → pages/settings.css |
| offline | bootstrap → fa (core, solid) → main.css |
| splash | main.css → pages/splash.css (no Bootstrap, no Font Awesome) |

Home does not load eventos.css. The CIMA and countdown styles Home uses already live in main.css.

## 2. Selector verification

- Every class selector in the page sheets appears in the HTML or JS of a page that loads that sheet. No dead page selectors.
- Every main.css class appears on at least one page.
- JS-generated classes and states are verified in source: `is-open`, `is-enhanced` (main.js); `is-paused`, `is-gone`, `[data-kind]` (index.js); `is-selected`, `church-finder__layout--list-only` (iglesias.js, churches-service.js); `has-js` (splash.js); `[data-urgent]` (eventos.js); `[data-theme]`, `[data-whatsapp-hidden]`, `:popover-open` (main.js); `church-marker`, `church-cluster` (churches-service.js, via Leaflet `divIcon`).
- **Unverified (vendor-generated, never dead):** `.leaflet-bottom`, `.leaflet-right`, `.leaflet-control`, `.leaflet-control-attribution`, `.leaflet-bar`, `.leaflet-disabled`, `.leaflet-tile-pane` (main.css 1829–1912) and `.leaflet-container` (index.css 292).
- JS classes with no CSS (informational only): `is-active` (nav items) and `consent--push`.

## 3. Findings, ranked by benefit/risk

"Zero-change" means the cascade analysis shows the same computed value for every element. Phase 2 verifies each one against the baseline. Line numbers refer to the current working tree.

| ID | file:line | Category | Evidence | Proposed change | Risk | Lines saved | Move to main | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C01 | main.css:1529-1531, 1594-1596, 1634-1636, 1997-1999, 2001-2003 | Dead | Every `.page-intro`, `.content-section` and `.next-pages` is a direct child of `main.main-content`. `body .main-content>:is(…):not(.network-join)` (0,3,1, :1206) sets `padding-block:0`, and :1210 sets the hairline padding-top. The one excluded element, `.network-join.content-section`, gets its padding from red.css `.network-join`: same specificity, loaded later, and it also wins at ≥768. | Delete the five padding-only rules. Keep the reset, which is the documented contract. | low | 20 | N | applied |
| C02 | main.css:2215-2226; index.css:203 | Dead | `a.event-countdown` matches only Home's two minis; Eventos countdowns are `<section>`. On Home, `body .home-event-mini`, `:hover` and `:active` (same specificity, later) plus `body .event-countdown--ejes/--escape:hover` override every declaration. index.css:203 `box-shadow` is itself overridden by the modifier hovers. | Delete the three `a.event-countdown*` rules and index.css:203. Keep index's `:active`, because it must follow `:hover`. | low | 14 | N | applied |
| C03 | index.css:272, 373-375, 418 | Dead | `.home-churches` padding-block (0,1,0) loses to the reset (0,3,1). `.home-network` margin-block loses to `body .main-content>*` (0,1,1). Both are direct children. | Delete the two declarations and the `.home-network` rule. | low | 6 | N | applied |
| C04 | red.css:5, 9-11, 399 | Dead | Same mechanism: `.network-story/.network-beliefs` padding-top 1.5rem (the reset sets 3.5/5rem), `.fruit-band` margin-block, and `.red-hero` padding-block at ≥992 are all on direct children. | Delete. | low | 6 | N | applied |
| C05 | iglesias.css:1-3, 11-13 | Dead | `.public-content .church-intro` (0,2,0) and `.church-finder` (0,1,0) padding lose to the reset (0,3,1). | Delete both rules. | low | 8 | N | applied |
| C06 | eventos.css:1-3, 505 | Dead | `.public-content .events-intro` padding loses to the reset. `.event-upcoming` margin-block loses to `body .main-content>*`. | Delete the rule and the declaration. | low | 5 | N | applied |
| C07 | iglesias.css:188-191,194, 269-270, 337, 341, 350, 355, 362; index.css:221-223,225, 254, 282, 454; eventos.css:94-95,97; red.css:286 | Redundant | Each declaration restates the value an existing rule already gives the same element: `.public-content h3/h4` (margin 0, League Spartan, 700, colour), `.public-content .event-countdown h3` (colour inherit), `.countdown b` (font family), `.church-map` (radius 1.25rem), `body .action-link` (44px, centred), `.public-content h1` (letter-spacing), and base rules for the layout's `display:grid`, `align-items:stretch`, `position:static` and `margin-inline:0`. | Delete the 22 declarations. Keep the ones that differ (font-size, line-height, letter-spacing). | low | 22 | N | applied |
| C08 | index.css:71-94; iglesias.css:94-118 | Cross-page duplicate | The cyan 44px circular icon button is identical in base, hover and active: `.home-churches-loop__button` and `.church-nav__button`. iglesias adds `flex:0 0 44px`, `:not(:disabled)` guards and `:disabled`. | Move the shared base, hover and active to main.css next to the cyan pills as a selector list that keeps each selector's specificity (`body .church-nav__button:hover:not(:disabled)` stays as written). Keep `flex` and `:disabled` in iglesias. Note that this puts page BEM names into main.css; a neutral shared class would need HTML edits, which are out of scope. | low-med | 22 | Y: index, iglesias | applied (grouped selector in main.css content-actions section; iglesias keeps flex + :disabled) |
| C09 | main.css:904-927, 1042-1068 | Duplicate | `.consent` and `.update-toast` share 9 declarations (position, bottom, margin, border, radius, surface, shadow, colour, transition) and identical `@starting-style`. No rule between them targets `.update-toast`. | Use one shared selector list plus one combined `@starting-style`, and keep only the differing declarations in each rule. | low | 12 | N | applied |
| C10 | index.css:258, 377, 426, 462 | Media queries | Two adjacent `(min-width:768px)` blocks, and two `(max-width:767.98px)` blocks 200 lines apart. No intervening rule targets the moved selectors in an overlapping range. | Merge each pair. | low | 6 | N | applied |
| C11 | red.css:351, 358-361, 389-392, 396 | Media queries / overridden | Two `(min-width:992px)` blocks. The base `.red-hero__copy .scroll-cue` desktop values (flex-start, 2rem) are reset below 992 to the values `body .scroll-cue` and the `<a>` default already give. | Merge the 992 blocks, move the two desktop declarations into them, and drop the below-992 resets (keep `grid-area: cue`). | low | 7 | N | applied |
| C12 | main.css:746, 1519, 1526, 1554, 2093 | Redundant | `.theme-preview` `align-content:start` restated at ≥992. `.page-lead` line-height is equal to `.public-content p`. `overflow-wrap:anywhere` is inherited from `.public-content` (1453), and every consumer sits inside it. `body .cima .action-link` transition is identical to the shared pill transition (:432). | Delete the five declarations. | low | 5 | N | applied |
| C13 | main.css:277, 382, 958, 1009, 1087; index.css:81; iglesias.css:105, 285 | Redundant | `cursor:pointer` on `<button>` elements is already set by the global `button{cursor:pointer}` (:179). On `<a href>` nav links it is the UA default; the settings link keeps its href. The `.church-nav__button:disabled{cursor:default}` override is unaffected. | Delete the 8 declarations. | low | 8 | N | applied |
| C14 | main.css:845-847 | Redundant | `.settings__row[hidden]{display:none}` duplicates `[hidden]{display:none!important}` (:183). | Delete. | low | 4 | N | applied |
| C15 | main.css:1969-1972 | Duplicate | `.public-content ::selection` repeats the global `::selection` (:151). `.cima ::selection` still wins by order. | Delete. | low | 5 | N | **reverted**: leaflet.css `.leaflet-tile::selection{background:transparent}` (0,1,1) was overridden by this rule (same specificity, later). Removing it changed tile-image selection from violet to transparent |
| C16 | main.css:76-78, 98, 121 | Light/dark | `:root[data-theme='light']{color-scheme:light}` restates `:root`. `caret-color: var(--color-secondary)` in both dark blocks restates `:root`'s declaration, which already resolves per theme on the same element. | Delete. The theme system and its fallback are unchanged. | low | 6 | N | applied |
| C17 | main.css:1409, 1445-1447 | Redundant | The ≥992 block restates the base `--tabbar-clearance:0px` and `.tabbar{display:none}`. The tabbar only shows in standalone below 992. | Delete. Clearance values are unchanged. | low | 4 | N | applied |
| C18 | main.css:900, 1145 | Redundant (focus) | `.settings__switch:focus-visible` and `body a.settings__row:focus-visible` restate the global `outline: 3px solid var(--color-focus)`. Only the offset and radius differ. | Delete the two `outline` lines and keep offset and radius. Focus stays visible. | low | 2 | N | applied |
| C19 | main.css:455-458, 1090-1093 | Duplicate | `body .site-nav__cta:active` and `body .settings__button:active` are identical. The merged rule still follows the shared `:hover` (:446). | Merge into one selector list at :455. | low | 4 | N | applied |
| C20 | main.css:840-843, 1163-1165 | Duplicate | The same hairline `border-top` appears for `.settings__row` siblings and for `.settings__about+.settings__row`. | Merge. | low | 4 | N | applied |
| C21 | main.css:391-395, 419-422 | Duplicate | The open-popover settings state repeats the nav hover declarations. | Add it to the hover selector list; its specificity is unchanged. | low | 4 | N | applied |
| C22 | red.css:183-189 | Duplicate | `.red-web__node--core` and `--violet` are identical. | Merge. | low | 3 | N | applied |
| C23 | eventos.css:327-340, 422-435 | Duplicate | `.cima-family__age` and `.cima-speakers__talk span` share 8 chip declarations. | Use a shared selector list and keep the differences (font-size, uppercase, grid-column, width). | low | 7 | N | applied |
| C24 | main.css:1358-1373, 1406 | Media queries | The footer-credit `(min-width:992px)` block sits 30 lines above the nav 992 block. Nothing in between touches the credit layout. | Merge into the nav 992 block. | low | 3 | N | applied |
| C25 | splash.css:2-3 | Redundant | `body[data-page='splash']` restates `min-height:100svh` and `margin:0` from main.css `body`. | Delete the two declarations. | low | 2 | N | applied |
| C26 | index.css:12 | Dead | The base `.home-hero__logo` width never renders: `display:none` below 768, and it is overridden at 768 and 992. | Delete. The computed width of a hidden element changes; there is no visual change. | low | 1 | N | **reverted**: the hidden logo's computed width changed (`min(100%,320px)` → 512px). Pixel-identical, but the computed-diff rule applies |
| C27 | main.css:716, 722, 882; splash.css:37, 50 | Literal → existing token | `#FFF` (switch knob, splash tile and dot border) equals `--color-on-brand`, white in every theme. The theme-preview `rgb(0 192 246 / …)` equals `--color-brand-rgb`, which is theme-invariant. Computed strings are identical. | Replace with the tokens. | low | 0 | N | applied |
| C28 | main.css:1900-1912 | Light/dark | The dark map-tile filter rule is duplicated for `[data-theme=dark]` and the system fallback. | Add `--map-tile-filter` to `:root` and both dark blocks; one rule uses `filter: var(--map-tile-filter)`. This adds a token name but renames none. | low | 6 | N | applied (only computed change: the new custom property) |
| C29 | main.css:1975-1977; iglesias.css:61, 63, 74-85 | **Bug (safe area)** | At ≥768, `.public-content{padding-inline:2.5rem}` drops the `max(…, env(safe-area-inset-*))` the base rule uses. iglesias 768–991 full-bleed margins do use `max(2.5rem, env())`. On a landscape phone with an inset over 40px (about 47px on iPhone at 844px wide), content sits under the notch and the map/list overflow, which produces a horizontal scroll. Also, `.church-list` padding applies the *left* inset to both sides, and its scroll-padding ignores insets. | Set `--gutter:2.5rem` at ≥768, after the standalone block. This lets the base safe-area rule apply, removes the ≥768 override and the whole iglesias range query, and uses per-side insets in the `.church-list` padding. **Visual change only when an inset exceeds 2.5rem. Not zero-change: needs explicit approval as a contract fix.** | med | 12 | N | applied (approved visual exception; see §7) |
| C30 | main.css:1392, 1398, 1403, 2070 | Raw colour | The WhatsApp shadows `rgb(37 211 102 / a)` equal `--color-whatsapp`. The CIMA shadow `rgb(10 22 56 / .28)` equals `--cima-navy`. | Use `color-mix(in srgb, var(--token) N%, transparent)`, the pattern already in use. Pixel-identical, but computed strings change serialization, so this can only be verified by screenshot. | low-med | 0 | N | applied (pixel-identical; computed values change serialization only) |
| C31 | main.css:274, 378, 427, 610, 688, 795, 953, 973, 1864, 1893, 2097; eventos.css:373 | Raw colour | `#fff0` (minifier output) is used as transparent. | Replace with `transparent`. Pixel-identical, including transitions (premultiplied interpolation); computed strings differ. Readability only. | low | 0 | N | applied (pixel-identical; computed values change serialization only) |
| C32 | main.css:1074, 1406-1448 | Organization | The nav `(min-width:992px)` block is about 850 lines from the nav rules. `:root[data-whatsapp-hidden] .whatsapp-button` (0,3,0) is 300 lines from `.whatsapp-button`. | Move the 992 nav block to just after the standalone block (:590); no rule between the two positions targets nav or tabbar. Move the WhatsApp-hidden rule next to `.whatsapp-button`; it wins on specificity. | low-med | 0 | N | not approved: no action |
| C33 | eventos.css:594-611 | Organization | Four non-media rules sit after the media blocks. | Move each next to its component; no competing selectors. | low | 0 | N | not approved: no action |
| C34 | index.css:258, 462; red.css:363; iglesias.css:74; main.css:566 | Media queries (keep) | Max-width queries. Converting index and red to min-width would duplicate main.css base values (h1 clamp, lead) and undo `display:contents`, which means more code and more risk. iglesias is removed by C29 if approved. main:566 is the standalone navigation contract. All thresholds match 768/992. | No change, apart from C10, C11 and C29. | – | 0 | N | keep/clean: no action |
| C35 | main.css:80-124 | Light/dark (keep) | The dark token block is duplicated verbatim for the `[data-theme]` fallback. Plain CSS cannot share one block between an attribute selector and a media query. `light-dark()` covers colours only (not `--color-surface-rgb` or the shadows) and needs Safari 17.5+. | No change. | high | 0 | N | keep/clean: no action |
| C36 | all files (about 110 selectors) | Specificity (keep) | The systemic `body .x` prefix lifts selectors to (0,1,1) or higher over the Bootstrap reboot and the `body a` link colours, and page overrides copy it. | No change. Removing it is a cascade-wide rewrite with no line savings. | high | 0 | N | keep/clean: no action |
| C37 | red.css:91-94; iglesias.css:167-170; main.css:1648-1657 | Cross-page duplicate (skip) | The same card-surface quartet (border, 1.25rem radius, surface, `0 2px 8px …/.04`) appears in `.network-join__path`, `.church-card` and `.next-pages .text-link`. | Skip. It saves about 6 lines but couples page classes into main. | low | 6 | Y: red, iglesias (not recommended) | keep/clean: no action |
| C38 | see evidence | Repeated literals (skip) | No existing token covers these: `0 2px 8px rgb(var(--color-shadow-rgb)/.04)` ×4; the brand button shadow `0 2px 8px …/.28` ×4 and its hover `0 4px 14px …/.38` ×3; and the hover border `color-mix(… brand 50%, border)` ×3. | Skip unless you want new tokens (DESIGN_CONTEXT §2 says to add tokens only when needed). | low | 0 | N | keep/clean: no action |
| C39 | main.css:614, 715-762, 883, 1010, 1922-1966, 2257-2260; eventos.css (CIMA); splash.css:16, 38 | Raw colour (keep) | These are intentional: black shadows on markers, switch and chips; white alphas in the CIMA world and countdowns; the theme-preview palette, which must ignore the active theme; macOS window dots; `::backdrop` (custom properties do not reach it in older Chromium); the cyan splash shadow. Scoped `--cima-*` tokens are allowed. | No change. | – | 0 | N | keep/clean: no action |
| C40 | main.css:184, 2045-2048 | !important (clean) | Only `[hidden]` (splash loads no Bootstrap) and the reduced-motion universal reset use it. Both are needed. | No change. | – | 0 | N | keep/clean: no action |
| C41 | – | Vendor prefixes (clean) | All are still needed: `-webkit-backdrop-filter`, `-webkit-mask-image`, the line-clamp trio, tap-highlight, `::-webkit-scrollbar`, font-smoothing. | No change. | – | 0 | N | keep/clean: no action |
| C42 | – | Tokens and integrity (clean) | No undefined `var()`, no unused tokens, every `url()` resolves, braces are balanced, no empty rules. RGB companions are in sync: surface-rgb (light and dark), brand-rgb, and shadow-rgb, which equals text-primary. | No change. | – | 0 | N | keep/clean: no action |
| C43 | main.css:2285; eventos.css:573 | Media queries (keep) | The 1200px tier goes beyond 768/992 but matches the 1200px content cap and is consistent across both files. | No change. | – | 0 | N | keep/clean: no action |

**Totals:** about 190 lines saved by zero-change findings (C01–C27, C28 excluded), plus 6 (C28, which adds a token) and 12 (C29, a visual fix).

## 4. Contradictions in the context docs (reported, not fixed)

1. **CONTEXT.md §11** gives the server as `--bind 127.0.7.3` / `http://127.0.7.3:8000`. On this Mac, binding fails with `[Errno 49] Can't assign requested address`. It looks like a version find-and-replace artifact of `127.0.0.1` (the version is 0.7.3). Phase 2 uses `127.0.0.1` as you specified.
2. **DESIGN_CONTEXT §5** says the installed PWA's top pill "becomes brand-only". main.css:582-585 hides `.site-nav.is-enhanced` entirely in standalone below 992, and `--navbar-clearance` becomes the bare safe-area inset.
3. **CONTEXT §8** ("page-only styles in css/pages/") is in tension with **DESIGN_CONTEXT §4** ("shared content styles … availability panels" live in main.css). `.availability-panel` (iglesias) and `.scroll-cue`, `.section-intro`, `.reading-copy` (red) are single-page today but stay in main.css by the second rule. Not proposed for change.

## 5. Flags

- Neither `meta.appVersion` nor `sw.js` needs to change. Own CSS is in `OWN_STATIC` (runtime stale-while-revalidate), not precached by revision, so a CSS-only change reaches users on their second load.
- There is no package.json, tests/ directory or test runner.

## 6. Phase 2 verification plan

- Browser: Google Chrome (installed), headless, driven by a throwaway Node script over CDP using Node 26's built-in WebSocket. No dependencies are installed. The script lives in the session scratchpad, outside the repo.
- Matrix: 7 pages × widths 320/360/768/991/992/1200/1920 × light, dark and system-dark, plus reduced motion. Each cell records a `getComputedStyle` snapshot of every element (pseudo-elements included) and a full-page screenshot, before the first edit and after each group of edits.
- Standalone emulation: CDP cannot emulate `display-mode`. The script rewrites `(display-mode: standalone)` media rules through CSSOM in both runs. This covers CSS only; JS `matchMedia` standalone behaviour (tabbar, settings rows) is not emulated and stays pending.
- Deterministic state: the clock is frozen for countdowns. Animations are paused, or reduced motion is captured as its own mode. The carousel and GSAP timelines get a fixed settle time. OSM tiles and the Google/Spotify iframes are blocked (network-dependent) and treated as unchecked.
- Computed-string differences from C26, C30 and C31 are expected; those IDs are accepted by pixel diff only.

## 7. Phase 2 results (2026-10-12)

**Outcome.** 31 IDs applied (C01–C14, C16–C25, C27–C31) and 2 reverted (C15, C26). C32–C43 needed no action.

**Lines.** CSS went from 4293 to 4100 lines (−193, 4.5%):

| File | Before | After |
| --- | --- | --- |
| main.css | 2296 | 2233 |
| index.css | 490 | 447 |
| red.css | 404 | 387 |
| iglesias.css | 406 | 351 |
| eventos.css | 610 | 597 |
| splash.css | 83 | 81 |
| settings.css | 4 | 4 |

No page sheet became empty.

**Verification harness.** Throwaway, in the session scratchpad; nothing was added to the repo.
- Headless Google Chrome 155 driven over CDP by a Node 26 script with no dependencies.
- The baseline is served from a scratchpad mirror containing the pristine pre-refactor CSS.
- Matrix: 7 pages × widths 320/360/768/991/992/1200/1920 × light, dark, system-dark, reduced motion, standalone (CSS-emulated) and standalone-dark, for 294 cases.
- States pass (21 cases: 360 light, 1200 light, 1200 dark):
  - :hover, :active, hover+active and focus+:focus-visible forced on every interactive element and every `:hover`/`:active`/`:focus` target derived from the CSS;
  - injected consent, update-toast and push-bell components, captured at their `@starting-style` and resting values;
  - the open mobile menu and the open settings popover;
  - `[data-urgent]` countdowns;
  - 83 forced-state element screenshots.
- Notch set (56 cases): 844×390 (inset 47), 932×430 (59), 844×390 (20) and 1200×800 (47), light and standalone, with `Emulation.setSafeAreaInsetsOverride`.
- Determinism measures:
  - Date frozen;
  - GSAP settled and CSS animations paused;
  - transitions finished;
  - images decoded;
  - deterministic raster flags;
  - OSM tiles, Google Maps, Spotify and sw.js blocked in every run;
  - scrollbars neutralised (`scrollbar-width:none`), because macOS switched between classic and overlay scrollbars mid-session.
- Two pre-refactor baselines matched exactly (0 differences across 371 cases plus 83 probes). One computed-only flake remains: `margin:auto` on settings at 1920 (pixels identical); every hit was re-captured and confirmed.

**Final run against the original CSS.**
- Pixels: identical everywhere except the 36 notch cases with an inset above 40px (C29).
- Computed values, matrix and states, apart from colour serialization (C30/C31):
  - the new `--map-tile-filter` (C28);
  - `--gutter` at ≥768px (C29);
  - `.church-list` scroll-padding at ≥992px, 20px → 40px (C29; no visual effect).
- Final run against the post-C29 baseline: no differences other than the known flake.

**C29 evidence (inset 47 or 59px).**
- Content padding goes from 40px to 47 or 59px on every page at 844, 932 and 1200px wide.
- On iglesias the map no longer bleeds past the viewport (left/right offset −7 or −19px → 0).
- Standalone iglesias loses its horizontal overflow (851 → 844px, 951 → 932px wide).
- Inset 20px: pixel-identical.

**New observations (not fixed; outside the approved IDs).**
1. **Fixed (2026-10-12):** footer horizontal overflow, actually 2–89px across 768–1160px on index, red, iglesias and eventos. Root cause: `.site-footer__soon` (main.css:1244) is a single-line flex row (icon + label + "Próximamente" pill) with a minimum width of about 247px, wider than the 126–222px third column; the group's auto grid track grew to that width and spilled past the `minmax(0,1fr)` column. Fix: from 768px the row becomes a two-row grid with the pill on its own row (main.css:1957–1968). Sweep 320→1920px in 8px steps, light and dark, menu open and closed: 0 overflow.
2. `.church-list` `scroll-padding-inline` still ignores safe-area insets. This was noted in C29's evidence but was not part of its approved change.
3. `.availability-panel` (iglesias) and `.scroll-cue`, `.section-intro`, `.reading-copy` (red) are single-page styles that remain in main.css. They are now exceptions to the documented rule; moving them would need separate approval.

**Pending.**
- Standalone JS behaviour: only the CSS media rules were emulated.
- Areas behind the blocked OSM tiles and the Google Maps and Spotify embeds.
- The settings-popover scrollbar track and `-webkit-tap-highlight-color` from C31, which cannot be pixel-checked here.
- Safari/WebKit and real devices.


## EJES/ESCAPE layout fix — 2026-10-14

The resumed checkout already retains the fixes and contains subsequent owner work in Eventos HTML/CSS/JS. Preserved it; no application source was changed during this continuation. The initial task record reports `eventos.css` +21/−1; its original temporary baseline/screenshots are no longer available, so that count cannot be recomputed. The current evidence uses the resumed source plus explicitly labeled **controlled rollback reproductions**, not historical before captures.

| Confirmed cause | Retained fix / current location | Reproduction → current result |
| --- | --- | --- |
| Instagram inline `min-width:326px` and the mobile grid's intrinsic minimum enlarge the track | `.ejes--feed` uses `minmax(0,1fr)`; iframe `min-width:0 !important; max-width:100%`, `css/pages/eventos.css:750–758` | Loaded CSSOM-standalone: horizontal excess at 320–360px, maximum 43px → 0. The iframe-only `!important` is necessary to override the provider's inline minimum. |
| Removing the iframe minimum alone leaves its internal document too narrow | Mobile `.ejes__embed` gains 2rem within panel gutters; width/margins reset at 768px, `:775–779,808–812` | At 320px: internal viewport 213px versus document 245px → both 245px; controls fit. |
| Desktop `margin-top:-6rem` lifts the embed/fallback above its panel | Retained zero top margin, desktop grid placement without negative margin, `:775–779,910–913` | Fallback link is 23px above the panel at 992px; outside-panel content persists through 1920px → none. |
| ESCAPE inherits an oversized mobile heading | Bounded `--ejes-title`, `:612–615` | Blocked 320px: two lines → one. |
| Free decoration previously crossed content boundaries | Current `.ejes__shapes` clips its dedicated region (`:655`); ESCAPE bars are an intentional backdrop | Subsequent graphics composition preserved; 256 forced motion-extreme cases pass. The older graphic-overlap baseline cannot be reconstructed faithfully from this evolved markup. |

- **Final matrix:** Chrome 155.0.8059.80/CDP; 203 widths (320–1920 every 8px, plus 390/991), heights 640/800, light/dark, normal/reduced motion, browser/CSSOM-standalone, real Instagram/blocked fallback: **6,496 cases; zero horizontal overflow, unintended text/control/graphic overlap, clipping or content outside its panel**. Extra motion extremes: 128/provider, all pass. Order/grid-area, nowrap controls and entrance transforms show no additional defect.
- **Real provider:** both posts rendered with images; 16 internal-frame probes at the eight capture widths show document width = viewport width, all visible controls within it. Provider-owned username ellipsis and a persistent 2px bottom document/frame difference remain; screenshots show no essential content cut off. CSSOM standalone exercises stylesheet rules, not installed-PWA JavaScript.
- **Outside scope:** 56 viewport pairs (seven pages × four requested widths × two themes) plus 24 Home-mini/next-page/footer pairs: **80 pixel-identical pairs**. Four Eventos 360px downstream pairs hold panel heights equal in the harness to remove expected vertical reflow and its fractional rasterization/fixed-overlay displacement. All visible computed styles and widths/heights match; two visually hidden spans inherit the expected flow displacement. This is appearance equivalence, not identical absolute downstream document coordinates.
- **Checks:** `python3 tools/check-chrome.py` passes; `node --check js/pages/eventos.js` passes. Integrity: seven CSS files, balanced braces, all 56 referenced custom-property names defined, ten local CSS URLs resolve. No application test runner was found. Source hashes of all 191 baseline files remain unchanged apart from this report. No dependency, vendor, worker, version, content, palette, breakpoint or commit changes.
- **Evidence:** `~/.codex/visualizations/2026/10/14/01a138fb-8dcc-7ff2-8e82-06a4daa3e5c1/ejes-layout/`. `summary.json`, `integrity.json`, individual sweeps, provider probes and harness scripts are retained. `capturas.html` links all **64 PNGs** at 320/360/390/768/991/992/1200/1920: `reconstructed-before-{loaded|blocked}-{width}-{ejes|escape}.png` and `after-{loaded|blocked}-{width}-{ejes|escape}.png`. These panel captures and rollback sweeps use CSSOM standalone, light theme and reduced motion.
- **Harness assumptions:** Spanish, CSS-pixel scale 1, fixed countdown values with native animation clock, service-worker bypass, other remote embeds blocked. Hidden-background-tab measurements and unsettled crop comparisons were discarded; final sweeps use separate Chrome instances and settled widths. Intended ESCAPE backdrop layering and clipping of decorative shapes are excluded from content-overlap failures.
- **Pending:** Safari/WebKit (iPhone), real devices, actual installed-PWA JavaScript, and future Instagram rendering variations. Original historical screenshots remain unavailable; the new before images are controlled reproductions.


## Instagram compact cards — 2026-10-14

The owner selected compact image/link cards instead of in-page Instagram playback. EJES and ESCAPE now use local previews of the same original posts, 4:5 cover crops, 16px corners, account labels and a full-card external link. Removed both embed scripts, the iframe overrides and mobile bleed spacing; no comment UI or Instagram request is required. The EJES desktop illustration keeps an 11rem minimum middle row beside the shorter card. Cover provenance/update instructions live in `assets/events/instagram/README.md`; covers are static snapshots.

Verification: 128 Chrome cases at 320/360/390/768/991/992/1200/1920, heights 640/800, light/dark, normal/reduced motion and browser/CSSOM standalone: zero detected overflow, unintended overlap or clipping. Both images decode, original post links match, keyboard Tab focus has a visible 3px outline and English labels translate. `check-chrome.py`, JS syntax and CSS integrity pass. Twelve final panel screenshots and `verification.json` are under `~/.codex/visualizations/2026/10/14/01a138fb-8dcc-7ff2-8e82-06a4daa3e5c1/instagram-card/`; `preview.html` displays them. An initial stale-cache run was discarded; final runs disable worker registration/cache and assert the new card DOM/styles. Safari and real devices remain pending. No vendor, worker, version, event content or post URL changed.
