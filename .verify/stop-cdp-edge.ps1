# Stops only the headless Edge processes started by .verify/cdp-shoot.mjs (profile folder "edge-cdp").
$procs = Get-CimInstance Win32_Process -Filter "name='msedge.exe'" | Where-Object { $_.CommandLine -like '*\.verify\edge-cdp*' }
foreach ($p in $procs) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
"stopped $(@($procs).Count) process(es)"
