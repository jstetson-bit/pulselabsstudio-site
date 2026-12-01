# PLS Scale on the Pulse server (branch scale-20261120)

Files for the droplet installer only (not part of the web site; GitHub Pages serves `main`).
- `install.sh` — run as root in the droplet's Web Console (one line below); run again to update.
- `pls-scale-server`, `pls-scale` — Linux x64 builds of PLS Scale v0.18.0 (release pls-scale-v0.18.0-vc29) (source: gundam-farm-note20, branch pls-scale-20261117).
  SHA-256: pls-scale-server 989be227fb56673ebfd6ed018ed991d98e432879907a2c7b561a60beedf83b5e · pls-scale 401108cecb06db76a2855faa803c6a4c3c7c6844311ef24c8f7657a1b0c2a1ca

```
curl -fsSL https://raw.githubusercontent.com/jstetson-bit/pulselabsstudio-site/scale-20261120/tools/scale/install.sh | sh
```
