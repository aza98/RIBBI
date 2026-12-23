# Licenses and vendor

## Rules

1. All third-party code, fonts or assets that are published live in
   `vendor/<package>/<version>/`, next to their license file.
2. Every file under `vendor/` is declared in `vendor/vendor.json` with its SRI hash
   (`sha384-…`). `tools/verify.mjs` fails on an undeclared file, an altered file or a
   package without a license.
3. Vendor files are never edited by hand: to change something, replace the version.
4. Remote services (not redistributable or provider-bound) are recorded in `remote` with
   `"offline": false`.
5. Derived assets (third-party material copied into the project) are recorded in `derived`
   and keep their attribution.

## `vendor/vendor.json` fields

| Field | Meaning |
| --- | --- |
| `name`, `version` | Form the path `vendor/<name>/<version>/` |
| `license` | SPDX identifier, or `LicenseRef-…` when not standard |
| `licenseFile` | License file inside the version folder |
| `source`, `homepage` | Exact download origin and project |
| `notes` | Bundled dependencies and special conditions |
| `files` | Relative path → SRI hash |

## Adding or updating a package

1. Download the files of a pinned version (for example from
   `https://cdn.jsdelivr.net/npm/<package>@<version>/…`) into a new folder
   `vendor/<package>/<version>/`, including its `LICENSE`. If the package has none, create
   `LICENSE.md` with the notice and the URL of the terms (as for GSAP).
2. Add or update the entry in `vendor/vendor.json` with empty hashes.
3. Update the references in HTML, `assets/css/core/fonts.css`, the precache and any other
   consumer. Remove the previous version once nothing refers to it.
4. Update [the notices](../THIRD_PARTY_NOTICES.md) and, when preparing a release, the
   version in `assets/js/core/version.js`.
5. Run, in order, `node tools/verify.mjs --write-hashes`, `node tools/verify.mjs
   --write-precache` and `node tools/verify.mjs`. The first command only updates the
   inventory; it does not run the full verification.

## Cases that need attention

- **GSAP** is not MIT: it uses GSAP's standard «No Charge» license. Review it before
  adding plugins.
- **Interface icons**: `assets/icons/ui.svg` was drawn for RIBBI (2026-12-22) and replaced Font Awesome. The
  Facebook, Instagram, YouTube, Spotify, WhatsApp and Linktree symbols are simplified drawings of marks that
  belong to their owners; use them only to name those services.
- **Bootstrap**: pages use `assets/css/core/bootstrap-subset.css` (Reboot, `container`,
  `visually-hidden`, without the elements the site does not use, such as tables or code); the full `bootstrap.min.css` stays in `vendor/` as the reference. A
  new Bootstrap class needs its rules copied into the subset; the verifier fails otherwise. A new
  element (a table, for example) needs its Reboot rules too; the verifier does not see that.
- **OneSignal** uses a modified MIT license tied to its service; it stays remote.
- **OpenStreetMap** data is ODbL with visible attribution; the tile policy forbids bulk
  downloads (only viewed tiles are cached).
- **Fonts** (OFL-1.1): keep the license text when redistributing them.
- Photos, logos and texts of the site are not covered by these licenses; confirm
  permissions before adding them to `assets/`.
- **Agent skills** are development tools, not part of the site; their licenses are listed
  in the notices and kept with each copy.
