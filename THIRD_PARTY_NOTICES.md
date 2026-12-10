# Third-party notices — RIBBI

Inventory review: **2026-10-24**. The machine-readable inventory is
[`vendor/vendor.json`](vendor/vendor.json); this document summarizes it. The original
licenses shipped with each package prevail; links do not replace them.

## Distributed locally (`vendor/`)

| Component | Version | License | Holder | Text |
| --- | --- | --- | --- | --- |
| Bootstrap (CSS only; Reboot and the classes in use are in `assets/css/core/bootstrap-subset.css`) | 5.3.9 | MIT | The Bootstrap Authors | [LICENSE](vendor/bootstrap/5.3.9/LICENSE) |
| Font Awesome Free (fonts cut to the icons in use in `7.3.1-subset/`) | 7.3.1 | Icons CC BY 4.0, fonts SIL OFL 1.1, code MIT | Fonticons, Inc. | [LICENSE.txt](vendor/fontawesome/7.3.1/LICENSE.txt) |
| GSAP, ScrollTrigger, DrawSVGPlugin | 3.15.0 | Standard "No Charge" GSAP License (not MIT) | GreenSock (Webflow) | [LICENSE.md](vendor/gsap/3.15.0/LICENSE.md) |
| Leaflet | 1.9.4 | BSD-2-Clause | Volodymyr Agafonkin, CloudMade | [LICENSE](vendor/leaflet/1.9.4/LICENSE) |
| Leaflet.markercluster | 1.5.3 | MIT | David Leaver | [LICENSE.txt](vendor/leaflet-markercluster/1.5.3/LICENSE.txt) |
| Workbox (sw, core, routing, strategies, precaching, expiration, cacheable-response, navigation-preload; expiration bundles idb, ISC) | 7.4.1 | MIT | Google LLC | [LICENSE](vendor/workbox/7.4.1/LICENSE) |
| Poppins (Fontsource, WOFF2) | 5.3.0 | SIL OFL 1.1 | The Poppins Project Authors | [LICENSE](vendor/poppins/5.3.0/LICENSE) |
| League Spartan | 2.002 | SIL OFL 1.1 | The League Spartan Project Authors | [LICENSE](vendor/league-spartan/2.002/LICENSE) |

Notes:

- Font Awesome's licenses for code, fonts and icon geometry differ; brand icons grant no
  trademark rights. Bundles may embed further dependencies; keep their notices too.
- The GSAP `LICENSE.md` was copied from IBMty's byte-identical package (2026-10-24).
- Workbox npm 7.4.1 modules carry internal `7.4.0` markers. `workbox-window` and
  `workbox-recipes` were removed on 2026-10-24 (no longer used).
- Font versions: Poppins WOFF2 is the Fontsource package version (identical to IBMty's);
  League Spartan shows the version from the font name table, origin not verified. The
  TrueType fallbacks were removed on 2026-10-24: every supported browser reads WOFF2.

## Remote services (need a connection)

| Service | Terms |
| --- | --- |
| OneSignal Web SDK v16 (page SDK and its own worker; only when `onesignal.appId` is set and after the visitor turns notifications on) | [Modified MIT License](https://github.com/OneSignal/OneSignal-Website-SDK/blob/main/LICENSE), tied to OneSignal's services |
| OpenStreetMap tiles | Data © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright); [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). Only viewed tiles are cached. With high traffic, move to an own or commercial tile provider |
| Google Analytics 4 (only after consent, only when `analytics.measurementId` is set) | Service terms |
| Instagram embeds on Eventos (load only after «Ver video» or «Ver publicación») | Service terms |

## Agent skills (development tools, not part of the site)

Recorded in `skills-lock.json` with commit and content hash; copies in `.agents/skills/`
and `.claude/skills/`, each with its upstream `LICENSE`/`NOTICE` when one exists. Installed
2026-10-24 from the latest upstream revision, identical in IBMty. Security Audit (same
revision as IBMty) and Modern Web Guidance (not in IBMty) were added on 2026-11-27.

| Collection | Use | License |
| --- | --- | --- |
| [Ponytail](https://github.com/DietrichGebert/ponytail) (6 skills) | Coding simplicity and review | MIT |
| [Impeccable](https://github.com/pbakaus/impeccable) | Frontend design and review; Claude adapter and subagents | Apache-2.0 (with NOTICE) |
| [GSAP Skills](https://github.com/greensock/gsap-skills) (8 skills) | Animation guidance | MIT (not the GSAP library license) |
| [Web Quality Skills](https://github.com/addyosmani/web-quality-skills) (6 skills) | Accessibility, performance, SEO, audits | MIT |
| [OneSignal AI Skills](https://github.com/OneSignal/onesignal-ai-skills) (5 skills) | OneSignal guidance | No license file in the repository; confirm before redistributing (not the SDK's license) |
| [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) (1 skill) | HTML, CSS and client-side JS practices | Apache-2.0 |
| [Security Audit](https://github.com/cloudflare/security-audit-skill) | Security review and audits | MIT |
| laws-of-ux-design | Laws of UX guidance, written for the owner from [Jon Yablonski's collection](https://lawsofux.com/) | Local; no redistribution license declared |

## Editorial content

Logo, images, texts and marks belong to their owners. `assets/images/events/cima/` comes from
CIMA's page on ribbi.org; church and pastor originals are kept in `source-assets/` (not
published). Placement in `assets/` does not prove ownership or permission; this review did
not confirm the permissions of each asset. These licenses cover only the listed components.
