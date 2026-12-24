# Pulse Bench Keeper v4 (HQ, 2026-11-20; v4 2026-12-24). Runs every minute (scheduled task "Pulse Bench Keeper"). No tokens.
# v1 only restarted the bench when the emulator wasn't running. v2 also restarts it when it is running but FROZEN:
# it asks the emulator "are you booted?" (adb, 15 s limit); 5 failed checks in a row (about 5 minutes) = frozen -> kill + restart.
# A freshly started bench gets 6 minutes to boot before it is checked. Pause file: <kit>\keeper-pause.
$kit = @('C:\PulseBench', "$env:LOCALAPPDATA\PulseBench") | Where-Object { Test-Path "$_\Start-Bench.ps1" } | Select-Object -First 1
if (-not $kit) { exit }
$log = "$kit\keeper.log"; $strikes = "$kit\keeper-strikes.txt"; $started = "$kit\keeper-started.txt"
function Say($m) { "$(Get-Date -f s) $m" | Add-Content $log }
# v4: a script that pauses the keeper writes "<name> <its process number> <time>" in the file and takes the file away when it is finished. A
# script that was ended from outside never gets there, and the phone stayed off for the rest of the night. A pause with no number in it was
# made by hand and stays until a hand takes it away.
$pause = "$kit\keeper-pause"
if (Test-Path $pause) {
  $who = "$(Get-Content $pause -Raw)".Trim(); $id = [regex]::Match($who, '^\S+ (\d+)(\s|$)').Groups[1].Value
  $p = $(if ($id) { Get-Process -Id ([int]$id) -ErrorAction SilentlyContinue })
  if (-not $id -or ($p -and $p.ProcessName -match 'powershell|pwsh')) { exit }
  Move-Item -LiteralPath $pause -Destination "$kit\keeper-pause.left-behind" -Force
  Say "awake again: the pause of '$who' was left behind, its script is gone"
}
function StartBench { Say 'starting bench'; Set-Content $started (Get-Date -f o); Remove-Item $strikes -ErrorAction SilentlyContinue
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$kit\Start-Bench.ps1" *>> $log }
# v3 (2026-12-01): the keeper watches ONLY its own phone (the pls-bench AVD on emulator-5554). v2 asked `adb shell` with no
# device named; with a second phone attached adb answered "more than one device", the keeper counted that as frozen and
# killed every emulator on the machine (RT0, 15:19 CT, a test phone mid-run). Other phones are never touched.
$avd = 'pls-bench'; $serial = 'emulator-5554'
try { $kj = Get-Content "$kit\kit.json" -Raw | ConvertFrom-Json; if ($kj.avd) { $avd = [string]$kj.avd }; if ($kj.serial) { $serial = [string]$kj.serial } } catch { }
$emu = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'qemu-system-*' -and $_.CommandLine -match ('(-avd\s+|@)' + [regex]::Escape($avd) + '(\s|"|$)') })
$anyEmu = @(Get-Process -Name 'qemu-system-*' -ErrorAction SilentlyContinue)
if (-not $anyEmu.Count) { Say 'bench was down'; StartBench; exit }
if (-not $emu.Count) {
  # some emulator is running but its command line doesn't name our AVD (some builds hide it): fall back to the serial
  # check below, and on a freeze kill only by serial (adb emu kill), never every emulator.
  $emu = @()
}
if (Test-Path $started) { $t = [datetime](Get-Content $started -Raw).Trim(); if (((Get-Date) - $t).TotalMinutes -lt 6) { exit } }
$sdk = @($env:ANDROID_HOME, [Environment]::GetEnvironmentVariable('ANDROID_HOME','Machine'), [Environment]::GetEnvironmentVariable('ANDROID_HOME','User'), 'C:\Android\Sdk', "$env:LOCALAPPDATA\Android\Sdk") | Where-Object { $_ -and (Test-Path "$_\platform-tools\adb.exe") } | Select-Object -First 1
if (-not $sdk) { exit }
$out = "$env:TEMP\keeper-adb.txt"
$p = Start-Process "$sdk\platform-tools\adb.exe" -ArgumentList '-s',$serial,'shell','getprop','sys.boot_completed' -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
$ok = $false
if ($p.WaitForExit(15000)) { $ok = ((Get-Content $out -Raw) -match '1') } else { try { $p.Kill() } catch {} }
if ($ok) { Remove-Item $strikes -ErrorAction SilentlyContinue; exit }
$n = 1; if (Test-Path $strikes) { $n = [int](Get-Content $strikes -Raw) + 1 }; Set-Content $strikes $n
Say "bench not answering ($n/5)"
if ($n -ge 5) { Say 'bench FROZEN - killing and restarting'; if ($emu.Count) { foreach ($e in $emu) { Stop-Process -Id $e.ProcessId -Force -ErrorAction SilentlyContinue } } else { & "$sdk\platform-tools\adb.exe" -s $serial emu kill 2>$null | Out-Null }; Start-Sleep 5; StartBench }
