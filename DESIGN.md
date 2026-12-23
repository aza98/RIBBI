---
name: RIBBI
description: Red de Iglesias Bíblicas Bautistas Interdependientes. Church network site and installable app.
colors:
  brand: "#00c0f6"
  brand-strong: "#006e96"
  on-brand: "#ffffff"
  secondary: "#0f4c8a"
  on-secondary: "#ffffff"
  accent: "#e8a317"
  on-accent: "#12233a"
  accent-strong: "#8e5f00"
  bg: "#ffffff"
  surface: "#f3f9fc"
  surface-2: "#e5f1f7"
  text-primary: "#12233a"
  text-secondary: "#485b70"
  border: "#c8dce6"
  whatsapp: "#25d366"
  logo: "#4e5670"
  logo-on-dark: "#d9dee7"
  # Dark theme (tokens.css)
  dark-bg: "#0c1823"
  dark-surface: "#122331"
  dark-surface-2: "#1a3142"
  dark-text-primary: "#f2f8fb"
  dark-text-secondary: "#afc3d0"
  dark-border: "#2d485b"
  dark-brand-strong: "#5cd4fa"
  dark-secondary: "#9cc7fa"
  dark-accent: "#f2c14e"
  # Event palettes, fixed in both themes (events.css, tokens.css)
  ejes: "#c0d3d9"
  ejes-ink: "#521c1b"
  ejes-red: "#812822"
  ejes-cream: "#fff6e6"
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

Aim for a warm, communal, clear interface. **Cyan and white lead.** The page
is pure white; cards, panels and the footer are the same white tinted with cyan. Deep blue
is for fills in drawings, map pins and focus; gold marks missions and small details. Use readable headings, and Spanish labels. Reuse existing components.

