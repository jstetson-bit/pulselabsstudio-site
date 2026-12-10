#!/usr/bin/env bash
# pulse-site-golive: writes Caddy's site file for the website from what DNS says right now (root, every minute).
#   - The test address (site.<ip-with-dashes>.sslip.io) is always served.
#   - pulselabsstudio.com is added the moment GoDaddy's own name servers answer with THIS server's address and nothing
#     else, and www.pulselabsstudio.com once it points here too. Caddy then gets the certificates by itself.
#   - If the records move away again (back to GitHub), the names come off again.
# So going live, and going back, is only the record change at GoDaddy: nothing to run here.
# It also keeps the "import /etc/caddy/sites/*.caddy" line in Caddy's main file (another installer rewrites that file).
# Every change is checked with "caddy validate" first; a file that does not validate is never loaded.
set -uo pipefail
DOMAIN=${PULSE_SITE_DOMAIN:-pulselabsstudio.com}
CADDY=${PULSE_SITE_CADDY:-/usr/local/bin/caddy}
MAIN=${PULSE_SITE_CADDYFILE:-/etc/caddy/Caddyfile}
SITES=${PULSE_SITE_SITES:-/etc/caddy/sites}
UNIT=${PULSE_SITE_CADDY_UNIT:-pls-notify-https}
LIB=${PULSE_SITE_LIB:-/usr/local/lib/pulse-site}
STATE=${PULSE_SITE_GOLIVE_STATE:-/var/lib/pulse-site-root}
WWW=${PULSE_SITE_WWW:-/var/www/pulse-site/www}
mkdir -p "$SITES" "$STATE"
log() { echo "$(date -u +%FT%TZ) $*" | tee -a "$STATE/golive.log"; }
IP=${PULSE_SITE_IP:-$(curl -fsS --max-time 3 http://169.254.169.254/metadata/v1/interfaces/public/0/ipv4/address 2>/dev/null || cat "$STATE/ip" 2>/dev/null)}
[ -n "$IP" ] || exit 0
echo "$IP" > "$STATE/ip"
TEST="site.$(echo "$IP" | tr . -).sslip.io"

# What GoDaddy's own name servers say (no cache in between). An empty answer means "could not ask": change nothing.
apex=keep; www=keep
ns=$(dig +short +time=3 +tries=2 NS "$DOMAIN" 2>/dev/null | head -1)
if [ -n "$ns" ]; then
  a=$(dig +short +time=3 +tries=2 @"$ns" "$DOMAIN" A 2>/dev/null | grep -E '^[0-9.]+$' | sort -u | tr '\n' ' ' | sed 's/ $//')
  if [ -n "$a" ]; then if [ "$a" = "$IP" ]; then apex=yes; else apex=no; fi; fi
  c=$(dig +short +time=3 +tries=2 @"$ns" "www.$DOMAIN" CNAME 2>/dev/null | head -1)
  wa=$(dig +short +time=3 +tries=2 @"$ns" "www.$DOMAIN" A 2>/dev/null | grep -E '^[0-9.]+$' | sort -u | tr '\n' ' ' | sed 's/ $//')
  if [ "$c" = "$DOMAIN." ]; then www=$apex
  elif [ -n "$c" ]; then www=no
  elif [ -n "$wa" ]; then if [ "$wa" = "$IP" ]; then www=yes; else www=no; fi; fi
fi
[ "$apex" = keep ] && apex=$(cat "$STATE/apex" 2>/dev/null || echo no)
[ "$www" = keep ] && www=$(cat "$STATE/www" 2>/dev/null || echo no)

names="$TEST"; [ "$apex" = yes ] && names="$DOMAIN, $TEST"
new=$(mktemp)
cat > "$new" <<CADDY
# Written by pulse-site-golive from what DNS says. Do not edit by hand: it is rewritten.
$names {
	root * $WWW
	encode zstd gzip
	header {
		X-Content-Type-Options nosniff
		Referrer-Policy strict-origin-when-cross-origin
		-Server
	}
	# sealed build files: random names that never change, so browsers may keep them
	@sealed path /v/*
	header @sealed Cache-Control "public, max-age=31536000, immutable"
	header @sealed Content-Type application/octet-stream
	@pages not path /v/*
	header @pages Cache-Control "max-age=600"
	# /products answers with products.html, as it did on GitHub
	try_files {path} {path}.html
	file_server
	handle_errors {
		@missing expression \`{err.status_code} == 404\`
		handle @missing {
			root * $LIB
			rewrite * /404.html
			file_server
		}
	}
}
CADDY
if [ "$www" = yes ]; then
  cat >> "$new" <<CADDY
www.$DOMAIN {
	redir https://$DOMAIN{uri} 301
}
CADDY
fi

changed=0
target="$SITES/pulse-site.caddy"
if ! cmp -s "$new" "$target"; then
  [ -f "$target" ] && cp -f "$target" "$STATE/pulse-site.caddy.prev"
  install -m 644 "$new" "$target"; changed=1
fi
rm -f "$new"
if ! grep -q "^import $SITES/\*\.caddy" "$MAIN"; then
  printf '\nimport %s/*.caddy\n' "$SITES" >> "$MAIN"; changed=1
  log "added the import line to $MAIN"
fi
if [ "$changed" = 1 ]; then
  if "$CADDY" validate --config "$MAIN" --adapter caddyfile >"$STATE/validate.out" 2>&1; then
    if [ "${PULSE_SITE_NO_RELOAD:-0}" != 1 ]; then systemctl reload "$UNIT" || systemctl restart "$UNIT"; fi
    echo "$apex" > "$STATE/apex"; echo "$www" > "$STATE/www"
    log "serving: $names$( [ "$www" = yes ] && echo ", www.$DOMAIN (redirect)" )"
  else
    log "NOT loaded: the new site file does not validate (see $STATE/validate.out); putting the previous one back"
    if [ -f "$STATE/pulse-site.caddy.prev" ]; then install -m 644 "$STATE/pulse-site.caddy.prev" "$target"; else rm -f "$target"; fi
    exit 1
  fi
fi
exit 0
