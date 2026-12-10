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
  at least 44 px. Icons supplement labels; icon-only controls need accessible names.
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
