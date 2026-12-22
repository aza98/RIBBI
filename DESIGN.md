---
name: RIBBI
description: Red de Iglesias Bíblicas Bautistas Interdependientes. Church network site and installable app.
colors:
  brand: "#00c0f6"
  brand-strong: "#006e96"
  on-brand: "#ffffff"
  secondary: "#1f3a93"
  on-secondary: "#ffffff"
  accent: "#e8a317"
  on-accent: "#1a2238"
  accent-strong: "#8e5f00"
  bg: "#fffdf8"
  surface: "#f7f3ea"
  surface-2: "#efe8da"
  text-primary: "#1a2238"
  text-secondary: "#4e5670"
  border: "#ddd5c6"
  whatsapp: "#25d366"
  logo: "#4e5670"
  logo-on-dark: "#d9dee7"
  # Dark theme (tokens.css)
  dark-bg: "#0f1626"
  dark-surface: "#172036"
  dark-surface-2: "#1f2a44"
  dark-text-primary: "#f3f5fa"
  dark-text-secondary: "#b6bfd3"
  dark-border: "#33405e"
  dark-brand-strong: "#5cd4fa"
  dark-secondary: "#8fb4ff"
  dark-accent: "#f2c14e"
  # Event palettes, fixed in both themes (events.css, tokens.css)
  ejes: "#aec3cd"
  ejes-ink: "#5e1f1c"
  ejes-red: "#7a2a26"
  ejes-cream: "#f4ebdd"
  escape-forest: "#28341a"
  escape-olive: "#5b6435"
  escape-ivory: "#fcf9e0"
  escape-sand: "#d49b54"
  escape-terracotta: "#b66b22"
  cima-navy: "#0a1638"
  cima-card: "#0f2761"
  cima-ink: "#f3f6ff"
  cima-mint: "#2fe0b8"
  cima-pink: "#e3115c"
  cima-muted: "#a9b8dd"
typography:
  heading:
    fontFamily: "League Spartan, system-ui, sans-serif"
    fontWeight: 700
  body:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontWeight: 400
  label:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontWeight: 600
rounded:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "0.875rem"
  lg: "1rem"
  xl: "1.25rem"
  2xl: "1.5rem"
  3xl: "1.75rem"
  4xl: "2rem"
  pill: "999px"
---

# Design — RIBBI

Read this guide for aesthetic, responsive, accessibility or interface-copy work, after
[CONTEXT.md](CONTEXT.md) and [PRODUCT.md](PRODUCT.md). The front matter keeps the
format Impeccable reads (both themes and the event palettes); executable values live in
[tokens.css](assets/css/core/tokens.css). RIBBI shares technology and cyan with IBMty
while keeping its own identity. Formerly named DESIGN_CONTEXT (source baseline 2026-10-09,
paths updated 2026-10-24).

## Identity and palette

Aim for a warm, communal, clear interface. Cyan anchors the sibling identity;
navy distinguishes RIBBI; gold adds restrained emphasis. Use calm warm cream
surfaces, readable headings, and Spanish labels. Reuse existing components.

| Token | Light | Dark |
| --- | --- | --- |
| --color-brand | #00C0F6 | Same |
| --color-on-brand | #FFFFFF | Same |
| --color-logo | #4E5670 | #D9DEE7 |
| --color-whatsapp | #25D366 (floating WhatsApp button only) | Same |
| --color-brand-hover | cyan mixed 78% with black | Same |
| --color-brand-strong | #006E96 | #5CD4FA |
| --color-secondary | #1F3A93 | #8FB4FF |
| --color-on-secondary | #FFFFFF | #0F1626 |
| --color-accent | #E8A317 | #F2C14E |
| --color-on-accent | #1A2238 | #0F1626 |
| --color-accent-strong | #8E5F00 | #F2C14E |
| --color-bg | #FFFDF8 | #0F1626 |
| --color-surface | #F7F3EA | #172036 |
| --color-surface-2 | #EFE8DA | #1F2A44 |
| --color-text-primary | #1A2238 | #F3F5FA |
| --color-text-secondary | #4E5670 | #B6BFD3 |
| --color-border | #DDD5C6 | #33405E |
| --color-focus | var(--color-secondary) (#1F3A93) | var(--color-secondary) (#8FB4FF) |

Implement with var(--token); keep raw hues inside token/theme definitions
([tokens.css](assets/css/core/tokens.css)). Keep RGB companions synchronized. The theme
is `html[data-bs-theme="light|dark"]`, set before first paint by `assets/js/boot/theme.js`
(automatic follows the system); without JavaScript the `prefers-color-scheme` fallback
applies. The gold accent (--color-accent) is never text on light
surfaces: use it only as a fill with --color-on-accent text, and use
--color-accent-strong for accent-colored text, borders, or icons on surfaces.

**ESCAPE palette.** ESCAPE (the events-page panel and its lineup hover) has its own
earthy palette, the same in both themes: --escape-forest #28341A (panel),
--escape-olive #5B6435 (steps, countdown cells), --escape-ivory #FCF9E0 (text, Instagram
card), --escape-sand #D49B54 (the name, its spelled-out letters, hover fill; 5.5:1 on
forest) and --escape-terra #B66B22 (in events.css: every third step; 3.2:1 on
forest and 3.9:1 with ivory on top, so fills, icons and large text only). Sand is the text
accent on forest; terracotta never carries small copy.