| Token | Light | Dark |
| --- | --- | --- |
| --color-brand | #00C0F6 | Same |
| --color-on-brand | #FFFFFF | Same |
| --color-logo | #4E5670 | #D9DEE7 |
| --color-whatsapp | #25D366 (floating WhatsApp button only) | Same |
| --color-brand-hover | cyan mixed 78% with black | Same |
| --color-brand-strong | #006E96 | #5CD4FA |
| --color-secondary | #0F4C8A | #9CC7FA |
| --color-on-secondary | #FFFFFF | #0C1823 |
| --color-accent | #E8A317 | #F2C14E |
| --color-on-accent | #12233A | #0C1823 |
| --color-accent-strong | #8E5F00 | #F2C14E |
| --color-bg | #FFFFFF | #0C1823 |
| --color-surface | #F3F9FC | #122331 |
| --color-surface-2 | #E5F1F7 | #1A3142 |
| --color-text-primary | #12233A | #F2F8FB |
| --color-text-secondary | #485B70 | #AFC3D0 |
| --color-border | #C8DCE6 | #2D485B |
| --color-focus | var(--color-secondary) (#0F4C8A) | var(--color-secondary) (#9CC7FA) |

Implement with var(--token); keep raw hues inside token/theme definitions
([tokens.css](assets/css/core/tokens.css)). Keep RGB companions synchronized. The theme
is `html[data-bs-theme="light|dark"]`, set before first paint by `assets/js/boot/theme.js`
(automatic follows the system); without JavaScript the `prefers-color-scheme` fallback
applies. The gold accent (--color-accent) is never text on light
surfaces: use it only as a fill with --color-on-accent text, and use
--color-accent-strong for accent-colored text, borders, or icons on surfaces.

**One role, one color.** Primary buttons are cyan with white; secondary buttons are an
outline in --color-brand-strong with a 14% cyan hover. Links, the highlighted words of a heading and
icons on surfaces use --color-brand-strong, never deep blue or gold. Every card is
--color-surface with a 1px --color-border. Inside an event card the event palette replaces these.
Colors that do not follow the theme (pins, labels on a photo, event artwork) are tokens too:
--color-ink, --color-pin, --color-pin-mission, --ejes-\*, --escape-\*, --cima-\*.

**Event artwork.** EJES pairs a mountain zip line with maroon and sky blue.
ESCAPE shows four friends talking by a campfire in forest green, ivory and warm sand (#EFB670).
Home and Events share the same local artwork. Three SVG sparks rise once over the ESCAPE illustration.
CIMA uses photos from the gathering with navy, mint and pink.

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

The wide navigation requires both 992px (Bootstrap lg) and 62em so a larger
browser font keeps the compact menu until the links and both actions fit.
1024px is a review reference. Existing queries take precedence over invented tiers.

Preserve safe-area gutters, top/bottom content clearance, fluid images, wrapping
labels, readable text widths, and at least 44px touch targets. Center bounded
containers without stretching reading text across a wide display. Do not impose
a 1440px content cap without a design decision. PWA mode (`html[data-display=standalone]`) is separate from width and selects the tabbar at every width.

## Screen design map

The four public pages speak to people/families looking for a church and pastors/leaders learning about
the network, with short Spanish texts ([visual first](#visual-first)). Preserve this content during unrelated aesthetic work. The directory contains 28 church records, CIMA has published details, and
WhatsApp is configured. EJES and ESCAPE have dates, activities and links to El Saucillo. Please
keep unavailable content and missing optional contact values honest.

| Screen | Design role | Styles |
| --- | --- | --- |
| index.html (`home`) | Hero (headline, lead, one CTA with the live "n iglesias en la Red" count, beside a 3-column photo wall: each tile links to that church's card in Iglesias, its name, wrapping to two lines rather than being cut, turns cyan on hover/focus; with motion allowed and scroll-driven animation support the wall is clipped and its columns move in opposite directions on scroll through a CSS view timeline, otherwise a static mosaic beside which the copy stays pinned at the top from 768px, so the headline and action never fall below the first screen; keyboard focus brings a clipped tile into view), Fruto poster (cyan panel with the growing “Fruto. Más fruto. Mucho fruto.” and Juan 15, story and CTA on the page background), church map preview framed on the Americas, upcoming EJES/ESCAPE countdowns first (side by side even on mobile, only days and hours below 768px, hours and minutes in the last day, minutes and seconds in the last hour; `assets/css/components/countdown.css`), CIMA as a compact recap strip (`assets/css/components/cima-hero.css`); the map section lists what each card has as three icon facts (Horarios, Pastores, Cómo llegar) (the map is created when the reader comes near and opens as it enters, its pins pulse once, event cards rise from the sides and the CIMA globe turns with the scroll: all CSS, nothing loops, off with reduced motion); GSAP adds one-time motion to the illustrated headings, camp scenes and clocks when motion is enabled | assets/css/pages/index.css |
| pages/network.html | The mission headline and lead share a row from 900px. A single illustrated panorama connects Jerusalem to the coast. The four numbers and places appear together along its base. Below, the vision heading and the Acts 1:8 quotation share a row from 768px. A gold family starts the growth tree. Its branches reach three generations of blue people as the page scrolls. The illustrated heading, “1988 · 1 familia” and “Hoy · n iglesias · n misioneros” (live counts) and «Leer la historia» stay together below the tree, to its right from 768px. The shared Fruto poster (copy left, cyan poster right), three principles (a sprout in a heart, two linked churches and a globe with a paper plane, each with title, reference, one line, «Leer más»; three across from 768px), doctrine as an open Bible heading and illustrated scales on a book, with musical notes and a shirt in the pans, one line and «Leer más» (`.more`, native details with the owner's full text); leader entry at #colaborar (one panel: question and signature, then two flat paths split by a hairline: families → Iglesias, pastors → config-driven WhatsApp link, honest note when no contact) | assets/css/pages/network.css |
| pages/churches.html | Map-first finder with optional distance sorting, a native church picker and filters. Below 992px a swipeable list follows the map and navigation arrows. Wider screens have a scrollable column beside the map. All visible cards match the tallest in both layouts. Church covers use 16:9 photos or local scenes. Missionary profiles show full photographs at their natural aspect ratio or 11:10 illustrations. Only a named pastor gets a separate portrait row. Vary the subject even within a city. The optional illustration evokes the area without depicting a specific meeting place. The map shortcut sits beside the name. Pastor, schedule, address and primary actions stay visible, including pending information. Secondary contacts open inside the card without resizing it. Navy church pins and gold mission pins cluster separately. «Vista inicial» restores the current filter’s framing. The default view frames the Americas, while Misioneros includes all continents. | assets/css/pages/churches.css |
| pages/events.html | Illustrated links lead to EJES, ESCAPE and CIMA. The camp posters pair each edition’s logo and audience with its date, venue, clock and activities. Media alternates sides from 880px. Instagram loads on request, with a direct link when scripts are off. The CIMA recap includes figures, speakers and linked photographs that open in a native dialog with arrow keys and on-screen controls. | assets/css/pages/events.css |
| pages/privacy.html | Breadcrumb above the title (Inicio › Aviso de privacidad); topic shortcuts to data, cookies, ARCO rights and the full notice, then “Lo esencial” (four illustrated facts, two columns from 768px) then the full notice as folding panels (the first one, «Quién es el responsable», opens with the notice's two introductory paragraphs): each h3 holds a full-width button with a leading icon and a trailing chevron. Open headings remain visible during long answers on taller screens; bodies close with hidden="until-found" so find in page still opens them; “Abrir todo”, #id deep links and print open everything; without JavaScript every panel stays open; GSAP only on the illustrated heading | assets/css/pages/privacy.css |
| app/settings.html | Illustrated sliders introduce the full settings page. Aspecto previews Claro, Oscuro and Sistema. Idioma, Avisos de la Red (when configured) and Botón de WhatsApp (installed app only) follow. Privacidad groups analytics consent with the privacy notice. Esta app shows version, mode, connection, offline availability, updates and help. Enlaces leads to contact options and El Saucillo. From 48em preferences and privacy sit beside app status and links. The floating chat button stays hidden. The browser popover retains the compact controls and offers installation when available. | assets/css/pages/settings.css |
| app/offline.html | Offline page the worker redirects to (`?from=` the requested page): centered screen with an inline SVG of the network motif in which one node lost its link (hollow, blinking twice with motion allowed), “Sin conexión.”, Reintentar (back to that page), a live status line that says it will retry and then “Conexión recuperada. Volviendo…” when the connection returns, and chips to the pages precached at install (Inicio, Conexión, Iglesias, Eventos); no navigation chrome | assets/css/pages/offline.css |
| 404.html | Not found: the offline page's layout with a missing document under a magnifying glass, “No encontramos esta página.” and chips to the four pages; both languages, any depth | assets/css/pages/offline.css |
| app/splash.html | The centered mark and name share the theme of Inicio. One cyan stroke travels through the wave in the mark and briefly holds. It takes 1.8 s on first launch and 1.4 s on return (`ribbi:splash`). The name stays still. The page prefetches or prerenders Inicio and opens it with location.replace. Tap or press a key to skip. Reduced motion holds the static mark for 800 or 500 ms respectively. The brand itself links to Inicio even without scripts. | assets/css/pages/splash.css |

Shared chrome styles live in `assets/css/components/` and its behavior in
`assets/js/components/`. Navigation markup is repeated across HTML; `tools/verify.mjs`
checks the copies. `assets/js/components/footer.js` renders the web footer on a rounded
`--color-surface` panel. The navbar lockup, network name and optional address sit with
the WhatsApp number and optional email. Explora RIBBI, Enlaces and Síguenos share
the navbar’s 44px targets and current-page treatment. Only the icons move on press
and reduced motion keeps them still. On phones the four main links form two rows
above the other groups. The three groups sit side by side from 40em and share a
row with the identity from 62em. The credit line clears the floating cookie and
installation notices. `assets/js/components/whatsapp-button.js` renders the floating
contact button. Empty configuration hides optional links. The footer stays hidden
in the installed app at every width.
Keep optional destinations empty until supplied. The icon-192.png, icon-512.png and icon-maskable-512.png files in
assets/icons/app/ serve as manifest icons; this does not establish final brand approval. The master drawing is
source-assets/site-images/icons/app/RIBBI-geometry.svg (shared shape, cyan). **The mark in RIBBI** is slate (#4E5670) on
light surfaces and light gray (#D9DEE7) on dark ones, with the cross and waves as transparent holes; IBMty keeps it cyan.
Pages draw logo.svg with `<use href=…logo.svg#mark>` (class `brand-mark`) so it follows the theme.
The splash uses the same mark without a tile. Its single CSS stroke follows the centerline of the lower cutout.
The manifest uses the dark canvas (`#0C1823`) to avoid a white flash at night. The system can show
that color briefly on a light launch. Splash and Inicio declare both color schemes up front,
then apply the saved preference before loading the shared styles. The brand chrome stays cyan.
App icons are opaque white with the slate mark, as iOS draws light icons
(RIBBI-ios-dark.svg keeps a dark version, gradient #313131 → #141414, for reference; a web app ships one set).
Browser-tab sizes keep the four pieces of logo.svg but are redrawn on the pixel grid (masters
RIBBI-small-32.svg and RIBBI-small-16.py): favicon.svg uses the 32 px drawing and follows the browser's color
scheme; favicon.ico is one middle gray (#6B7280) with the 16 and 32 px drawings and the exact mark at 48.

Home's hero keeps one idea: the headline and a single action, with the church count beside it and
the photo wall as the visual. The wall's photos come from `assets/images/instagram/` (post links are
recorded in that folder's README); the first two tiles of each column load eagerly, the rest lazily.
Below, the Fruto poster (`.fruit-band` in `assets/css/components/fruit-scale.css`, shared with Red: a cyan figure
with bold white type and a person, pair and group beside the three lines, beside copy on the page background) routes to Red. The church map preview (#descubre) follows, framed on
Mexico to the Caribbean (churches outside that frame stay on the full map); its markers deep-link into
Iglesias; on touch devices it disables dragging so the page scrolls, and a count pill sits at the top-left.
Events lead with the dated EJES and ESCAPE cards, then CIMA as a recap strip. Each
section keeps a single action; sections alternate composition (copy left, figure left, copy left).
The map clamps both dragging and zoom to the tile world. Its minimum zoom follows the longer edge of the viewport. Shared map, marker and cluster styles live in `assets/css/components/church-map.css`; zoom controls have 44px targets and move to the top left in the mobile missionary view to keep Australia visible. OpenStreetMap attribution stays at the bottom left. The preview count pill sits at the top-left. Interior pages have no breadcrumb (.page-trail removed in web and PWA) except Privacidad, the one page the navbar does not mark: it carries a small “Inicio › Aviso de privacidad” trail (.crumbs in privacy.css: nav + ol, the current page a link with aria-current, a drawn chevron between items, 44px targets) and use readable
introductions, practical guidance and onward links (.next-pages: two large surface tiles with a cyan arrow bubble, stacked on mobile, side by side from 768px). Content styles used by two or more
pages live in `assets/css/components/` (content, buttons, next-pages): fluid League Spartan headings, bounded Poppins reading copy,
cyan pill actions and underlined contextual links.
Illustrated headings (.visual-title) pair a small scene with the whole phrase. Section illustrations
in ui.svg and the inline animated principle drawings use a 96 × 80 canvas, theme ink, cyan and gold. Keep the smaller 24 × 24 symbols for controls.
Content grids expand at 768px. Navigation expands at 992px with the default 16px font.

## Icons

Icon first: every action, fact and state leads with its icon, and the label follows.

- One set, `assets/icons/ui.svg`, used as `<svg class=icon aria-hidden=true><use href=…/ui.svg#name></use></svg>`
  (`RIBBI.icon(name)` in scripts). 24-unit grid, 1.75 round line in `currentColor`, no fills except **one solid
  dot**, the node of the network, colored by `--icon-node`. New icons follow this; no second style, no icon font.
- One meaning, one icon, everywhere: network = Conexión, church = Iglesias, calendar = Eventos and dates, mission =
  misioneros, web = website, tree = El Saucillo, pin = address, clock = schedule, offline = no connection.
- Text beside an icon stays, except on the gear, menu, close and WhatsApp buttons, which have accessible names.
- Do not write two hyphens in a row inside a comment of the file: it stops being valid XML and every icon disappears.

## Visual first

- A section opens with its drawing, photo, map or figures. The title and **one short line** (about 12 words) follow.
- Text never repeats what the picture, the date, the counter or the chip beside it already says.
- Facts are icon + one to three words, not sentences.
- Longer copy by the owner is not cut: it folds behind «Leer más» (`details.more` on Conexión), word for word. Its
  summary takes its name from the section title through `aria-labelledby`.
- Not subject to this: Scripture, the legal notice (it folds, unedited) and church data.

## Components, accessibility and motion

- Preserve body[data-page], data-nav-id, active-state logic and aria-current.
- Both navigation designs are floating translucent pills (blur, soft shadow,
  hairline border). The compact top pill has the settings gear on the left, centered
  brand and hamburger on the right. The menu scrolls within the safe area and uses two
  columns on short, wide screens. Floating notices step aside until it closes.
  In the browser this is the only navigation and the tabbar
  is hidden. Only in the installed PWA (`html[data-display=standalone]`), at every width, the
  enhanced top pill and the footer are hidden (--navbar-clearance becomes the top safe-area
  inset plus 1rem) and the bottom tabbar pill is shown, whose active item shows a cyan circle
  behind its white icon with a cyan-strong label. The single row is 64px high at default
  text size, with 54px targets, a 32px active circle and a 2px gap between each icon
  and label. Tabs share spare width and wrap
  as whole items when text is enlarged. Reserve the measured bar height and its actual
  bottom offset. A 34px bottom inset places the pill 21px from the edge. Smaller insets
  up to 21px keep their full clearance, with a 4px minimum. In the wide header, center the links between the brand and the
  outlined CTA with the gear last. The active link uses a tinted pill. Align the
  settings popover to the same edge as its gear. Without successful
  initialization, the header stays expanded in document flow and its settings link opens
  app/settings.html. Same gear position as IBMty ([ecosystem design](docs/ecosystem-design.md)).
- Keep --navbar-clearance and --tabbar-clearance aligned with fixed chrome.
- Web and PWA: .main-content is a flex column with a 3.5rem gap (5rem from 768px) between
  top-level sections; their block padding/margins reset (boxed bands keep inner
  padding; hairline-topped sections pad their top by the same amount as the gap, so the line sits centered between topics).
- Preserve skip links, labeled landmarks, visible focus and keyboard operation.
- Check hover, pressed, disabled, loading and error states when introduced.
- The three notices share an illustrated heading, a short explanation and 44px or taller actions.
  Floating cards reserve room for a title and two lines, and can grow with larger type.
  The next eligible offer peeks out below cookies with just its icon and title. Its controls stay
  hidden until either cookie decision. It expands from the bottom over 260 ms, instantly with
  reduced motion. The browser and installed app reserve the measured height of the stack so the
  last link remains reachable. Increased contrast uses deeper cyan behind white action labels.
- Analytics consent appears when analytics.measurementId is set and the visitor has yet to choose.
  «Rechazar» and «Aceptar» carry equal weight. Privacidad shows the choice below the shortcuts.
  Installed Ajustes shows it in place of the analytics switch. Elsewhere the notice floats above the
  bottom safe area or tab bar. Either decision clears the way for the next eligible offer.
- Notification opt-in floats above the installed tab bar on Inicio and Eventos.
  «Activar» alone requests permission. The offer requires
  configured and supported notifications. «Ahora no» postpones the offer
  for 30 days. The switch in Ajustes stays available. Activation shows confirmation, a retry message
  or device instructions when permission is blocked.
- The web installation offer floats on Inicio, Conexión, Iglesias and Eventos while installation
  is available. Once expanded, a close button or Escape folds it into the «Instalar app» shortcut for 30 days.
  The shortcut launches the browser prompt or reopens the iPhone and iPad instructions.
  The gear menu also offers installation ([ecosystem design](docs/ecosystem-design.md) D13).
- Floating .whatsapp-button (bottom-right): fades out (.is-tucked, hidden from focus) while its own strip of the viewport overlaps the footer, .next-pages, a .church-map, the church arrows (.church-nav), a link or button of the content, or an install/push offer card. Observe controls, never a whole tall section: that hid it for good on phones in Iglesias, Eventos and Privacidad, and the installed app has no footer (`assets/js/components/whatsapp-button.js`).
- Icon-only controls need accessible names; every other icon sits beside a readable label.
- Button and onward-link labels stay short (1–3 words, verb first, ≤ ~16 characters,
  e.g. “Ver iglesias”, “Abrir mapa”); every pill control uses `assets/css/components/buttons.css`:
  .action-link (filled primary, one per group) and .action-link--ghost (outline secondary,
  inherits the surrounding ink; Events cards recolor the primary per palette). The leading
  icon names the destination or action; a trailing arrow appears only on the onward tiles (.next-pages). Underlined .text-link is for onward links in prose
  or page ends, never as a pill. Cyan .action-link pills never wrap (nowrap,
  flex: none) so they keep their shape at 320px. Context belongs in the heading, not the button.
- Preserve early theme application (`assets/js/boot/theme.js`, storage key `ribbi:theme`).
- Use shared semantic tokens and light BEM naming. Shared styles go in
  `assets/css/core/` or `assets/css/components/` (one file per component, linked by
  every page in the same cascade order as `index.html`); single-page styles go in `assets/css/pages/`.
- Respect reduced motion; essential content must always remain visible.
- In the installed tab bar only the pressed SVG moves. The house lifts and lands,
  the network nodes link up, the church rises from its base, the calendar flips
  from its binding and the gear turns one step. Keep the cyan circle and the
  text still. With reduced motion, keep only the press ring and selection colors.
- Illustrated headings on Inicio, Conexión, Iglesias, Eventos, Privacidad and Ajustes use local GSAP 3.15
  and ScrollTrigger (components/visual-title.js). The SVG layers share the 96 × 80 canvas. Keep their
  order in sync with each gesture. Play once on entry, including headings visible at page load.
  Move only the artwork, leave text still and keep the complete illustration without motion or scripts.
- Conexión also uses GSAP and ScrollTrigger for the panorama, growth tree, principle icons,
  balance and signature inside gsap.matchMedia reduced-motion guards. The paper plane traces
  a masked path once on entry while the sun rises. The clouds and boat move with scrolling.
  All four labels and the complete landscape remain visible without motion or scripts.
  The scales settle once on entry. Each pan stays level as the beam tilts above the fixed book.
  GSAP leaves inline transforms on the SVG nodes, so a CSS hover scale there never shows.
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
