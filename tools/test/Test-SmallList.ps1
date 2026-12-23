<#
.SYNOPSIS
  Proves the small update list (vault/latest.json, 2026-12-23) with the real tools in a throwaway site folder and a made-up vault
  key: publishing writes and commits it, it opens with the same sign-ins, it holds only each app's newest download, a sign-in
  change reaches it, and a list that can't be written is taken away. Nothing touches the real site, its key or GitHub.
      powershell -NoProfile -ExecutionPolicy Bypass -File tools\test\Test-SmallList.ps1 [-Keep <folder>]
  -Keep leaves the made-up site in that folder (the app-side test reads it).
#>
param([string]$Keep, [string]$AppPassword = 'made-up password')
$ErrorActionPreference = 'Stop'
$tools = Split-Path -Parent $PSScriptRoot
. "$tools\PlsVault.ps1"; . "$tools\PlsSite.ps1"
$dir = Join-Path $env:TEMP "pls-smalllist-$PID"; $site = "$dir\site"; $key = "$dir\vault.key"
$bad = 0
function Check([bool]$ok, [string]$what) { Write-Output "$(if ($ok) { 'PASS' } else { 'FAIL' })  $what"; if (-not $ok) { $script:bad++ } }
New-Item -ItemType Directory -Force "$site\vault" | Out-Null
$ErrorActionPreference = 'Continue'
git init -q --bare "$dir\remote.git"; git -C $site init -q -b main; git -C $site config user.name test; git -C $site config user.email test@example.com
git -C $site remote add origin "$dir\remote.git"
$mk = Get-PlsRandom 64; [IO.File]::WriteAllText($key, [Convert]::ToBase64String($mk))
# 60 apps with 40 builds each: the newest 3 can be downloaded, the rest are history, as on the real site
$note = 'What changed in this version, in plain words. ' * 12
$apps = @(foreach ($a in 1..60) { [pscustomobject]@{ id = "app-$a"; name = "App $a"; purpose = 'x'; icon = @{ b = 'i.bin'; k = 'k' }; shots = @(); downloads = @(
  foreach ($n in 40..1) { foreach ($pl in 'android', 'windows') { if ($pl -eq 'windows' -and $a % 3) { continue }
    [pscustomobject]@{ platform = $pl; version = "1.$n.0"; file = "App-$a-v1.$n.0.$pl"; size = 1000 + $n; sha256 = "$a$n"; releasedAt = ('2026-01-{0:00}T00:00:00Z' -f [Math]::Min($n, 28)); notes = $note; archived = ($n -le 37); b = $(if ($n -gt 37) { "$pl$a-$n.bin" }); k = $(if ($n -gt 37) { 'k' }); meta = @{ big = $note } } } }) } })
$apps[4].downloads[0].b = $null                                                   # app-5: its newest build has no file, 1.39.0 is what people can get
$apps += [pscustomobject]@{ id = 'only-history'; name = 'Only history'; downloads = @([pscustomobject]@{ platform = 'android'; version = '0.1'; b = $null; k = $null }) }
$v = [pscustomobject]@{ v = 1; iter = 600000; users = [pscustomobject]@{}; manifest = '' }
Set-PlsManifest $v $mk ([pscustomobject]@{ v = 2; updated = '2026-12-23'; products = $apps }); Write-PlsVault $site $v
git -C $site add -A; git -C $site commit -q -m start; git -C $site push -q -u origin main

$null = Invoke-PlsPublish -Updates @() -RepoPath $site -MK $mk -Watcher 'made-up' -Log { param($m) Write-Output "  $m" }
$f = "$site\vault\latest.json"
Check (Test-Path $f) 'publishing writes the small list'
Check (("$(git -C $site ls-tree -r --name-only origin/main)" -match 'vault/latest.json') -and -not (git -C $site status --porcelain)) 'it is committed and pushed with the full list'
$s = Get-Content $f -Raw | ConvertFrom-Json; $m = Get-PlsManifest $s $mk
$raw = [IO.File]::ReadAllText($f)
Check ($raw -notmatch 'app-1|App 1|android1-40') 'nothing in it can be read without the key'
Check (@($m.products).Count -eq 60) "one entry per app that can be downloaded ($(@($m.products).Count) of 60; the history-only one is left out)"
$one = @($m.products | Where-Object id -eq 'app-1')[0].downloads; $three = @($m.products | Where-Object id -eq 'app-3')[0].downloads; $five = @($m.products | Where-Object id -eq 'app-5')[0].downloads
Check (@($one).Count -eq 1 -and $one[0].version -eq '1.40.0' -and $one[0].b -eq 'android1-40.bin' -and $one[0].k -and $one[0].sha256 -and $one[0].size) 'an app shows its newest build, with everything needed to fetch it'
Check (@($three).Count -eq 2 -and (@($three.platform) -join ',') -eq 'android,windows') 'an app for phone and PC shows the newest of each'
Check ($five[0].version -eq '1.39.0') 'a newest build without a file is passed over for the newest one people can get'
$big = (Get-Item "$site\vault\vault.json").Length; $small = (Get-Item $f).Length
Check ($small * 10 -lt $big) ("much smaller: {0:N0} KB against {1:N0} KB" -f ($small / 1KB), ($big / 1KB))

& "$tools\Vault-User.ps1" -Add -Name PulseUpdate -Password (ConvertTo-SecureString $AppPassword -AsPlainText -Force) -KeyPath $key -RepoPath $site -NoPush 6>$null
$u1 = (Get-Content "$site\vault\vault.json" -Raw | ConvertFrom-Json).users | ConvertTo-Json -Compress; $u2 = (Get-Content $f -Raw | ConvertFrom-Json).users | ConvertTo-Json -Compress
Check ($u1 -match 'wrap' -and $u1 -eq $u2) 'a new sign-in is in both lists'
if ($Keep) { New-Item -ItemType Directory -Force $Keep | Out-Null; Copy-Item "$site\vault" $Keep -Recurse -Force }
$r = Write-PlsLatest $site $v (Get-PlsRandom 8) $m                                # a broken key: sealing fails
Check (-not $r -and -not (Test-Path $f)) 'a small list that cannot be written is taken away, so apps never read an old one'
Remove-Item -Recurse -Force $dir -ErrorAction SilentlyContinue
Write-Output "RESULT: $(if ($bad) { "FAIL ($bad)" } else { 'PASS' })"
exit $(if ($bad) { 1 } else { 0 })
