#!/usr/bin/env bash
# pulse-site-sync: keeps our own server's copy of pulselabsstudio.com the same as GitHub's.
# Runs every 2 minutes as the unprivileged user "pulse-site" (systemd timer, see install.sh). No tokens.
#
# Each pass:
#   1. Fetch the newest commit of the site repo (git, no API).
#   2. If the sealed list (vault/vault.json) changed since the last listing, list the sealed build files on the
#      "vault" release (a few API calls, never more often than every 5 minutes) and download the new ones.
#   3. Only then publish the pages of that commit, so a page never points at a build file that is not here yet.
#   4. Remove sealed files GitHub no longer has (the watcher retired them), once they are older than 15 minutes.
# GitHub stays the source for everything; if GitHub is unreachable the server keeps serving what it has.
set -euo pipefail
REPO=${PULSE_SITE_REPO:-jstetson-bit/pulselabsstudio-site}
BASE=${PULSE_SITE_BASE:-/var/lib/pulse-site}
ROOT=${PULSE_SITE_ROOT:-/var/www/pulse-site}
LIST_EVERY=${PULSE_SITE_LIST_EVERY:-300}      # seconds between two listings of the sealed files
MAX_DL=${PULSE_SITE_MAX_DL:-0}                # tests: stop after this many downloads (0 = all)
SRC=$BASE/repo; ST=$BASE/state; WWW=$ROOT/www; V=$ROOT/v
mkdir -p "$ST" "$WWW" "$V" "$V/.part"
exec 9>"$ST/lock"; flock -n 9 || exit 0
log() { echo "$(date -u +%FT%TZ) $*"; }
now=$(date +%s)

# ---- 1. the code -------------------------------------------------------------------------------------------------
if [ ! -d "$SRC/.git" ]; then
  log "first run: cloning $REPO"
  rm -rf "$SRC"; git clone -q --depth 1 --branch main "https://github.com/$REPO" "$SRC"
else
  git -C "$SRC" fetch -q --depth 1 origin main
  git -C "$SRC" reset -q --hard FETCH_HEAD
fi
HEAD=$(git -C "$SRC" rev-parse HEAD)
VSHA=$(git -C "$SRC" rev-parse HEAD:vault/vault.json 2>/dev/null || echo none)
PUB=$(cat "$ST/published" 2>/dev/null || true)
LISTED_FOR=$(cat "$ST/listed-for" 2>/dev/null || true)       # the vault.json the last good listing was taken after
LISTED_AT=$(cat "$ST/listed-at" 2>/dev/null || echo 0)

# ---- 2. the sealed files -----------------------------------------------------------------------------------------
api() {   # api <url> <outfile>; prints the HTTP code; remembers how many calls are left this hour
  local code
  code=$(curl -sS -m 30 -o "$2" -D "$ST/hdr" -w '%{http_code}' -H 'Accept: application/vnd.github+json' -H 'User-Agent: pulse-site-sync' "$1" || echo 000)
  awk 'tolower($1)=="x-ratelimit-remaining:"{gsub("\r","");print $2}' "$ST/hdr" > "$ST/rate-left" 2>/dev/null || true
  echo "$code"
}
list_ok=1
if [ "$VSHA" != "$LISTED_FOR" ] || [ ! -s "$ST/assets.tsv" ]; then
  list_ok=0
  left=$(cat "$ST/rate-left" 2>/dev/null || echo 60); left=${left:-60}
  if [ $((now - LISTED_AT)) -lt "$LIST_EVERY" ] && [ -s "$ST/assets.tsv" ]; then
    : # listed a moment ago; wait for the next pass
  elif [ "$left" -lt 8 ] && [ $((now - LISTED_AT)) -lt 3600 ]; then
    log "holding: GitHub's hourly allowance for unsigned requests is nearly used ($left left); pages wait for the next listing"
  else
    echo "$now" > "$ST/listed-at"
    rid=$(cat "$ST/release-id" 2>/dev/null || true)
    if [ -z "$rid" ]; then
      c=$(api "https://api.github.com/repos/$REPO/releases/tags/vault" "$ST/rel.json")
      [ "$c" = 200 ] && rid=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$ST/rel.json") && echo "$rid" > "$ST/release-id"
    fi
    if [ -n "$rid" ]; then
      : > "$ST/assets.new"; p=1; good=1
      while :; do
        c=$(api "https://api.github.com/repos/$REPO/releases/$rid/assets?per_page=100&page=$p" "$ST/page.json")
        if [ "$c" = 404 ]; then rm -f "$ST/release-id"; good=0; break; fi
        if [ "$c" != 200 ]; then log "listing failed (HTTP $c) on page $p"; good=0; break; fi
        python3 - "$ST/page.json" "$ST/assets.new" "$ST/page.count" <<'PY' || { good=0; break; }
