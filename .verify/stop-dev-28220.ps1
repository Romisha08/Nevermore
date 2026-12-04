# Stops the owner-approved Vite dev server (PID 28220) and its esbuild helper, then confirms both have exited
# and that esbuild.exe is no longer locked.
$target = Get-CimInstance Win32_Process -Filter "ProcessId=28220"
if ($target) {
  "found 28220: {0}" -f $target.CommandLine
  $children = Get-CimInstance Win32_Process | Where-Object { $_.ParentProcessId -eq 28220 }
  foreach ($c in $children) { "child {0} {1}" -f $c.ProcessId, $c.Name; Stop-Process -Id $c.ProcessId -Force -ErrorAction SilentlyContinue }
  Stop-Process -Id 28220 -Force -ErrorAction SilentlyContinue
  # The cmd.exe wrapper that ran `npm run dev`.
  $parent = Get-CimInstance Win32_Process -Filter "ProcessId=12360"
  if ($parent -and $parent.CommandLine -match '/c vite') { "parent 12360 (cmd /c vite)"; Stop-Process -Id 12360 -Force -ErrorAction SilentlyContinue }
} else { "28220 not running" }
Start-Sleep -Seconds 2
$left = Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('node.exe', 'esbuild.exe') -and $_.CommandLine -and $_.CommandLine.ToLower().Contains('c:\users\romis\nevermore') }
"project node/esbuild processes still running: {0}" -f @($left).Count
foreach ($p in $left) { "  {0} {1} {2}" -f $p.ProcessId, $p.Name, $p.CommandLine }
"28220 alive: {0}" -f [bool](Get-Process -Id 28220 -ErrorAction SilentlyContinue)
$exe = 'node_modules\@esbuild\win32-x64\esbuild.exe'
if (Test-Path $exe) {
  try { $s = [System.IO.File]::Open($exe, 'Open', 'ReadWrite', 'None'); $s.Close(); "esbuild.exe: present, not locked" } catch { "esbuild.exe: STILL LOCKED - $($_.Exception.Message)" }
} else { "esbuild.exe: not present (removed by the earlier npm ci), so no lock" }
