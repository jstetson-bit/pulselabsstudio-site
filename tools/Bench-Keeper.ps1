# Pulse Bench Keeper v4 (HQ, 2026-11-20; v3 2026-12-01; v4 2026-12-07). Runs every minute (scheduled task "Pulse Bench Keeper"). No tokens.
# v1 only restarted the bench when the emulator wasn't running. v2 also restarts it when it is running but FROZEN:
# it asks the emulator "are you booted?" (adb, 15 s limit); 5 failed checks in a row (about 5 minutes) = frozen -> kill + restart.
# A freshly started bench gets 6 minutes to boot before it is checked. Pause file: <kit>\keeper-pause.
$kit = @('C:\PulseBench', "$env:LOCALAPPDATA\PulseBench") | Where-Object { Test-Path "$_\Start-Bench.ps1" } | Select-Object -First 1
if (-not $kit -or (Test-Path "$kit\keeper-pause")) { exit }
$log = "$kit\keeper.log"; $strikes = "$kit\keeper-strikes.txt"; $started = "$kit\keeper-started.txt"
# v4 (2026-12-07, Snow White night bench): v3 ran Start-Bench with `*>> keeper.log`; the adb server it started inherited that
# file handle and held keeper.log open for days. Every later Say/StartBench failed, so when the emulator crashed at 01:25
# during the night tests nothing restarted it and every product's night test filed "no phone or emulator answered adb".
# Now: the adb server is started detached (no redirected handles) BEFORE Start-Bench, Start-Bench writes to its own
# per-start file, and Say falls back to a dated file if keeper.log is ever locked again.
function Say($m) { $l = "$(Get-Date -f s) $m"; try { [IO.File]::AppendAllText($log, "$l`r`n") } catch { try { Add-Content "$kit\keeper-$(Get-Date -f yyyyMMdd).log" $l } catch { } } }
$sdk = @($env:ANDROID_HOME, [Environment]::GetEnvironmentVariable('ANDROID_HOME','Machine'), [Environment]::GetEnvironmentVariable('ANDROID_HOME','User'), 'C:\Android\Sdk', "$env:LOCALAPPDATA\Android\Sdk") | Where-Object { $_ -and (Test-Path "$_\platform-tools\adb.exe") } | Select-Object -First 1
function StartBench { Say 'starting bench'; Set-Content $started (Get-Date -f o); Remove-Item $strikes -ErrorAction SilentlyContinue
  # Wait on the adb CLIENT only (WaitForExit). Start-Process -Wait in PS 5.1 waits for the whole tree, i.e. the daemon
  # start-server forks, forever (live test on Snow White 2026-12-07 02:23: the keeper hung until it was killed).
  if ($sdk) { try { $a = Start-Process "$sdk\platform-tools\adb.exe" -ArgumentList 'start-server' -WindowStyle Hidden -PassThru -ErrorAction Stop; if (-not $a.WaitForExit(15000)) { Say 'adb start-server: no answer in 15 s' } } catch { Say "adb start-server: $($_.Exception.Message)" } }
  $runLog = "$kit\keeper-start-last.log"
  & powershell -NoProfile -ExecutionPolicy Bypass -File "$kit\Start-Bench.ps1" *> $runLog
  try { Say ("start-bench: " + ((Get-Content $runLog -ErrorAction Stop | Where-Object { $_ -match '\S' } | Select-Object -Last 2) -join ' | ')) } catch { } }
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
if (-not $sdk) { exit }
$out = "$env:TEMP\keeper-adb.txt"
$p = Start-Process "$sdk\platform-tools\adb.exe" -ArgumentList '-s',$serial,'shell','getprop','sys.boot_completed' -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
$ok = $false
if ($p.WaitForExit(15000)) { $ok = ((Get-Content $out -Raw) -match '1') } else { try { $p.Kill() } catch {} }
if ($ok) { Remove-Item $strikes -ErrorAction SilentlyContinue; exit }
$n = 1; if (Test-Path $strikes) { $n = [int](Get-Content $strikes -Raw) + 1 }; Set-Content $strikes $n
Say "bench not answering ($n/5)"
if ($n -ge 5) { Say 'bench FROZEN - killing and restarting'; if ($emu.Count) { foreach ($e in $emu) { Stop-Process -Id $e.ProcessId -Force -ErrorAction SilentlyContinue } } else { & "$sdk\platform-tools\adb.exe" -s $serial emu kill 2>$null | Out-Null }; Start-Sleep 5; StartBench }
