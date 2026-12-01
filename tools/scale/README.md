# PLS Scale on the Pulse server (branch scale-20261120)

Files for the droplet installer only (not part of the web site; GitHub Pages serves `main`).
- `install.sh` — run as root in the droplet's Web Console (one line below); run again to update.
- `pls-scale-server`, `pls-scale` — Linux x64 builds of PLS Scale v0.19.0 (release pls-scale-v0.19.0-vc30) (source: gundam-farm-note20, branch pls-scale-20261117).
  SHA-256: pls-scale-server 9121361938e71c647888dc299e4be06a98e9b95b6ec4c8abdd3e0259a88b1c3c · pls-scale bf9db3fe010785f5697697407df466dac609ace9ef5391389dd34311dc7007c4

```
curl -fsSL https://raw.githubusercontent.com/jstetson-bit/pulselabsstudio-site/scale-20261120/tools/scale/install.sh | sh
```
