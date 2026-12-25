# Our own server for pulselabsstudio.com

Owner, 2026-12-08: "we can host it ourselves then" · "build it there alongside GitHub on a test address, check every page
and download, then tell me the one GoDaddy record to change. Keep GitHub as the backup."

Why: the published site passed GitHub's hosting size limit (1 GB) and GitHub's free hosting is not allowed for a store.
The code, the records and the farm keep going through GitHub exactly as before; only who answers visitors changes.

## What runs on the server (New York droplet, 157.245.252.168)

| Piece | What it does |
|---|---|
| `pulse-site-sync.sh` (timer, every 2 min, user `pulse-site`) | Copies the newest pages (git) and sealed build files (the `vault` release) from GitHub. Publishes a commit only after every build file it needs is here. Removes build files GitHub retired. No tokens. |
| `tools/site/assemble.sh` | The recipe for which files are public. **After a change, and after a new kind of page, run `python3 tools/site/served.py`; once it is live, the same with `--live`.** |
| `pulse-site-golive.sh` (timer, every min, root) | Writes Caddy's site file from what GoDaddy's name servers say. The test address is always served; `pulselabsstudio.com` and `www` turn on by themselves when their records point at this server, and off again if they move back. |
| `caddy-sites-import.sh` | Keeps the website's line in Caddy's main file when the PLS Notify installer rewrites it. |
| `install.sh` | Sets all of it up; safe to run again. Run through a droplet job (farm repo, `droplet-jobs` branch). |
| `check.py` | Fetches every file through the test address and from the live site, compares byte for byte, tests how the server answers, and looks up every link in every page. |

Folders on the server: `/var/www/pulse-site/www` (pages), `/var/www/pulse-site/v` (sealed build files),
`/var/lib/pulse-site` (the repo copy and state), `/usr/local/lib/pulse-site` (these scripts), `/etc/caddy/sites/pulse-site.caddy`.
Caddy is the one that already serves PLS Notify there (ports 80/443); the website is one more site file in it.

## Addresses
- Test: `https://site.157-245-252-168.sslip.io` (real certificate; sslip.io answers any such name with that address).
- Live: `pulselabsstudio.com` once its A record at GoDaddy is `157.245.252.168` (and only that).

## Going live / going back
Going live is one change at GoDaddy (DNS for the domain is there): the `@` A records. Today there are four, all GitHub's
(185.199.108.153, .109.153, .110.153, .111.153). Replace them with one: `157.245.252.168`. Within about a minute the server
sees it, adds the name and gets its certificate. `www` can follow (CNAME `www` -> `pulselabsstudio.com`), or stay on GitHub,
which keeps redirecting it to the main address.
Going back is the same change in reverse (the four GitHub addresses). GitHub's copy keeps deploying the whole time.
Records are kept for an hour by other networks (TTL 3600), so a change takes up to an hour to reach everyone; both copies
serve the same site meanwhile.

## State (2026-12-08, 7:45 PM ET)
Installed and checked on New York; mirrors GitHub every 2 minutes; serves the test address only. Waiting on the GoDaddy
record (hq makes the change). Droplet jobs used: `2026-12-08-site-ny-recon.sh`, `-install.sh`, `-check.sh`, `-check-2.sh`
(farm repo, `droplet-jobs` branch). To run the check again: push a copy of `-check.sh` under a new name.

## Limits to know
- Listing the sealed files uses GitHub's API without a token: 60 calls an hour. The copier lists only when the sealed list
  changed and at most every 5 minutes, and waits when the allowance is nearly used. A new build therefore reaches this
  server up to about 5 minutes after it reaches GitHub. To make that instant later: let the farm's watcher send builds
  straight to the server (needs a key on the watcher machine), or give the copier a read-only token.
- Certificates come from Let's Encrypt (free), renewed by Caddy.
