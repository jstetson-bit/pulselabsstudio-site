# PLS Scale on the Pulse server (branch scale-20261120)

Files for the droplet installer only (not part of the web site; GitHub Pages serves `main`).
- `install.sh` — run as root in the droplet's Web Console (one line below); run again to update.
- `pls-scale-server`, `pls-scale` — Linux x64 builds of PLS Scale v0.20.0 (release pls-scale-v0.20.0-vc33) (source: gundam-farm-note20, branch pls-scale-20261117).
  SHA-256: pls-scale-server 994e9186a852e0ba291d6a8d392e5aa0c2aa83e60ef3e22133f3a3f3aec761ce · pls-scale 22457cdbd937c7b525e805cb02a3385d0f65e2b4402e85ba25554e6b2da19bcd

```
curl -fsSL https://raw.githubusercontent.com/jstetson-bit/pulselabsstudio-site/scale-20261120/tools/scale/install.sh | sh
```
