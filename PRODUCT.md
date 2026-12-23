# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People and families looking for a church near them, mostly on a phone; pastors and
leaders learning about the network and how to take part. Secondary: members who
install the app to follow events.

## Product Purpose

Website and installable app of RIBBI (Red de Iglesias Bíblicas Bautistas
Interdependientes): present the network, help visitors find a church and its contact,
and announce the network's events (CIMA, EJES, ESCAPE).

## Positioning

A network of autonomous churches working together to fulfil the Great Commission;
its guiding word is «fruto» (fruit). Sibling of IBMty, which is one of its churches.

## Operating Context

- Church and missionary records in `assets/data/churches.json` and `missionaries.json`
  (owner-supplied; never invent records or contact details).
- Events and their dates live in `pages/events.html`; do not keep a second calendar here.
- Contact through the configured WhatsApp number; email, address and Instagram are empty.

## Capabilities and Constraints

- Pages: Inicio, Conexión, Iglesias, Eventos, Privacidad; app screens: splash, offline, settings; error page `404.html`.
- Static HTML/CSS/classic JS with local dependencies; no build or backend.
- Spanish source text with an English overlay; mobile first; offline fallback.
- Maps, the Instagram embeds on Eventos (loaded only on request), analytics and push need
  a connection and configuration.

## Brand Commitments

Cyan `#00C0F6` (shared with IBMty), deep blue and restrained gold on white; League
Spartan headings and Poppins text; white on cyan is a deliberate brand exception.
The RIBBI mark is slate on light
surfaces and light gray on dark ones, which sets it apart from IBMty's cyan mark.
See [DESIGN.md](DESIGN.md).

## Evidence on Hand

Instagram post snapshots, church and pastor photos, CIMA material from ribbi.org
(`assets/images/`). Permissions for each editorial asset are not confirmed. Do not
invent testimonials, metrics, membership requirements or event details.

## Product Principles

1. Finding a church comes first; every page leads to a next step.
2. One action per section; short Spanish labels.
3. Honest about what is not published yet (EJES/ESCAPE details, missing contacts).
4. Mobile first and tolerant of a weak network.
