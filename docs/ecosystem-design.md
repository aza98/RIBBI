# Ecosystem design: RIBBI and IBMty

Cumulative record of the decisions that make the two sibling apps feel like one family.
IBMty is the reference for the shared patterns; each project keeps its own palette,
content and splash. The Spanish copy of this record lives in `../Web_IBMty/docs/ecosystem-design.md`.
Entry date: 2026-11-18. Add new decisions at the end; do not rewrite old ones.

## Shared contracts

| # | Decision | Why (Laws of UX) | Where |
| --- | --- | --- | --- |
| D1 | The settings gear sits in the same place in both pills: left cell on phones (gear · brand · menu), last control of the pill when the links show (RIBBI 992px, IBMty 768px). RIBBI no longer hides it inside the phone menu. | Jakob's Law, Fitts's Law: one known spot, always visible | `navbar.css`, the `<header>` of every page |
| D2 | The installed app (`html[data-display=standalone]`) swaps the pill for the bottom tab bar at every width, with Ajustes as the fifth tab. RIBBI used to keep the pill from 992px. | Same app shell in both | `navbar.css`, `tabbar.css`, `tokens.css`, `layout.css` |
| D3 | The settings popover hangs under the gear: left edge of the pill below 992px, right edge from there. | Proximity, Common Region | `settings-panel.css` |
| D4 | Settings group look: brand diamond before each group title, tinted tile behind each row icon, cards, muted note under the group, language as two pills with a check, a one-line lead under the page title. Same group names and order (Aspecto, Idioma, Notificaciones, Ayuda, Instalar, Usar esta app, Privacidad, Enlaces, Aplicación). | Similarity, Chunking | `settings-panel.js`, `settings-panel.css`, `pages/settings.css` |
| D5 | Aplicación group: version, connection, offline readiness, mode and a manual update check with a live status line. | Visibility of system status | `settings-panel.js` |
| D6 | Offline toast with the same sentence in both apps; `html[data-network]` mirrors the state. | Visibility of system status | `notices.js` (RIBBI), `pwa/connectivity.js` (IBMty) |
| D7 | Every page sets `apple-mobile-web-app-title`, `mobile-web-app-capable` and the manifest keeps a stable `id`, `scope`, `start_url` to `app/splash.html?source=pwa`, 192/512 and maskable icons. | Install name and identity stay predictable | each `<head>`, `manifest.webmanifest` |
| D8 | Splash: brand mark and name, no longer than about 1 s, then a redirect; reduced motion respected. | Doherty threshold | `app/splash.html` |
| D9 | Settings in three groups on the PWA page (Preferencias, Esta app, Privacidad y enlaces) with Aspecto (Claro · Oscuro · Auto) and Idioma as segmented controls; the web gear popover is a compact dropdown with Preferencias only. Same in IBMty. (RIBBI, 2026-12-22: the popover also has the Estadísticas de uso switch, because the privacy notice promises it can be changed at any time.) Mockup: `.impeccable/mocks/settings/index.html`. | Chunking, Hick's Law, Pareto | `settings-panel.js`, `settings-panel.css` |
| D10 | Installation is a persistent offer, web only: the same card as the cookie and push cards on every new visit while the browser can install (it waits until no other card is open). «Ahora no» or the close button hides the card for this visit only (sessionStorage); a floating «Instalar app» button then stays on every web page, bottom-left, until the app is installed (it steps aside over the footer). One tap installs on Chromium; on iPhone and iPad it reopens the card with the Add to Home Screen steps. Nothing shows in the installed app, and Settings has no install button (its install guide is hidden there). | Recognition over recall, Doherty (no interruption in the app) | `notices.js` (RIBBI), `install-offer.js` (IBMty), `pwa/install.js` |
| D11 | (RIBBI, 2026-11-27; replaces D10 in RIBBI only, IBMty still follows D10 until its owner decides. D13 replaces its install part.) The install offer (web) and the push opt-in (installed app) are the same card placed in the page flow, after the content and before the onward links, never over it: install on Inicio, Conexión, Iglesias and Eventos; push on Inicio and Eventos. «Ahora no» is remembered for 30 days (`ribbi:install-prompt`, `ribbi:push-prompt`) and turns the card into one line saying where to do it later (Ajustes); then the offer returns. Installing or turning push on shows a one-line confirmation in place. No floating «Instalar app» button and no bell. The gear popover gets an «Instalar la app» row while the browser can install (the iPhone steps on iPhone and iPad); the Notificaciones switch stays in Ajustes. | Selective attention and Flow (no card over the task), Peak-End (asked after the content), Fitts (nothing covers the map controls), Zeigarnik (no permanent pending button), Tesler (the choice is remembered) | `notices.js`, `settings-panel.js`, `notices.css`, `pwa/install.js` |
| D12 | (RIBBI, 2026-12-22; overrides D8 in RIBBI only.) The splash wave takes 1.8 s on first launch and 1.4 s on later launches (`ribbi:splash`). Tap or press a key to skip. | The full stroke stays visible briefly, with a shorter return visit and a static reduced-motion alternative. | `pages/splash.js` |
| D13 | (RIBBI, 2026-12-18; replaces the install part of D11.) The install offer is a floating card on Inicio, Conexión, Iglesias and Eventos, like the analytics card, which it waits for: art, title, close button (also Escape) and one action. Closing it, or «Entendido» on iPhone and iPad, folds it for 30 days (`ribbi:install-prompt`) into a floating «Instalar app» button at the bottom left, which installs or reopens the steps. | Recognition over recall, Fitts's Law (one large target) | `notices.js`, `notices.css` |
| D14 | (RIBBI, 2026-12-22, replaces the push part of D11.) On Inicio and Eventos in the installed app, the notification offer floats above the tab bar. When the analytics choice is open, a compact preview sits behind it. | One decision at a time, with both actions clear of the tabs once revealed. | `notices.js`, `notices.css` |

## Identity that stays different

- Palette: IBMty warm ink and clay; RIBBI white, deep blue and gold. Both share cyan `#00C0F6`.
- Splash: IBMty follows the theme with diamond ripples; RIBBI follows the theme with one cyan stroke through the wave in its mark.
- Settings page: IBMty has the illustrated hero and a sheet; RIBBI has a plain title and lead. Both install cards carry their own small illustration.
- Tab bar active item: IBMty a dark disc behind the icon; RIBBI a cyan one.
- Nav breakpoints: IBMty 768px, RIBBI 992px (its pill carries a call to action as well).
- Notifications label: «Avisos de la iglesia» (IBMty) and «Avisos de la Red» (RIBBI).

## Left as it was, on purpose

- GSAP: no animation was added. The only motion touched is the existing popover fade and the
  check-mark scale, both under the site's tokens and reduced-motion rules.
- No new dependency. (RIBBI, 2026-12-22: its icons are now an own SVG set, `assets/icons/ui.svg`; IBMty keeps
  Font Awesome.)
- IBMty's manifest background (`#1C1915`) can flash dark before its light splash; a manifest
  cannot follow the theme.
- `black-translucent` iOS status bar was not adopted in RIBBI: it needs IBMty's top scrim on
  light pages.

## Not verified

Desktop and headless Chrome only. Real iPhone and Android installs, safe-area insets, the
install prompt, the update check with a live service worker, push and focus order with a
screen reader still need a device pass.