**Brand rule — white on cyan.** Any text or icon placed on the brand cyan
(--color-brand) is white (--color-on-brand), in every page, component and theme.
This is a deliberate brand decision: white on #00C0F6 is ~2.13:1 and fails WCAG
contrast; it is accepted knowingly. Do not "fix" it back to dark text. Mitigate
instead: use cyan surfaces for short, bold labels (≥600 weight) and icons, not
reading copy; keep hover/pressed on --color-brand-hover (darker cyan, still
white content) so controls never turn white on a white page.
Every other pairing follows WCAG: 4.5:1 normal text, 3:1 large text and UI.

League Spartan is the heading font; Poppins is the body/control font.
Use existing spacing, component shapes, and motion/easing tokens. Add semantic
tokens only when an existing one cannot express the intended role.

## Mobile first and design widths

Base styles start with a usable single-column 360 × 800 CSS viewport.
Keep the interface usable at 320px. Expand with min-width queries when content
needs space; a reference width does not require a new breakpoint.

| Width in CSS pixels | Design consideration |
| --- | --- |
| 360, 375 | Primary small-screen flow and touch controls |
| 390, 393, 402 | Additional phone-width coverage |
| 768, 820 | Tablet portrait references; expand columns only where useful |
| 1024 | Large tablet / compact desktop composition |
| 1200 | Desktop reference with bounded, centered content |
| 1366, 1440 | Laptop/desktop spacing and readable line lengths |
| 1920 × 1080 | Wide viewport sample, image crops and balanced whitespace |

These widths describe viewports, not guaranteed device models or physical
resolution. 375px does not represent every iPhone; Android has no universal
360px viewport. Browser zoom, scaling, window size, and tablet multitasking
change available space. Check landscape and shorter heights for fixed controls.

Existing navigation switches at 992px, matching Bootstrap lg. Preserve that
contract unless changing it is intentional. 1024px is a review reference, not
Bootstrap's lg threshold. Existing queries take precedence over invented tiers.

Preserve safe-area gutters, top/bottom content clearance, fluid images, wrapping
labels, readable text widths, and at least 44px touch targets. Center bounded
containers without stretching reading text across a wide display. Do not impose
a 1440px content cap without a design decision. PWA mode (`html[data-display=standalone]`) is separate from width and selects the tabbar at every width.

## Screen design map

The four public pages contain Spanish introductions and contextual discovery
links for people/families looking for a church and pastors/leaders learning about
the network. Preserve this content during unrelated aesthetic work. The directory contains 28 church records, CIMA has published details, and
WhatsApp is configured. EJES/ESCAPE have dates but no further details;
keep unavailable content and missing optional contact values honest.

