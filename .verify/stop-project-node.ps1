# Stops leftover vite/esbuild processes belonging to this project only (command line inside c:\Users\romis\nevermore).
param([switch]$ListOnly)
$root = 'c:\users\romis\nevermore'
$procs = Get-CimInstance Win32_Process | Where-Object {
  ($_.Name -in @('node.exe', 'esbuild.exe')) -and $_.CommandLine -and
  $_.CommandLine.ToLower().Contains($root) -and
  ($_.CommandLine -match 'vite|esbuild') -and
  ($_.CommandLine -notmatch 'stop-project-node')
}
foreach ($p in $procs) {
  "{0}  {1}  {2}" -f $p.ProcessId, $p.Name, $p.CommandLine
  if (-not $ListOnly) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
}
"matched $(@($procs).Count) process(es)" + $(if ($ListOnly) { ' (listed only)' } else { ' (stopped)' })
