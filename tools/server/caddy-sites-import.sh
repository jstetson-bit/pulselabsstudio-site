#!/usr/bin/env bash
# Runs before Caddy starts (drop-in for pls-notify-https.service). Another installer rewrites /etc/caddy/Caddyfile from
# scratch; this puts the website's import line back. If the result does not validate, the line is taken out again so the
# PLS Notify front door always starts.
MAIN=/etc/caddy/Caddyfile; SITES=/etc/caddy/sites; CADDY=/usr/local/bin/caddy
[ -d "$SITES" ] || exit 0
grep -q "^import $SITES/\*\.caddy" "$MAIN" || printf '\nimport %s/*.caddy\n' "$SITES" >> "$MAIN"
if ! "$CADDY" validate --config "$MAIN" --adapter caddyfile >/dev/null 2>&1; then
  sed -i "\#^import $SITES/\*\.caddy#d" "$MAIN"
  echo "pulse-site: site file does not validate; started without the website" >&2
fi
exit 0
