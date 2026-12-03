# PLS Scale on the Pulse server (branch scale-20261120)

Files for the droplet installer only (not part of the web site; GitHub Pages serves `main`).
- `install.sh` — run as root in the droplet's Web Console (one line below); run again to update.
- `pls-scale-server`, `pls-scale` — Linux x64 builds of PLS Scale v0.19.2 (release pls-scale-v0.19.2-vc32) (source: gundam-farm-note20, branch pls-scale-20261117).
  SHA-256: pls-scale-server 6af2ae3f8258e5389ee2624b9f31b87d2ae1550f44911beab63571a0e879e210 · pls-scale dcc5b4d25ef2e670aea63f7177b02fa009b999be73359cba10c228c3afda3105

```
curl -fsSL https://raw.githubusercontent.com/jstetson-bit/pulselabsstudio-site/scale-20261120/tools/scale/install.sh | sh
```