| Screen | Design role | Styles |
| --- | --- | --- |
| index.html (`home`) | Hero (headline, lead, one CTA with the live "n iglesias en la Red" count, beside a 3-column photo wall: each tile links to that church's card in Iglesias, its name, wrapping to two lines rather than being cut, turns cyan on hover/focus; with motion allowed and scroll-driven animation support the wall is clipped and its columns move in opposite directions on scroll through a CSS view timeline, otherwise a static mosaic beside which the copy stays pinned at the top from 768px, so the headline and action never fall below the first screen; keyboard focus brings a clipped tile into view), Fruto poster (cyan panel with the growing “Fruto. Más fruto. Mucho fruto.” and Juan 15, story and CTA on the page background), church map preview framed on the Americas, upcoming EJES/ESCAPE countdowns first (side by side even on mobile, only days and hours below 768px, hours and minutes once under a day; `assets/css/components/countdown.css`), CIMA as a compact recap strip (`assets/css/components/cima-hero.css`) (the map is created when the reader comes near and opens as it enters, its pins pulse once, event cards rise from the sides and the CIMA globe turns with the scroll: all CSS, nothing loops, off with reduced motion); one action per section, no GSAP on this page | assets/css/pages/index.css |
| pages/network.html | Hero with only the biblical-vision title, lead and the animated SVG network (four dashed 3/5/7/10 rings whose tags count up, pointer parallax); it fills the first screen from 992px, and below 992px the order is title → SVG (≤19rem / 36svh) → lead. Its own 3.5.7.10 section follows: title and Hechos 1:8 quote side by side from 768px, then four color-coded circles (Jerusalén, Toda Judea, Samaria, Lo último de la tierra) that grow with their number on one cyan→navy→gold→ink line (subgrid steps, circles sized with container units; per-number explanations are still pending). History with growth tree labelled “1988” and “Hoy · n iglesias” (live count from churches.json), the shared Fruto poster (copy left, cyan poster right), principles whose icon/title/reference group stays sticky beside the copy from 768px, doctrine with the balance under its heading; leader entry at #colaborar (one panel: question and signature, then two flat paths split by a hairline: families → Iglesias, pastors → config-driven WhatsApp link, honest note when no contact) | assets/css/pages/network.css |
| pages/churches.html | Map-first finder with a navy “Cerca de mí” button beside the filters (geolocation on request, with a one-line privacy note: sorts the cards by distance, adds “a n km” chips on the covers, a navy you-are-here dot and frames the nearest church; .htaccess allows geolocation=(self)); every card opens with a 2:1 cover (church photo, or a navy panel with the church icon in faint concentric rings; gold with a globe for missionaries); full-bleed map + card carousel below 992px (swipe/snap kept, scrollbar replaced by prev/next cyan buttons with an "n de total" counter and a thin progress bar); card panel + map filling the viewport above; all church cards share one height (actions pinned to the bottom, contacts behind a hairline; from 992px the vertical list keeps a thin cyan scrollbar thumb on a surface-2 track); muted grayscale tiles so cyan markers stand out; the map opens framed on the Americas, where 23 of the 25 churches with a pin are (Spain and the missionaries are one zoom-out or the Misioneros filter away; the same rule frames Home's preview, `RIBBI.churchMap.frame`); an «Ir a una iglesia» native picker, shaped like the filter pills, sits beside «Cerca de mí» and jumps to any church by place (it shows every card again when the Misioneros filter hides it); each card adds a full-width ghost «WhatsApp» (else «Llamar») under «Cómo llegar», and that icon leaves the contact row | assets/css/pages/churches.css |
| pages/events.html | A jump strip (EJES · ESCAPE · CIMA, each in its palette; one aligned row per event below 720px (name · edition over date · round arrow), three tiles from there) and one full-width card per event in its own palette: EJES 2027 Invictus (dusty blue and maroon; the Instagram reel sits behind a cream «Ver video» cover and loads from Instagram only on click; covers are 16:9 in one column and 4:5 beside the copy from 880px, with «Se carga desde Instagram» under the button; without JavaScript only the caption link shows), ESCAPE Transformación (forest, ivory and sand; an Instagram post behind an ivory «Ver publicación» cover, same behavior) and CIMA 2026 Despliegue (navy, mint and pink; concluded recap with figures, voices and photos). Every card follows the same order: edition logo as the title (name + edition), slogan, full name, summary, date, countdown or figures, «Qué vivirás» / «Así se vivió» always visible, actions (icons on the left; CIMA follows its account first, while EJES and ESCAPE keep a single Instagram button, the media cover, which names the account, with «El Saucillo» under the post). Media alternates sides from 880px | assets/css/pages/events.css |
| pages/privacy.html | Breadcrumb above the title (Inicio › Aviso de privacidad); layered notice: “Lo esencial” (one surface-2 panel with four facts split by hairlines, two columns from 768px) then the full notice as folding panels: each h3 holds a full-width button with a chevron right before the label (points to the text closed, down open); bodies close with hidden="until-found" so find in page still opens them; “Abrir todo”, #id deep links and print open everything; without JavaScript every panel stays open; no GSAP on this page | assets/css/pages/privacy.css |
| app/settings.html | PWA settings tab, three groups: Preferencias (Aspecto as a Claro / Oscuro / Auto segmented control with a swatch each, Idioma as Español / English segments, Avisos de la Red switch only while onesignal.appId is set, Botón de WhatsApp switch only in standalone), Esta app (logo, version, status chips for connection, offline use and mode, Buscar actualizaciones, install button or iPhone steps when applicable, disclosures for install and offline, contact link) and Privacidad y enlaces (Estadísticas de uso switch when analytics is configured, El Saucillo, Aviso de privacidad). Group titles carry the brand diamond and rows a tinted icon tile ([ecosystem design](docs/ecosystem-design.md)). Two columns from 768px (Preferencias left, the app groups right); the floating WhatsApp button is hidden so it never covers a control. The web gear popover carries only Preferencias (plus an “Instalar la app” row while the browser can install) | assets/css/pages/settings.css |
| app/offline.html | Offline page the worker redirects to (`?from=` the requested page): centered screen with an inline SVG of the network motif in which one node lost its link (hollow, blinking twice with motion allowed), “Sin conexión.”, Reintentar (back to that page), a live status line that says it will retry and then “Conexión recuperada. Volviendo…” when the connection returns, and chips to the pages precached at install (Inicio, Conexión, Iglesias, Eventos); no navigation chrome | assets/css/pages/offline.css |
| app/splash.html | PWA launch splash (manifest start_url): cyan screen with a CSS-only intro of about 1.2 s on the first launch only (later launches open Home at once, `ribbi:splash`) (the logo drops and bounces, the letter-spaced RIBBI wordmark rises at the bottom, the page zooms out) while Home is prerendered (speculation rules, `inline-speculation-rules` in the CSP) or prefetched; then location.replace to index.html; no progress bar (nothing real to measure) and no GSAP; tap/key skips; reduced motion shows it still for 0.5 s; no-JS keeps an "Ir al inicio" link | assets/css/pages/splash.css |

Shared chrome styles live in `assets/css/components/` and its behavior in
`assets/js/components/`. Navigation markup is repeated across HTML; `tools/verify.mjs`
checks the copies. `assets/js/components/footer.js` generates
the footer (a full-width --color-surface-2 panel with rounded top corners: logo brand
with the network's full name under it (and contact.address once set), then three titled link groups (Explora RIBBI, Enlaces, Redes; on phones Explora and Enlaces side by side and Redes full width below) (icons in tinted circles that fill cyan on hover; hairline-separated on mobile) — Explora RIBBI, Enlaces (Aviso de privacidad, El Saucillo) and Redes (YouTube, two Facebook
pages, WhatsApp number, and the contact.email link once set) — and a short credit line, “© year RIBBI” and “Hecho con ♥ para Dios”, split left and right from 768px; identity + three columns from 768px; with forced colors the current page in the navbar and tab bar gets an outline)
and `assets/js/components/whatsapp-button.js` the contact button; empty configuration hides rows. The footer is hidden in the installed app at every width.
Keep optional destinations empty until supplied. The icon-192.png, icon-512.png and icon-maskable-512.png files in
assets/icons/app/ serve as manifest icons; this does not establish final brand approval. The master drawing is
source-assets/site-images/icons/app/RIBBI-geometry.svg (shared shape, cyan). **The mark in RIBBI** is slate (#4E5670) on
light surfaces and light gray (#D9DEE7) on dark ones, with the cross and waves as transparent holes; IBMty keeps it cyan.
Pages draw logo.svg with `<use href=…logo.svg#mark>` (class `brand-mark`) so it follows the theme; the splash tile is
white in both themes and uses the slate. App icons are opaque white with the slate mark, as iOS draws light icons
(RIBBI-ios-dark.svg keeps a dark version, gradient #313131 → #141414, for reference; a web app ships one set).
Browser-tab sizes keep the four pieces of logo.svg but are redrawn on the pixel grid (masters
RIBBI-small-32.svg and RIBBI-small-16.py): favicon.svg uses the 32 px drawing and follows the browser's color
scheme; favicon.ico is one middle gray (#6B7280) with the 16 and 32 px drawings and the exact mark at 48.

Home's hero keeps one idea: the headline and a single action, with the church count beside it and
the photo wall as the visual. The wall's photos come from `assets/images/instagram/` (post links are
recorded in that folder's README); the first two tiles of each column load eagerly, the rest lazily.
Below, the Fruto poster (`.fruit-band` in `assets/css/components/fruit-scale.css`, shared with Red: a cyan figure
with white short bold type, no reading copy on cyan, beside copy on the page background) routes to Red. The church map preview (#descubre) follows, framed on
Mexico to the Caribbean (churches outside that frame stay on the full map); its markers deep-link into
Iglesias; on touch devices it disables dragging so the page scrolls, and a count pill sits at the top-left.
Events lead with the dated EJES and ESCAPE cards, then CIMA as a recap strip. Each
section keeps a single action; sections alternate composition (copy left, figure left, copy left).
Shared map, marker and cluster styles live in `assets/css/components/church-map.css`; zoom is a floating translucent vertical pill (44px buttons, Spanish labels) at the bottom-right, with visible OpenStreetMap attribution at the bottom-left. The preview count pill sits at the top-left. Interior pages have no breadcrumb (.page-trail removed in web and PWA) except Privacidad, the one page the navbar does not mark: it carries a small “Inicio › Aviso de privacidad” trail (.crumbs in privacy.css: nav + ol, the current page a link with aria-current, a drawn chevron between items, 44px targets) and use readable
introductions, practical guidance and onward links (.next-pages: two large surface tiles with a cyan arrow bubble, stacked on mobile, side by side from 768px). Content styles used by two or more
pages live in `assets/css/components/` (content, buttons, next-pages): fluid League Spartan headings, bounded Poppins reading copy,
cyan pill actions and underlined contextual links.
Content grids expand at 768px; the navigation switch remains at 992px.

## Components, accessibility and motion

- Preserve body[data-page], data-nav-id, active-state logic and aria-current.
- Both navigation designs are floating translucent pills (blur, soft shadow,
  hairline border). Below 992px: top pill with the settings gear (left), centered
  brand and hamburger (right); the hamburger expands the links and the CTA
  (`assets/js/components/navigation.js`). In the browser this is the only navigation and the tabbar
  is hidden. Only in the installed PWA (`html[data-display=standalone]`), at every width, the
  enhanced top pill and the footer are hidden (--navbar-clearance becomes the top safe-area
  inset plus 1rem) and the bottom tabbar pill is shown, whose active item shows a cyan circle
  behind its icon (white icon) with a cyan-strong label; --tabbar-clearance is
  0px unless it shows. At 992px+: full top pill with the links centered, the CTA (an outline there, so each page's own primary action leads) and the
  gear last; active link uses a tinted pill. The gear opens the settings popover (under the
  gear: left edge below 992px, right edge from there) when supported. Without successful
  initialization, the header stays expanded in document flow and its settings link opens
  app/settings.html. Same gear position as IBMty ([ecosystem design](docs/ecosystem-design.md)).
- Keep --navbar-clearance and --tabbar-clearance aligned with fixed chrome.
- Web and PWA: .main-content is a flex column with a 3.5rem gap (5rem from 768px) between
  top-level sections; their block padding/margins reset (boxed bands keep inner
  padding; hairline-topped sections pad their top by the same amount as the gap, so the line sits centered between topics).
- Preserve skip links, labeled landmarks, visible focus and keyboard operation.
- Check hover, pressed, disabled, loading and error states when introduced.
- Analytics consent (.consent): non-blocking floating card above the tabbar/bottom edge, one sentence plus two equal pill buttons (Rechazar ghost, Aceptar cyan); stacked on mobile, one row from 768px; shown only when analytics.measurementId is set and no choice is stored; the Estadísticas de uso switch (gear popover and Ajustes page) changes it at any time and also closes an open card.
- Push opt-in (installed PWA only, needs onesignal.appId): the same card as the consent one (`.consent--inline`: no float, no shadow, hairline border) placed in the page flow on Inicio and Eventos, after the content and before `.next-pages`, never over the content. Buttons “Ahora no” ghost / “Activar” cyan. “Ahora no” is remembered for 30 days and turns the card into one line saying where to do it later (Ajustes); success shows a one-line confirmation in place. No bell; the Settings switch Avisos de la Red is the way back to push ([ecosystem design](docs/ecosystem-design.md) D11).
- Install offer (web, while the browser can install or on iPhone/iPad) on Inicio, Conexión, Iglesias and Eventos: a floating card (`.install-card`) like the consent one, which it waits for, with art, title, a close button (also Escape) and one action: “Instalar”, or the Add to Home Screen steps and “Entendido” on iPhone and iPad. Closing it folds it for 30 days into the floating “Instalar app” button at the bottom left (`.install-fab`), which installs or reopens the steps; installing shows a one-line confirmation. The gear popover adds an “Instalar la app” row while installing is possible ([ecosystem design](docs/ecosystem-design.md) D13).
- Floating .whatsapp-button (bottom-right): fades out (.is-tucked, hidden from focus) while its own strip of the viewport overlaps the footer, .next-pages, a .church-map, the church arrows (.church-nav) or an install/push offer card, so it never covers zoom controls, onward or church arrows or the footer's WhatsApp row (`assets/js/components/whatsapp-button.js`).
- Icons supplement readable labels; icon-only controls need accessible names.
- Button and onward-link labels stay short (1–3 words, verb first, ≤ ~16 characters,
  e.g. “Ver iglesias”, “Abrir mapa”); every pill control uses `assets/css/components/buttons.css`:
  .action-link (filled primary, one per group) and .action-link--ghost (outline secondary,
  inherits the surrounding ink; Events cards recolor the primary per palette). Trailing
  arrow = goes to another page/section; leading icon = names the destination or action
  (Instagram, envelope, location). Underlined .text-link is for onward links in prose
  or page ends, never as a pill. Cyan .action-link pills never wrap (nowrap,
  flex: none) so they keep their shape at 320px. Context belongs in the heading, not the button.
- Preserve early theme application (`assets/js/boot/theme.js`, storage key `ribbi:theme`).
- Use shared semantic tokens and light BEM naming. Shared styles go in
  `assets/css/core/` or `assets/css/components/` (one file per component, linked by
  every page in the same cascade order as `index.html`); single-page styles go in `assets/css/pages/`.
- Respect reduced motion; essential content must always remain visible.
- GSAP 3.15 (vendor/gsap, + ScrollTrigger) is loaded on pages/network.html (SVG
  diagrams: network hero, 3.5.7.10 circles and line, growth tree, principle icons, balance, signature), always inside
  gsap.matchMedia reduced-motion guards. Lines are drawn with stroke-dashoffset. GSAP leaves inline
  transforms on the SVG nodes, so a CSS hover scale there never shows.
  Pointer parallax runs only while the hero is visible.
- Nothing moves on its own for more than 5 seconds (WCAG 2.2.2: longer motion needs a pause control): no
  endless loops; entrances, single pulses and motion tied to the scroll or the pointer are fine.
  Leaflet positions marker roots and CSS animates their inner visuals.
  Use CSS tokens for micro-interactions and explicit timing for authored GSAP sequences.
  Do not add animation libraries incidentally.

## Working flow and review

Python pseudocode:

    def change_design(task):
        identify_scope_and_affected_screens(task)
        read_shared_tokens_and_existing_markup()
        implement_small_screen_layout_first()
        expand_when_content_requires_more_space()
        review_themes_navigation_and_interaction_states()
        report_evidence_and_pending_checks()

Consider the full width matrix for aesthetic tasks. Exercise relevant widths
with available browser tools, including 360/375, 768/820, 1024, 1200 and a wide
viewport; inspect additional widths for wrapping/navigation changes.
Check just below and at modified thresholds, especially 991/992 when navigation
is affected. Check both themes, focus, long Spanish labels, touch, zoom and
reduced motion. Record sizes and modes not exercised instead of claiming coverage.
A source-only review cannot establish rendered appearance or device compatibility.

## Maintenance

Keep this guide below 500 lines; the review matrix is in
[docs/design-review.md](docs/design-review.md). Refresh palette and screen roles when source
contracts change. Keep proposals, screenshots and session logs in task records.
Consult current Bootstrap, WebKit and accessibility guidance for platform changes.
