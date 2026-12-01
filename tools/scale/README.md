# PLS Scale on the Pulse server (branch scale-20261120)

Files for the droplet installer only (not part of the web site; GitHub Pages serves `main`).
- `install.sh` — run as root in the droplet's Web Console (one line below); run again to update.
- `pls-scale-server`, `pls-scale` — Linux x64 builds of PLS Scale v0.15.0 (release pls-scale-v0.15.0-vc26) (source: gundam-farm-note20, branch pls-scale-20261117).
  SHA-256: pls-scale-server 89026d604030447c31a52ebb8efbdb71319872c387af730d5cbdbc0da71d6c22 · pls-scale 7928fef2fb2372f409ef7ee15bf7137d90da67c2d9f411d099cb3b82ec0b3e40

```
curl -fsSL https://raw.githubusercontent.com/jstetson-bit/pulselabsstudio-site/scale-20261120/tools/scale/install.sh | sh
```
