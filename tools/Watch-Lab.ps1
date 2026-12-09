<#
  Watch-Lab.ps1 — the Lab row on the private downloads page. Token-free.
  Owner, 2026-12-08: "Yes, obviously I want them locked the way the downloads list is locked. This is all internal stuff."

  Every watcher round (run-hidden.vbs) it reads tools/lab.json, fetches each tool's single-file page from its repo,
  and when the page changed (SHA-256) seals it with its own key into the vault, exactly like a build. The page is
  never served in the clear: the downloads page unlocks it in the signed-in browser and opens it there.
#>
[CmdletBinding()]
param(
  [string]$ConfigPath,
  [string]$LogPath = $(if ($env:PLS_WATCH_LOG) { $env:PLS_WATCH_LOG } else { 'C:\PulseLabs\logs\watcher.log' }),
  [string]$KeyPath, [string]$RepoPath, [switch]$Force, [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
# Windows PowerShell 5.1: $PSScriptRoot is empty inside param() defaults, so the default is set here.
if (-not $ConfigPath) { $ConfigPath = Join-Path $PSScriptRoot 'lab.json' }
. "$PSScriptRoot\PlsVault.ps1"; . "$PSScriptRoot\PlsSite.ps1"
if (-not $KeyPath) { $KeyPath = Get-PlsDefaultKeyPath }
if (-not $RepoPath) { $RepoPath = Get-PlsDefaultRepoPath }
function Log($m) { $l = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss') + '  lab: ' + $m; try { Add-Content -Path $LogPath -Value $l } catch {}; Write-Host $l }
$work = Join-Path ([IO.Path]::GetTempPath()) ('pls-lab-' + [guid]::NewGuid().ToString('n'))
try {
  $cfg = Get-Content -Raw -Encoding UTF8 $ConfigPath | ConvertFrom-Json
  New-Item -ItemType Directory -Force $work | Out-Null
  $token = (gh auth token 2>$null | Select-Object -First 1)
  # Windows PowerShell 5.1 (the farm): Invoke-WebRequest refuses a User-Agent in -Headers and may not use TLS 1.2 by default.
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $mk = Get-PlsMasterKey $KeyPath
  Push-Location $RepoPath; try { git pull --ff-only -q 2>$null | Out-Null } finally { Pop-Location }
  $man = Get-PlsManifest (Read-PlsVault $RepoPath) $mk
  $old = @(); if ($man.PSObject.Properties['lab']) { $old = @($man.lab | Where-Object { $_ }) }
  $items = @(); $changed = $false
  foreach ($t in @($cfg.tools)) {
    $file = Join-Path $work ($t.id + '.html')
    $wc = New-Object Net.WebClient
    $wc.Headers.Add('User-Agent', 'pls-farm'); $wc.Headers.Add('Accept', 'application/vnd.github.raw'); if ($token) { $wc.Headers.Add('Authorization', "Bearer $token") }
    try { $wc.DownloadFile("https://api.github.com/repos/$($t.repo)/contents/$($t.path)?ref=$($t.ref)", $file) } finally { $wc.Dispose() }
    $sha = (Get-FileHash -Algorithm SHA256 $file).Hash.ToLower()
    $ver = ''; $m = [regex]::Match([IO.File]::ReadAllText($file), 'class="ver">v([0-9][0-9.]*)'); if ($m.Success) { $ver = $m.Groups[1].Value }
    $o = $old | Where-Object { $_.id -eq $t.id } | Select-Object -First 1
    $it = @{ id = $t.id; name = $t.name; blurb = $t.blurb; version = $ver; sha = $sha; source = "$($t.repo)@$($t.ref):$($t.path)" }
    if ($Force -or -not $o -or -not $o.b -or $o.sha -ne $sha) { $it.path = $file; $changed = $true }
    elseif ($o.name -ne $t.name -or $o.blurb -ne $t.blurb) { $changed = $true }
    $items += $it
  }
  if (@($old).Count -ne @($items).Count) { $changed = $true }
  if (-not $changed) { return }
  $n = Invoke-PlsPublish -Updates @() -Lab $items -RepoPath $RepoPath -MK $mk -Message 'Vault: lab tools' -DryRun:$DryRun -Log { param($m) Log $m }
  Log ("published: {0} lab tool(s)" -f @($items).Count)
}
catch { Log "ERROR: $($_.Exception.Message)" }
finally { Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue }
