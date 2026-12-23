# Visual review

Criteria and sizes for any interface change. The design intent is in
[DESIGN.md](../DESIGN.md); executable values in [tokens.css](../assets/css/core/tokens.css).

## Before changing a screen

Read [product](../PRODUCT.md), [design](../DESIGN.md), the affected HTML, its styles and the
modules that drive its states. Do not create another color or spacing system. Keep Spanish
text and confirmed data, and add the English entry for new text.

## Criteria

- Design the single-column flow first (360 × 800), usable down to 320 px; expand with
  `min-width` queries when content needs room. Navigation switches at 992 px (Bootstrap `lg`).
- Reuse tokens for spacing, type, radius, focus and states. Safe areas and fixed navigation
  must not hide content or actions; keep `--navbar-clearance` and `--tabbar-clearance`.
- The installed app is a display mode, not a width: the tab bar depends on it.
- Keep keyboard use, visible focus, labels, error messages and ARIA states; touch targets of
  at least 44 px. Icons lead labels; icon-only controls need accessible names.
- Visual first: the drawing, photo or figure tells the idea, one short line names it, the rest folds
  ([rules](../DESIGN.md#visual-first)). Read the screen without its text: it should still make sense.
- Respect reduced motion; content must stay visible without GSAP.
- Check the English version too: longer labels must wrap without breaking controls.

## Brand exception

White on brand cyan (`#FFFFFF` on `#00C0F6`, about **2.13:1**) is a deliberate RIBBI brand
decision for short bold labels and icons. It does not meet text contrast; do not extend it
to other pairs or describe it as accessible. Every other pair follows WCAG (4.5:1 text,
3:1 large text and UI).

## Review matrix (CSS pixels)

| Case | Widths |
| --- | --- |
| Small phones | 320, 360, 375, 390 |
| Tablet | 768, 820 |
| Large tablet / compact desktop | 1024 |
| Desktop | 1200, 1366, 1440 |
| Wide sample | 1920 × 1080 |

Check just below and at every modified breakpoint (991/992 for navigation), both themes,
both languages, browser and installed mode, focus, long labels, zoom and reduced motion.
Record what was exercised; reading CSS is not a rendering test. The 2026-10-09 HTML, CSS and
JS audits are kept in [legacy/audits](legacy/audits/) (their paths predate the pairing).

## Visual-first review · December 2026

The test was whether a first-time visitor could identify the next action or the point of a section before reading the paragraph. These are design observations, pending validation with visitors.

| Surface | Observation and decision |
| --- | --- |
| Home | The old headline delayed the church search intent. The first question now leads into the finder. Map and calendar symbols distinguish planning a visit from meeting dates. |
| Home and Conexión | Text size alone carried the progression in John 15. One person, a pair and a group now reinforce it. The white-on-cyan brand rule applies. The rows grow in sequence on scroll and appear at full size with reduced motion. |
| Conexión | The opening now names the shared mission. The tree marks the origin story and the joining symbol introduces the two ways to participate. The signature now fits narrow panels. |
| Iglesias | The folded map illustration connects the title to the finder. The zoom floor now keeps the tile world filling the viewport. Retain the existing labeled filters and location privacy note. Three records lack coordinates, so pins alone cannot represent the directory. |
| Eventos | Edition names gave newcomers little help choosing. The jump links now show the audience or topic and date. Edition artwork remains in the details. |
| Privacidad and Ajustes | Topic shortcuts lead directly to the relevant panels. The cookie choice sits in the page and the active heading stays visible as the reader scrolls. Stronger outlines distinguish secondary actions and selected settings. |
| Offline, 404 and splash | A broken network link indicates offline mode. A page under a magnifying glass identifies a missing page. The launch screen retains the brand mark. |

### Follow-up priorities

1. Keep the brand exception above. Check that future secondary controls retain a visible outline in both themes.
2. At 390 CSS pixels the Spanish consent panel now takes 107px instead of 168px. Test whether first-time visitors can reach a church card comfortably before making a choice.
3. Test comprehension with newcomers. Ask them to find a Sunday meeting time, identify the youth event and explain the three stages in John 15. Record wrong turns and which labels they needed.

Chrome checks covered nine routes at 320, 390, 768 and 1280 CSS pixels, including English in dark mode and reduced motion. A separate 320px touch simulation exercised search, all three filters and all three event anchors. The initial pass blocked external requests. Follow-up checks with live map tiles verified the zoom floor, disabled zoom-out control and edge panning at five viewport sizes. These checks do not establish geolocation, installed app behavior or assistive technology support.
