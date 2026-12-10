#!/bin/sh
# Package the static site; development tools, original images (source-assets/) and
# design artifacts stay local. The full Bootstrap and Font Awesome copies are only the
# reference for tools/verify.project.mjs (pages load the subsets); their LICENSE files ship.
set -eu
if [ "$#" -ne 1 ]; then
  echo 'Usage: sh tools/package.sh /absolute/path/ribbi.tar.gz' >&2
  exit 1
fi
case "$1" in /*) ;; *) echo 'Use an absolute output path.' >&2; exit 1 ;; esac
if [ -e "$1" ]; then echo 'Output already exists; choose a new path.' >&2; exit 1; fi
cd "$(dirname "$0")/.."
node tools/verify.mjs
COPYFILE_DISABLE=1 tar --exclude='.DS_Store' --exclude='.gitkeep' --exclude='README.md' --exclude='*.map' \
  --exclude='vendor/bootstrap/5.3.9/css' --exclude='vendor/fontawesome/7.3.1/css' --exclude='vendor/fontawesome/7.3.1/webfonts' \
  -czf "$1" \
  .htaccess robots.txt index.html pages app assets sw.js service-worker manifest.webmanifest \
  vendor THIRD_PARTY_NOTICES.md
