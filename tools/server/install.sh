#!/usr/bin/env bash
# Puts pulselabsstudio.com on one of our own servers, beside GitHub (owner, 2026-12-08: "build it there alongside GitHub
# on a test address ... Keep GitHub as the backup"). Run as root ON the server, from a folder that also holds
# pulse-site-sync.sh, pulse-site-golive.sh, caddy-sites-import.sh, assemble.sh and 404.html. Safe to run again (updates in place).
#
# What it sets up (all free software; nothing is bought):
#   - user "pulse-site" (no login, no rights beyond its two folders) that copies the site from GitHub every 2 minutes
#   - /var/www/pulse-site/www (the pages) and /var/www/pulse-site/v (the sealed build files)
#   - the website in the Caddy that already runs here for PLS Notify (same ports 80/443, its own site file)
#   - test address https://site.<ip-with-dashes>.sslip.io with a real certificate
#   - pulselabsstudio.com is NOT served until its GoDaddy record points here; then it turns on by itself within a minute
# Changes nothing about PLS Notify, the relay or any other service on the box.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
for f in pulse-site-sync.sh pulse-site-golive.sh caddy-sites-import.sh assemble.sh 404.html; do [ -f "$HERE/$f" ] || { echo "missing $f beside install.sh"; exit 2; }; done
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 2; }
CADDY=/usr/local/bin/caddy; UNIT=pls-notify-https
[ -x "$CADDY" ] && systemctl is-active -q "$UNIT" || { echo "Caddy ($UNIT) is not running here: this installer adds the website to the existing one. Stopping."; exit 2; }
IP=$(curl -fsS --max-time 3 http://169.254.169.254/metadata/v1/interfaces/public/0/ipv4/address)
TEST="site.$(echo "$IP" | tr . -).sslip.io"

# ---- tools (all in Ubuntu's own archive) ----
need=""; for t in git rsync curl python3 dig flock; do command -v $t >/dev/null || need="$need $t"; done
if [ -n "$need" ]; then
  export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=l NEEDRESTART_SUSPEND=1   # install only; never restart other services
  apt-get update -qq >/dev/null
  apt-get install -y -qq git rsync curl python3 dnsutils util-linux >/dev/null
fi

# ---- user and folders ----
id pulse-site >/dev/null 2>&1 || useradd --system --home-dir /var/lib/pulse-site --shell /usr/sbin/nologin pulse-site
install -d -o pulse-site -g pulse-site -m 755 /var/lib/pulse-site /var/lib/pulse-site/state /var/www/pulse-site /var/www/pulse-site/www /var/www/pulse-site/v
install -d -m 755 /usr/local/lib/pulse-site /etc/caddy/sites /var/lib/pulse-site-root
install -m 755 "$HERE/pulse-site-sync.sh" "$HERE/pulse-site-golive.sh" "$HERE/caddy-sites-import.sh" "$HERE/assemble.sh" /usr/local/lib/pulse-site/
install -m 644 "$HERE/404.html" /usr/local/lib/pulse-site/404.html
if [ ! -f /var/www/pulse-site/www/index.html ]; then
  echo '<!DOCTYPE html><meta charset="utf-8"><title>Pulse Labs Studio</title><p>Setting up. Back in a minute.</p>' > /var/www/pulse-site/www/index.html
  chown pulse-site:pulse-site /var/www/pulse-site/www/index.html
fi

# ---- the copier: every 2 minutes, as pulse-site, boxed in ----
cat > /etc/systemd/system/pulse-site-sync.service <<'UNIT'
[Unit]
Description=Pulse website: copy the newest pages and build files from GitHub
After=network-online.target
Wants=network-online.target
[Service]
Type=oneshot
User=pulse-site
Group=pulse-site
Environment=HOME=/var/lib/pulse-site
ExecStart=/usr/local/lib/pulse-site/pulse-site-sync.sh
Nice=10
IOSchedulingClass=idle
TimeoutStartSec=3600
MemoryHigh=600M
MemoryMax=1G
NoNewPrivileges=yes
ProtectSystem=strict
ReadWritePaths=/var/lib/pulse-site /var/www/pulse-site
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictSUIDSGID=yes
LockPersonality=yes
UNIT
cat > /etc/systemd/system/pulse-site-sync.timer <<'UNIT'
[Unit]
Description=Pulse website: copy from GitHub every 2 minutes
[Timer]
OnBootSec=1min
OnUnitInactiveSec=2min
AccuracySec=10s
[Install]
WantedBy=timers.target
UNIT

# ---- the switch-watcher: every minute, as root (it edits Caddy's site file) ----
cat > /etc/systemd/system/pulse-site-golive.service <<'UNIT'
[Unit]
Description=Pulse website: serve pulselabsstudio.com once its record points here
After=network-online.target
Wants=network-online.target
[Service]
Type=oneshot
ExecStart=/usr/local/lib/pulse-site/pulse-site-golive.sh
TimeoutStartSec=120
UNIT
cat > /etc/systemd/system/pulse-site-golive.timer <<'UNIT'
[Unit]
Description=Pulse website: check the record every minute
[Timer]
OnBootSec=45s
OnUnitInactiveSec=1min
AccuracySec=5s
[Install]
WantedBy=timers.target
UNIT

# ---- Caddy: keep the website's import line across rewrites of the main file; a little more memory for big downloads ----
install -d /etc/systemd/system/$UNIT.service.d
cat > /etc/systemd/system/$UNIT.service.d/pulse-site.conf <<'UNIT'
[Service]
# the leading dash: if this helper is ever missing or fails, Caddy (and PLS Notify with it) still starts
ExecStartPre=-/usr/local/lib/pulse-site/caddy-sites-import.sh
MemoryMax=256M
UNIT
systemctl daemon-reload

# First the site file + import line, checked before Caddy loads it (PLS Notify keeps running either way).
/usr/local/lib/pulse-site/pulse-site-golive.sh || { echo "The site file did not validate; Caddy was left as it was."; exit 1; }
systemctl is-active -q "$UNIT" || { echo "Caddy is not running after the reload!"; systemctl --no-pager --lines=15 status "$UNIT"; exit 1; }

# ---- first copy (pages + every sealed file; a few minutes) ----
systemctl enable -q pulse-site-sync.timer pulse-site-golive.timer
echo "First copy from GitHub: started $(date -u +%T)Z"
systemctl start pulse-site-sync.service || true          # oneshot: returns when the pass is done
journalctl -u pulse-site-sync.service --no-pager -n 12 -o cat | cut -c1-200
systemctl start pulse-site-sync.timer pulse-site-golive.timer

# ---- prove it ----
echo "== what is here"
echo "pages: $(find /var/www/pulse-site/www -type f -not -path '*/v/*' | wc -l) files, $(du -sh --exclude=v /var/www/pulse-site/www | cut -f1)"
echo "sealed files: $(ls /var/www/pulse-site/v/*.bin 2>/dev/null | wc -l) files, $(du -sh /var/www/pulse-site/v | cut -f1)"
echo "published commit: $(cat /var/lib/pulse-site/state/published 2>/dev/null | cut -c1-7) at $(cat /var/lib/pulse-site/state/published-at 2>/dev/null)"
echo "GitHub hourly allowance left: $(cat /var/lib/pulse-site/state/rate-left 2>/dev/null)"
df -h / | tail -1
echo "== test address (real certificate; up to a minute the first time)"
for i in $(seq 1 30); do curl -fsS --max-time 5 -o /dev/null "https://$TEST/" 2>/dev/null && break; sleep 3; done
curl -sS --max-time 10 -o /dev/null -w "https://$TEST/ -> %{http_code}, certificate ok: %{ssl_verify_result} (0 = yes)\n" "https://$TEST/" || true
curl -sS --max-time 10 -o /dev/null -w "http://$TEST/ -> %{http_code} %{redirect_url}\n" "http://$TEST/" || true
curl -sS --max-time 10 -o /dev/null -w "PLS Notify still answers: %{http_code}\n" "https://notify.$(echo "$IP" | tr . -).sslip.io/v1/health" || true
systemctl --no-pager --lines=0 status $UNIT pulse-site-sync.timer pulse-site-golive.timer 2>&1 | grep -E "●|Active|Memory" || true
tail -3 /var/lib/pulse-site-root/golive.log 2>/dev/null || true
echo "PULSE SITE IS UP ON THIS SERVER: https://$TEST"
