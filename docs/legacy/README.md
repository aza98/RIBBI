# History

This folder keeps records of earlier versions. **It does not describe the current
implementation**; use the [documentation index](../README.md).

## Before the pairing (until 2026-10-24)

- Pages lived at the root (`index.html`, `network.html`, `churches.html`, `events.html`,
  `settings.html`, `offline.html`, `splash.html`) with `css/`, `js/`, `config/` and `data/`
  folders, `manifest.json`, a single-file `sw.js` with hand-kept lists, `js/main.js` with
  global functions and `APP_CONFIG`, an inline theme script with `data-theme`, and storage
  keys `ribbi-*`.
- `red.html`, `iglesias.html` and `eventos.html` redirected to the English URLs; they were
  removed because the site had not been published.
- Checks were `tools/check-chrome.py` (its patterns expected quoted attributes the HTML no
  longer had, so it never reported drift) and `tools/check-resources.py`.
- The full previous project, including its Git repository (one commit, `e92ece9`), is in
  `../_respaldos/RIBBI-2026-10-24-pre-emparejamiento-con-git.tar.gz`.

## Audits

[audits/](audits/) holds the 2026-10-09 HTML, CSS and JS audits. Their findings were
applied or recorded then; file paths and line numbers refer to the old layout.