import json, re, sys
rows = json.load(open(sys.argv[1]))
with open(sys.argv[2], 'a') as out:
    for a in rows:
        if re.fullmatch(r'[0-9a-f]{20}\.bin', a['name']) and a.get('state') == 'uploaded':
            out.write(a['name'] + '\t' + str(a['size']) + '\n')
open(sys.argv[3], 'w').write(str(len(rows)))
PY
        [ "$(cat "$ST/page.count")" -lt 100 ] && break
        p=$((p + 1)); [ "$p" -gt 50 ] && break
      done
      if [ "$good" = 1 ] && [ -s "$ST/assets.new" ]; then
        sort -u "$ST/assets.new" > "$ST/assets.tsv"; list_ok=1; listed_now=1
        log "listed $(wc -l < "$ST/assets.tsv") sealed files"
      fi
    fi
  fi
fi

if [ "$list_ok" = 1 ]; then
  # download what is missing or the wrong size
  dl=0; fail=0
  while IFS=$'\t' read -r name size; do
    f="$V/$name"
    if [ -f "$f" ] && [ "$(stat -c %s "$f")" = "$size" ]; then continue; fi
    if [ "$MAX_DL" -gt 0 ] && [ "$dl" -ge "$MAX_DL" ]; then fail=$((fail + 1)); continue; fi
    if curl -sSfL -m 1800 --retry 4 --retry-delay 2 -o "$V/.part/$name" "https://github.com/$REPO/releases/download/vault/$name" \
       && [ "$(stat -c %s "$V/.part/$name")" = "$size" ]; then
      mv -f "$V/.part/$name" "$f"; dl=$((dl + 1))
    else
      rm -f "$V/.part/$name"; fail=$((fail + 1)); log "download failed: $name"
    fi
  done < "$ST/assets.tsv"
  [ "$dl" -gt 0 ] && log "downloaded $dl sealed file(s)"
  if [ "$fail" -gt 0 ]; then
    log "$fail sealed file(s) still missing; pages stay on the last complete version"
    list_ok=0
  elif [ "${listed_now:-0}" = 1 ]; then
    echo "$VSHA" > "$ST/listed-for"
  fi
fi

# ---- 3. the pages ------------------------------------------------------------------------------------------------
if [ "$list_ok" = 1 ] && [ "$HEAD" != "$PUB" ]; then
  stage="$ST/stage"; rm -rf "$stage"; mkdir -p "$stage"
  recipe="$SRC/tools/site/assemble.sh"; [ -f "$recipe" ] || recipe=${PULSE_SITE_LIB:-/usr/local/lib/pulse-site}/assemble.sh
  ( cd "$SRC" && bash "$recipe" "$stage" )
  [ -f "$stage/index.html" ] || { log "assemble produced no index.html; keeping the current pages"; exit 1; }
  # by content, not by date: a page that did not change keeps its date, so browsers keep their copy
  rsync -rl --checksum --delete --exclude=/v "$stage"/ "$WWW"/
  [ -L "$WWW/v" ] || ln -sfn ../v "$WWW/v"
  rm -rf "$stage"
  echo "$HEAD" > "$ST/published"; date -u +%FT%TZ > "$ST/published-at"
  log "published ${HEAD:0:7}"
fi

# ---- 4. tidy -----------------------------------------------------------------------------------------------------
if [ "$list_ok" = 1 ] && [ "$(cat "$ST/published" 2>/dev/null)" = "$HEAD" ] && [ -s "$ST/assets.tsv" ]; then
  cut -f1 "$ST/assets.tsv" | sort > "$ST/keep.txt"
  find "$V" -maxdepth 1 -type f -name '*.bin' -mmin +15 -printf '%f\n' | sort | comm -23 - "$ST/keep.txt" | while read -r old; do rm -f "$V/$old"; log "retired $old"; done
  find "$V/.part" -type f -mmin +120 -delete 2>/dev/null || true
fi
# once a day: squeeze the local copy of the repo (every fetch adds a few MB)
if [ ! -f "$ST/gc-at" ] || [ $((now - $(cat "$ST/gc-at"))) -gt 86400 ]; then
  echo "$now" > "$ST/gc-at"
  git -C "$SRC" reflog expire --expire=now --all 2>/dev/null || true
  git -C "$SRC" gc -q --prune=now 2>/dev/null || true
fi
