# PLS Scale on the Pulse server (branch scale-20261120)

Files for the droplet installer only (not part of the web site; GitHub Pages serves `main`).
- `install.sh` — run as root in the droplet's Web Console (one line below); run again to update.
- `pls-scale-server`, `pls-scale` — Linux x64 builds of PLS Scale v0.16.0 (release pls-scale-v0.16.0-vc27) (source: gundam-farm-note20, branch pls-scale-20261117).
  SHA-256: pls-scale-server 9f26ce2f463a0aed183bf69a91f1a1419a044008aa677c67919c317d74c0876c · pls-scale d5a7f3c9d169b7534392237112e546b05970b172c6011e5abc857584eb8b607d

```
curl -fsSL https://raw.githubusercontent.com/jstetson-bit/pulselabsstudio-site/scale-20261120/tools/scale/install.sh | sh
```
