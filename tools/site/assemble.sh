#!/usr/bin/env bash
# Builds the public pages of pulselabsstudio.com from this repo into a folder: without the sealed build files
# (those come from the "vault" release). GitHub's own copy only forwards here, so this is the one recipe.
# Used by our own server (tools/server/pulse-site-sync.sh).
# After a change: python3 tools/site/served.py (does every page the site map and the links name really ship?)
#   usage: tools/site/assemble.sh <output-folder>      (run from the repo root; the folder is created, must be empty)
set -euo pipefail
out=${1:?output folder}
mkdir -p "$out"
[ -z "$(ls -A "$out")" ] || { echo "assemble: $out is not empty" >&2; exit 2; }
cp ./*.html CNAME store-links.json robots.txt sitemap.xml "$out"/
# The key for IndexNow, public on purpose: a text file named like its own content (32 hex characters). No other text file ships.
for k in ./*.txt; do if [[ $(basename "$k" .txt) =~ ^[0-9a-f]{32}$ ]] && [ "$(cat "$k")" = "$(basename "$k" .txt)" ]; then cp "$k" "$out"/; fi; done
cp -r store-listings "$out"/
[ -d pls-zip ] && cp -r pls-zip "$out"/
[ -d assets ] && cp -r assets "$out"/
# Product folders ship when they hold a proofs.json (features page) or a privacy.html (store listings link to it), and
# every folder the site map names ships too: how-to/ has neither file and answered 404 while search engines were sent there.
for d in */; do
  if [ -f "${d}proofs.json" ] || [ -f "${d}privacy.html" ] || grep -qF "<loc>https://pulselabsstudio.com/${d}" sitemap.xml; then cp -r "$d" "$out"/; fi
done
cp ./*.js "$out"/ 2>/dev/null || true
if [ -d EOD ]; then cp -r EOD "$out"/; rm -rf "$out"/EOD/engine; fi
# Lowercase /eod/ redirect is generated here, not stored in the repo (a repo holding both EOD/ and eod/ breaks Windows clones).
mkdir -p "$out"/eod && printf '%s' '<!DOCTYPE html><html><head><meta charset="utf-8"><title>EOD</title><meta http-equiv="refresh" content="0;url=../EOD/"><link rel="canonical" href="../EOD/"></head><body><a href="../EOD/">EOD · Editor of Doom</a></body></html>' > "$out"/eod/index.html
# Lab tools are NOT served: they are sealed in the vault and open only after sign-in (owner, 2026-12-08).
[ -d vault ] && cp -r vault "$out"/
# Internal notes never ship.
find "$out" -type d -name docs -prune -exec rm -rf {} +
