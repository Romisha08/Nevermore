# Lists every node, esbuild, cmd or tsc process whose command line mentions this project (read-only).
$root = 'c:\users\romis\nevermore'
$p = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.ToLower().Contains($root) -and $_.CommandLine -notmatch 'list-project-procs' }
foreach ($x in $p) { "{0}  {1}  parent {2}  {3}" -f $x.ProcessId, $x.Name, $x.ParentProcessId, $x.CommandLine }
"count: {0}" -f @($p).Count
