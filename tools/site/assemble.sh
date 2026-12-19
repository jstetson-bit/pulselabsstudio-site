#!/usr/bin/env bash
# Builds the public pages of pulselabsstudio.com from this repo into a folder: the same recipe as the "Assemble site"
# step in .github/workflows/pages.yml, minus the sealed build files (those come from the "vault" release).
# Used by our own server (tools/server/pulse-site-sync.sh). Keep the two recipes the same: when one changes, change both.
#   usage: tools/site/assemble.sh <output-folder>      (run from the repo root; the folder is created, must be empty)
set -euo pipefail
out=${1:?output folder}
mkdir -p "$out"
[ -z "$(ls -A "$out")" ] || { echo "assemble: $out is not empty" >&2; exit 2; }
cp ./*.html CNAME "$out"/
# Search engines: robots.txt + sitemap.xml at the root (SEO order, 2026-12-18).
for f in robots.txt sitemap.xml; do if [ -f "$f" ]; then cp "$f" "$out"/; fi; done
[ -d pls-zip ] && cp -r pls-zip "$out"/
[ -d assets ] && cp -r assets "$out"/
# Product folders ship when they hold a proofs.json (features page) or a privacy.html (store listings link to it).
for d in */; do if [ -f "${d}proofs.json" ] || [ -f "${d}privacy.html" ]; then cp -r "$d" "$out"/; fi; done
cp ./*.js "$out"/ 2>/dev/null || true
if [ -d EOD ]; then cp -r EOD "$out"/; rm -rf "$out"/EOD/engine; fi
# Lowercase /eod/ redirect is generated here, not stored in the repo (a repo holding both EOD/ and eod/ breaks Windows clones).
mkdir -p "$out"/eod && printf '%s' '<!DOCTYPE html><html><head><meta charset="utf-8"><title>EOD</title><meta http-equiv="refresh" content="0;url=../EOD/"><link rel="canonical" href="../EOD/"></head><body><a href="../EOD/">EOD · Editor of Doom</a></body></html>' > "$out"/eod/index.html
# Lab tools are NOT served: they are sealed in the vault and open only after sign-in (owner, 2026-12-08).
[ -d vault ] && cp -r vault "$out"/
# Internal notes never ship.
find "$out" -type d -name docs -prune -exec rm -rf {} +
