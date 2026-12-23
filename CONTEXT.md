# Context — RIBBI

Short entry point to resume work. Reviewed **2026-12-23**, for version 2.0.4.
Code and configuration take precedence over any description.

## Purpose and scope

RIBBI (Red de Iglesias Bíblicas Bautistas Interdependientes) is a Spanish website and
installable PWA for a network of churches: collaboration, church discovery, events and
contact. It serves people and families looking for a church, and pastors and leaders
learning about the network. See [PRODUCT.md](PRODUCT.md).

Implemented: Home (church photo wall, Fruto poster, map preview, EJES/ESCAPE countdowns and
CIMA recap), Conexión (network hero, 3.5.7.10 vision, history, principles, doctrine, collaboration),
Iglesias (map-first finder from `assets/data/`), Eventos (EJES, ESCAPE, CIMA recap),
settings (appearance, language, notifications, install), privacy notice, offline, splash and
404 pages, own SVG icon set, service worker with offline fallback, English overlay, analytics consent and
OneSignal push (both ids set on 2026-11-27; GA4 loads only after consent and OneSignal only
when the visitor turns notifications on; real delivery and reports not tested). Pending work is in
[docs/status.md](docs/status.md).

## What to read

1. [README](README.md): start and map.
2. [Status](docs/status.md): implemented, pending, evidence.
3. By task: [architecture](docs/architecture.md), [development](docs/development.md),
   [offline and PWA](docs/offline-pwa.md), [translation](docs/i18n.md),
   [design](DESIGN.md) and [visual review](docs/design-review.md),
   [licensing](docs/licensing.md) and [notices](THIRD_PARTY_NOTICES.md).

## Essential contracts

- Static multipage HTML, CSS and classic JavaScript; no build or backend.
- UI text in Spanish (source) with an English overlay; file and folder names in English.
- Public configuration lives in `assets/js/core/config.js`; never copy IBMty values
  (church data, providers, contacts) or invent missing ones.
- Repeated chrome (skip link, header, settings popover, tab bar, footer, boot scripts)
  must stay identical across pages; `tools/verify.mjs` compares it.
- Keep `manifest.webmanifest` identity (`id`, `scope`, `start_url`) unless a migration
  is intended.
- A static check does not prove browser behavior, installation or deployment.

`docs/legacy/` holds history (the pre-pairing layout and audits), not current rules.
