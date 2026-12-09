<#
.SYNOPSIS
  Trim the private downloads to the newest N builds per app and platform (default 3: the newest and the 2 before it).

  Owner, 2026-11-24: "the site only needs the newest edition of each app plus about 2 previous ones".
  Owner, 2026-12-08 6:57 PM ET: "trim it." (the published site had grown to 2.2 GB, 1.66 GB of it old builds;
  GitHub's hosting limit is 1 GB).

  What it does, on the machine that holds the vault key (Snow White):
    1. Reads the sealed list (vault/vault.json) straight from GitHub and opens it with the vault key.
    2. For every app and platform keeps the newest N files. Older ones become "history only": their entry, changelog
       and farm Release link stay on the page, the file leaves the site. Music sets keep every song. Lab tools,
       icons and screen pictures are never touched.
    3. Saves the list FIRST (one atomic write: if anything else changed the list meanwhile, GitHub refuses the write
       and this starts over), then removes the files nothing points to any more.
    4. Also removes leftovers: sealed files older than a day that the list does not mention at all (failed uploads).
  Nothing is lost: every build is still on its farm GitHub Release.

      powershell -NoProfile -ExecutionPolicy Bypass -File <site>\tools\Trim-Vault.ps1 -DryRun    # shows only
      powershell -NoProfile -ExecutionPolicy Bypass -File <site>\tools\Trim-Vault.ps1            # trims

  It never uses the watcher's folder (C:\PulseLabs\pulselabsstudio-site), so it cannot leave that copy half-updated.
  It waits for a quiet moment between two runs of the "Pulse Labs Site Watcher" task before it writes.
#>
param(
  [int]$Keep = 3,
  [string]$KeyPath,
  [string]$Repo = 'jstetson-bit/pulselabsstudio-site',
  [switch]$DryRun,
  [switch]$KeepLeftovers,          # leave files the list never mentions
  [int]$LeftoverHours = 24,        # a leftover younger than this may be an upload still on its way: left alone
  [switch]$NoWait,                 # do not wait for the watcher's quiet moment (tests)
  [string]$Gh                      # path to gh (tests)
)
$ErrorActionPreference = 'Continue'   # native commands are checked by exit code; Stop + stderr breaks Windows PowerShell 5.1
. (Join-Path $PSScriptRoot 'PlsVault.ps1')
if (-not $KeyPath) { $KeyPath = Get-PlsDefaultKeyPath }
if ($Keep -lt 1) { throw 'Keep must be at least 1.' }

function Say($m) { Write-Output "[trim] $m" }
if (-not $Gh) { $Gh = (Get-Command gh -ErrorAction SilentlyContinue).Source }
if (-not $Gh) { $Gh = @("$env:ProgramFiles\GitHub CLI\gh.exe", "$env:LOCALAPPDATA\Programs\GitHub CLI\gh.exe") | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1 }
if (-not $Gh) { throw 'gh (GitHub CLI) not found on this machine.' }

# ConvertFrom-Json in PowerShell 6+ turns date-looking text into date objects, which would rewrite every date in the
# list in another format. Windows PowerShell 5.1 (what the farm runs) leaves them as text; 7.5+ can be told to.
$script:JsonArgs = @{}
if ($PSVersionTable.PSVersion.Major -ge 6) {
  if ((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')) { $script:JsonArgs = @{ DateKind = 'String' } }
  elseif (-not $DryRun) { throw 'Run this in Windows PowerShell 5.1 or PowerShell 7.5+ (this version would rewrite the dates in the list).' }
}
function From-Json([string]$s) { $a = $script:JsonArgs; return ($s | ConvertFrom-Json @a) }

$tmp = Join-Path ([IO.Path]::GetTempPath()) ('pls-trim-' + [Guid]::NewGuid().ToString('N').Substring(0, 10))
New-Item -ItemType Directory -Force $tmp | Out-Null

# gh's output goes to a file through Start-Process: PowerShell 5.1 would re-encode a 6 MB pipe and choke on stderr.
function Invoke-Gh([string[]]$GhArgs, [string]$OutFile) {
  if (-not $OutFile) { $OutFile = Join-Path $tmp ('out-' + [Guid]::NewGuid().ToString('N').Substring(0, 8) + '.txt') }
  $err = "$OutFile.err"
  # One command line, quoted here: Start-Process joins a list with bare spaces, which would split "Accept: ..." in two.
  $line = (@($GhArgs | ForEach-Object { if ($_ -match '[\s|&<>^()]') { '"' + $_ + '"' } else { $_ } }) -join ' ')
  $p = Start-Process -FilePath $Gh -ArgumentList $line -NoNewWindow -Wait -PassThru -RedirectStandardOutput $OutFile -RedirectStandardError $err
  $p.WaitForExit()
  $errText = ''; if (Test-Path $err) { $errText = [string](Get-Content $err -Raw); Remove-Item $err -Force -ErrorAction SilentlyContinue }
  return [pscustomobject]@{ code = $p.ExitCode; file = $OutFile; err = $errText }
}
function Read-Text([string]$f) { if (Test-Path $f) { return [IO.File]::ReadAllText($f) } return '' }

function Get-RemoteVault {
  $r = Invoke-Gh @('api', "repos/$Repo/contents/vault/vault.json?ref=main", '--jq', '.sha')
  $sha = (Read-Text $r.file).Trim()
  if ($r.code -ne 0 -or $sha -notmatch '^[0-9a-f]{40}$') { throw "Could not read the list's fingerprint from GitHub. $($r.err)" }
  $f = Join-Path $tmp "vault-$sha.json"
  $r = Invoke-Gh @('api', "repos/$Repo/git/blobs/$sha", '-H', 'Accept: application/vnd.github.raw') $f
  if ($r.code -ne 0) { throw "Could not download the list from GitHub. $($r.err)" }
  return [pscustomobject]@{ sha = $sha; vault = (From-Json (Read-Text $f)) }
}
function Get-Assets {
  $r = Invoke-Gh @('api', "repos/$Repo/releases/tags/vault", '--jq', '.id')
  $rid = (Read-Text $r.file).Trim()
  if ($r.code -ne 0 -or $rid -notmatch '^\d+$') { throw "Could not find the vault release on GitHub. $($r.err)" }
  $r = Invoke-Gh @('api', '--paginate', "repos/$Repo/releases/$rid/assets?per_page=100", '--jq', '.[] | [.name, .size, .id, .created_at] | @tsv')
  if ($r.code -ne 0) { throw "Could not list the sealed files on GitHub. $($r.err)" }
  $list = @()
  foreach ($line in ((Read-Text $r.file) -split "`n")) {
    $c = $line.Trim() -split "`t"
    if ($c.Count -lt 4 -or $c[0] -notmatch '^[0-9a-f]{20}\.bin$') { continue }
    $list += [pscustomobject]@{ name = $c[0]; size = [long]$c[1]; id = $c[2]; created = [datetime]::Parse($c[3], [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::AdjustToUniversal) }
  }
  return ,$list
}

# Between two runs of the site watcher (every 2 minutes) there is a quiet stretch; write the list there.
function Wait-Quiet {
  if ($NoWait -or -not (Get-Command Get-ScheduledTask -ErrorAction SilentlyContinue)) { return }
  $name = 'Pulse Labs Site Watcher'
  for ($i = 0; $i -lt 90; $i++) {
    $t = Get-ScheduledTask -TaskName $name -ErrorAction SilentlyContinue
    if (-not $t) { return }
    $info = Get-ScheduledTaskInfo -TaskName $name -ErrorAction SilentlyContinue
    $next = $(if ($info -and $info.NextRunTime) { ($info.NextRunTime - (Get-Date)).TotalSeconds } else { 999 })
    if ([string]$t.State -ne 'Running' -and $next -gt 45) { return }
    Start-Sleep -Seconds 4
  }
  Say 'The site watcher never went quiet in 6 minutes; going ahead (GitHub still refuses a clashing write).'
}

$mk = Get-PlsMasterKey $KeyPath
$blobRx = [regex]'[0-9a-f]{20}\.bin'
$result = $null

try {
  for ($try = 1; $try -le 5 -and -not $result; $try++) {
    Wait-Quiet
    $remote = Get-RemoteVault
    $vault = $remote.vault
    $man = From-Json ([Text.Encoding]::UTF8.GetString((Unprotect-PlsBytes $mk ([Convert]::FromBase64String($vault.manifest)))))
    $products = @($man.products | Where-Object { $_ })
    if ($products.Count -eq 0) { throw 'The list opened but holds no apps. Stopping: nothing is removed from an empty list.' }

    $retire = New-Object 'Collections.Generic.HashSet[string]'
    $lines = New-Object Collections.ArrayList
    $apps = 0
    foreach ($p in $products) {
      # same order the watcher uses: newest first by when the farm released it
      $all = @($p.downloads | Where-Object { $_ } | Sort-Object { [string]$_.releasedAt } -Descending)
      $touched = $false
      foreach ($pl in @($all | ForEach-Object { [string]$_.platform } | Select-Object -Unique)) {
        $lim = $(if ($pl -eq 'music') { [Math]::Max($Keep, 200) } else { $Keep })   # a music set is one piece of work: every song stays
        $i = 0
        foreach ($d in @($all | Where-Object { [string]$_.platform -eq $pl })) {
          if (-not $d.b) { continue }          # already history only
          $i++
          if ($i -le $lim) { continue }
          [void]$retire.Add([string]$d.b)
          [void]$lines.Add(("{0} | {1} | {2} | {3:N0} MB" -f $p.name, $pl, $d.version, ([long]$d.size / 1MB)))
          $d.b = $null; $d.k = $null
          if ($d.PSObject.Properties['archived']) { $d.archived = $true } else { $d | Add-Member -NotePropertyName archived -NotePropertyValue $true }
          $touched = $true
        }
      }
      if ($touched) { $apps++ }
    }

    # Everything the trimmed list still points to, wherever it is (apps, pictures, Lab tools, anything added later).
    $newJson = $man | ConvertTo-Json -Depth 10 -Compress
    $keepSet = New-Object 'Collections.Generic.HashSet[string]'
    foreach ($m in $blobRx.Matches($newJson)) { [void]$keepSet.Add($m.Value) }
    if ($keepSet.Count -eq 0) { throw 'The trimmed list points to no files at all. Stopping: that cannot be right.' }
    foreach ($b in @($retire)) { if ($keepSet.Contains($b)) { [void]$retire.Remove($b) } }   # a file still used somewhere else stays

    $assets = Get-Assets
    if ($assets.Count -eq 0) { throw 'GitHub listed no sealed files. Stopping.' }
    $byName = @{}; foreach ($a in $assets) { $byName[$a.name] = $a }
    $cut = (Get-Date).ToUniversalTime().AddHours(-$LeftoverHours)
    $left = @($assets | Where-Object { -not $keepSet.Contains($_.name) -and -not $retire.Contains($_.name) })
    $leftOld = @($left | Where-Object { $_.created -lt $cut })
    $missing = @($keepSet | Where-Object { -not $byName.ContainsKey($_) })

    $before = ($assets | Measure-Object size -Sum).Sum
    $cutBuilds = (@($retire | Where-Object { $byName.ContainsKey($_) } | ForEach-Object { $byName[$_].size }) | Measure-Object -Sum).Sum
    $cutLeft = ($leftOld | Measure-Object size -Sum).Sum
    Say ("On the site now: {0} sealed files, {1:N0} MB." -f $assets.Count, ($before / 1MB))
    Say ("Old builds to take off: {0} files in {1} apps, {2:N0} MB (newest {3} per app and platform stay; music and Lab untouched)." -f $retire.Count, $apps, ($cutBuilds / 1MB), $Keep)
    Say ("Leftovers the list never mentions: {0} files; {1} older than {2} h, {3:N0} MB{4}." -f $left.Count, $leftOld.Count, $LeftoverHours, ($cutLeft / 1MB), $(if ($KeepLeftovers) { ' (kept: -KeepLeftovers)' } else { ' to remove' }))
    if ($missing.Count) { Say ("Note: the list points to {0} file(s) GitHub does not have (already broken before this run): {1}" -f $missing.Count, (($missing | Select-Object -First 5) -join ', ')) }
    $after = $before - $cutBuilds - $(if ($KeepLeftovers) { 0 } else { $cutLeft })
    Say ("After: about {0:N0} MB." -f ($after / 1MB))
    foreach ($l in ($lines | Sort-Object)) { Say "  off: $l" }

    if ($DryRun) { $result = ("DRY RUN: would take off {0} old builds ({1:N0} MB) and {2} leftovers ({3:N0} MB); {4:N0} MB -> about {5:N0} MB. Nothing changed." -f $retire.Count, ($cutBuilds / 1MB), $(if ($KeepLeftovers) { 0 } else { $leftOld.Count }), $(if ($KeepLeftovers) { 0 } else { $cutLeft / 1MB }), ($before / 1MB), ($after / 1MB)); break }

    $remove = New-Object Collections.ArrayList
    foreach ($b in $retire) { if ($byName.ContainsKey($b)) { [void]$remove.Add($byName[$b]) } }
    if (-not $KeepLeftovers) { foreach ($a in $leftOld) { [void]$remove.Add($a) } }
    if ($remove.Count -eq 0) { $result = 'Nothing to trim: every app is already at its newest ' + $Keep + '.'; break }

    if ($retire.Count -gt 0) {
      # the list first, so the page never points at a file that is gone
      $man | Add-Member -Force -NotePropertyName updated -NotePropertyValue (Get-Date).ToString('yyyy-MM-dd')
      Set-PlsManifest $vault $mk $man
      $fileText = $vault | ConvertTo-Json -Depth 6
      $body = [pscustomobject]@{
        message = "Vault: trim to the newest $Keep per app and platform (owner, 2026-12-08)"
        content = [Convert]::ToBase64String((New-Object Text.UTF8Encoding $false).GetBytes($fileText))
        sha     = $remote.sha
        branch  = 'main'
      } | ConvertTo-Json -Compress
      $bodyFile = Join-Path $tmp 'put.json'
      [IO.File]::WriteAllText($bodyFile, $body, (New-Object Text.UTF8Encoding $false))
      $r = Invoke-Gh @('api', '-X', 'PUT', "repos/$Repo/contents/vault/vault.json", '--input', $bodyFile, '--jq', '.commit.sha')
      if ($r.code -ne 0) {
        Say ("The list changed on GitHub while this was working (try {0} of 5); starting over. Nothing was removed." -f $try)
        Start-Sleep -Seconds 20
        continue
      }
      $commit = (Read-Text $r.file).Trim()
      Say "List saved (commit $($commit.Substring(0, [Math]::Min(7, $commit.Length))))."
      # read it back before removing anything
      $check = Get-RemoteVault
      $back = From-Json ([Text.Encoding]::UTF8.GetString((Unprotect-PlsBytes $mk ([Convert]::FromBase64String($check.vault.manifest)))))
      if (@($back.products | Where-Object { $_ }).Count -ne $products.Count) { throw 'The saved list does not read back with the same apps. Stopping before any file is removed.' }
      $backJson = $back | ConvertTo-Json -Depth 10 -Compress
      $still = New-Object 'Collections.Generic.HashSet[string]'; foreach ($m in $blobRx.Matches($backJson)) { [void]$still.Add($m.Value) }
      $remove = @($remove | Where-Object { -not $still.Contains($_.name) })   # never remove a file the live list points to
    }

    $n = 0; $freed = 0
    foreach ($a in $remove) {
      $r = Invoke-Gh @('api', '-X', 'DELETE', "repos/$Repo/releases/assets/$($a.id)")
      if ($r.code -eq 0) { $n++; $freed += $a.size }
    }
    $now = Get-Assets
    $nowSize = ($now | Measure-Object size -Sum).Sum
    $result = ("trimmed: took off {0} files ({1:N0} MB). Downloads were {2:N0} MB in {3} files, now {4:N0} MB in {5} files. Newest {6} per app and platform kept." -f $n, ($freed / 1MB), ($before / 1MB), $assets.Count, ($nowSize / 1MB), $now.Count, $Keep)
    if ($n -lt $remove.Count) { $result += (" {0} file(s) could not be removed; run it again." -f ($remove.Count - $n)) }
  }
  if (-not $result) { throw 'The list kept changing for 5 tries. Nothing was removed. Run it again in a few minutes.' }
  Say $result
  Write-Output "RESULT: $result"
}
catch {
  Write-Output "RESULT: FAILED: $($_.Exception.Message)"
  exit 1
}
finally { Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue }
