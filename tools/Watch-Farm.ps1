<#
  Watch-Farm.ps1 — the "Farm" page on the private downloads site. Token-free.
  Owner, 2026-12-02: "a monitoring page on our website so I can click it to see the current status of what machine is
  doing what, whether it's connected, how long it's been up, its uptime, how many jobs it's queued, what it's done, the
  histories of it, and its stats."

  Every 10 minutes (run-hidden.vbs runs it after the other watchers) it reads the farm's HQ Feed branch
  (gundam-farm-note20 hq-feed): each machine's heartbeat (machines/<M>.json: time, uptime, hardware, disks, alerts) and
  the guest list (queue/board.json: running, waiting, done today), builds one small "farm" record and seals it into the
  vault manifest like everything else on the page. Nothing here runs on the machines themselves.
#>
[CmdletBinding()]
param(
  [string]$FarmRepo = 'jstetson-bit/gundam-farm-note20',
  [string]$Branch = 'hq-feed',
  [int]$EveryMinutes = 10,
  [int]$FreshMinutes = 75,   # heartbeats post on any change and at least hourly when nothing changes (owner 2026-12-08: machines showed Offline while working)
  [string]$StatePath = $(if ($env:PLS_FARM_STATE) { $env:PLS_FARM_STATE } else { 'C:\PulseLabs\farm-state.txt' }),
  [string]$LogPath = $(if ($env:PLS_WATCH_LOG) { $env:PLS_WATCH_LOG } else { 'C:\PulseLabs\logs\watcher.log' }),
  [string]$KeyPath, [string]$RepoPath, [string]$DumpPath, [switch]$Force, [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\PlsVault.ps1"; . "$PSScriptRoot\PlsSite.ps1"
if (-not $KeyPath) { $KeyPath = Get-PlsDefaultKeyPath }
if (-not $RepoPath) { $RepoPath = Get-PlsDefaultRepoPath }
function Log($m) { $l = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss') + '  farm: ' + $m; Add-Content -Path $LogPath -Value $l; Write-Host $l }
function P($o, [string]$n, $d = $null) { if ($null -ne $o -and $o.PSObject.Properties[$n] -and $null -ne $o.$n) { return $o.$n } return $d }
function Gh-Json([string]$path) {
  # Windows PowerShell 5.1: a native program's stderr stops the run under 'Stop', and it strips double quotes inside
  # native arguments, so no --jq here; parse in PowerShell, assign first, then return (a piped array would not unroll).
  $ErrorActionPreference = 'Continue'
  $raw = (& gh api $path 2>$null) -join "`n"
  if ($LASTEXITCODE -ne 0 -or -not $raw) { return $null }
  $o = $raw | ConvertFrom-Json
  return ,$o
}
function Gh-FileJson([string]$path) {
  $c = Gh-Json "repos/$FarmRepo/contents/$($path)?ref=$Branch"
  if (-not $c -or -not $c.content) { return $null }
  $txt = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String(($c.content -replace '\s', '')))
  $o = $txt | ConvertFrom-Json
  return ,$o
}
# Same display names as the farm board (FarmQueue.Common.ps1 $FqDisplay); old heartbeat names fold into the live one.
$Display = @{ 'SYSTEMF0RMULA' = 'Snow White'; 'SnowWhite' = 'Snow White'; 'ZAKUIIZER01' = 'Zaku 2'; 'ZakuII' = 'Zaku 2'
  'RTZERO1' = 'RT0'; 'SYSTEMZER0E1' = 'E1'; 'ZEROGUNDAM01' = 'Gundam' }
function Disp([string]$m) { if ($Display.ContainsKey($m)) { return $Display[$m] } return $m }

New-Item -ItemType Directory -Force (Split-Path $LogPath) | Out-Null
if (-not $Force -and (Test-Path $StatePath) -and ((Get-Date) - (Get-Item $StatePath).LastWriteTime).TotalMinutes -lt $EveryMinutes) { return }
try {
  $now = Get-Date
  $board = Gh-FileJson 'queue/board.json'
  $running = @(); $waiting = @(); $done = @()
  if ($board) { $running = @(P $board 'running' @()); $waiting = @(P $board 'waiting' @()); $done = @(P $board 'done_today' @()) }

  $list = Gh-Json "repos/$FarmRepo/contents/machines?ref=$Branch"
  $machines = @()
  foreach ($f in @($list)) {
    if (-not $f -or [string]$f.name -notlike '*.json') { continue }
    $hb = Gh-FileJson ('machines/' + $f.name)
    if (-not $hb) { continue }
    $name = [string](P $hb 'machine' ([IO.Path]::GetFileNameWithoutExtension($f.name)))
    $at = P $hb 'time'; $age = $null; if ($at) { try { $age = ($now - [datetime]$at).TotalMinutes } catch { } }
    $hw = P $hb 'hardware'
    $gpus = @(@(P $hw 'gpus' @()) | Where-Object { $_ -and [string]$_.name -notmatch 'Virtual|Parsec|Basic Display|Remote' } | ForEach-Object { [string]$_.name })
    $disks = @(@(P $hb 'disks' @()) | Where-Object { $_ } | ForEach-Object { [pscustomobject]@{ drive = [string](P $_ 'drive' '?'); freeGB = (P $_ 'freeGB'); sizeGB = (P $_ 'sizeGB') } })
    $alerts = @(@(P $hb 'alerts' @()) | Where-Object { $_ } | ForEach-Object { ([string](P $_ 'task' '') + ': ' + [string](P $_ 'alert' '')).Trim(': ') })
    $cleanup = P $hb 'cleanup'
    $mine = { param($t) $m = [string](P $t 'machine'); $m -eq $name -or ($Display.ContainsKey($m) -and (Disp $m) -eq (Disp $name)) }
    $jobs = @($running | Where-Object { & $mine $_ } | ForEach-Object { [pscustomobject]@{ project = [string]$_.project; what = [string]$_.what; started = [string](P $_ 'started'); est = (P $_ 'est_minutes'); step = [string](P $_ 'step' ''); stuck = [bool](P $_ 'stuck' $false) } })
    $hist = @($done | Where-Object { & $mine $_ } | Select-Object -First 25 | ForEach-Object { [pscustomobject]@{ project = [string]$_.project; what = [string]$_.what; state = [string]$_.state; started = [string](P $_ 'started'); finished = [string](P $_ 'finished'); result = [string](P $_ 'result' '') } })
    $named = @($waiting | Where-Object { & $mine $_ }).Count
    # A machine running a job is up, whatever the heartbeat age.
    $up = (($null -ne $age -and $age -le $FreshMinutes) -or $jobs.Count -gt 0)
    $machines += [pscustomobject]@{
      machine = $name; display = (Disp $name); up = $up; heartbeatAt = [string]$at; heartbeatMinutes = $(if ($null -ne $age) { [int][math]::Round($age) } else { $null })
      state = $(if (-not $up) { 'offline' } elseif ($jobs.Count) { 'busy' } else { 'idle' })
      uptimeHours = (P $hb 'uptimeHours'); cpu = [string](P $hw 'cpu' ''); cores = (P $hw 'cores'); threads = (P $hw 'threads'); ramGB = (P $hw 'ramGB'); gpus = $gpus; os = [string](P $hw 'os' '')
      disks = $disks; alerts = $alerts; cleanupFreedGB = (P $cleanup 'freedGB'); jobs = $jobs; namedWaiting = $named; doneToday = $hist; doneCount = @($done | Where-Object { & $mine $_ }).Count
    }
  }
  # one panel per machine: the freshest heartbeat wins (old file names fold into the live machine)
  $keep = @()
  foreach ($g in @($machines | Group-Object display)) { $keep += @($g.Group | Sort-Object @{ Expression = { if ($null -eq $_.heartbeatMinutes) { [int]::MaxValue } else { $_.heartbeatMinutes } } })[0] }
  $keep = @($keep | Where-Object { $_.up -or ($null -ne $_.heartbeatMinutes -and $_.heartbeatMinutes -lt 10080) } | Sort-Object display)
  $anyRunning = @($running | Where-Object { $m = [string](P $_ 'machine'); -not ($keep | Where-Object { $_.machine -eq $m -or $_.display -eq (Disp $m) }) } | ForEach-Object { [pscustomobject]@{ machine = [string](P $_ 'machine'); project = [string]$_.project; what = [string]$_.what; started = [string](P $_ 'started'); est = (P $_ 'est_minutes') } })
  $farm = [pscustomobject]@{
    checkedAt = $now.ToUniversalTime().ToString('o'); boardWritten = [string](P $board 'written' '')
    machines = $keep; otherRunning = $anyRunning
    waitingCount = $waiting.Count
    waiting = @($waiting | Select-Object -First 15 | ForEach-Object { [pscustomobject]@{ machine = (Disp ([string](P $_ 'machine'))); project = [string]$_.project; what = [string]$_.what; checkedIn = [string](P $_ 'checked_in'); window = [string](P $_ 'window' '') } })
    boardUrl = "https://github.com/$FarmRepo/blob/$Branch/queue/BOARD.md"
  }

  if ($DumpPath) { $farm | ConvertTo-Json -Depth 8 | Set-Content -Encoding UTF8 $DumpPath; Log "dumped to $DumpPath"; return }   # check without the vault
  $mk = Get-PlsMasterKey $KeyPath
  Push-Location $RepoPath; try { git pull --ff-only -q 2>$null | Out-Null } finally { Pop-Location }
  $man = Get-PlsManifest (Read-PlsVault $RepoPath) $mk
  $strip = { param($x) if (-not $x) { return '' } ; ($x | Select-Object * -ExcludeProperty checkedAt | ConvertTo-Json -Depth 8 -Compress) }
  $old = P $man 'farm'
  # Publish when something changed, or at least once an hour so "last checked" stays honest.
  $stale = (-not $old) -or (((Get-Date) - [datetime](P $old 'checkedAt' '2000-01-01')).TotalMinutes -ge 60)
  if ($stale -or ((& $strip $old) -ne (& $strip $farm))) {
    $n = Invoke-PlsPublish -Updates @() -Farm $farm -RepoPath $RepoPath -MK $mk -Message 'Vault: farm status' -DryRun:$DryRun -Log { param($m) Log $m }
    Log ("published: {0} machine(s), {1} running, {2} waiting" -f $keep.Count, @($running).Count, $waiting.Count)
  }
  if (-not $DryRun) { Set-Content $StatePath (Get-Date).ToString('o') }
}
catch { Log "ERROR: $($_.Exception.Message)" }
