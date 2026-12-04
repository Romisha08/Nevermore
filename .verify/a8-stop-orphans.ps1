# Stops only processes started by the task 4.0 gate scripts: headless Edge with an "edge-a8-" profile
# and node running a8-gates.mjs. Nothing else is touched.
$edge = Get-CimInstance Win32_Process -Filter "name='msedge.exe'" | Where-Object { $_.CommandLine -like '*\.verify\edge-a8-*' }
$node = Get-CimInstance Win32_Process -Filter "name='node.exe'" | Where-Object { $_.CommandLine -like '*a8-gates.mjs*' }
foreach ($p in @($edge) + @($node)) { if ($p) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue } }
"stopped edge=$(@($edge).Count) node=$(@($node).Count)" | Out-File -Encoding ascii "$PSScriptRoot\a8-stop-orphans.txt"
