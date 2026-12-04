# Stops only the `vite preview` server this session started, and the esbuild helper it spawned.
# Leaves any other vite process (for example a dev server the owner is running) alone.
$preview = Get-CimInstance Win32_Process -Filter "name='node.exe'" | Where-Object { $_.CommandLine -match 'vite\.js"?\s+preview' -and $_.CommandLine.ToLower().Contains('c:\users\romis\nevermore') }
foreach ($p in $preview) {
  $children = Get-CimInstance Win32_Process | Where-Object { $_.ParentProcessId -eq $p.ProcessId }
  foreach ($c in $children) { "child   {0}  {1}" -f $c.ProcessId, $c.Name; Stop-Process -Id $c.ProcessId -Force -ErrorAction SilentlyContinue }
  "preview {0}" -f $p.ProcessId
  Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
}
"stopped $(@($preview).Count) preview server(s)"
Get-CimInstance Win32_Process | Where-Object { $_.Name -in @('node.exe', 'esbuild.exe') -and $_.CommandLine -and $_.CommandLine.ToLower().Contains('c:\users\romis\nevermore') } | ForEach-Object { "still running: {0}  {1}  parent {2}  {3}" -f $_.ProcessId, $_.Name, $_.ParentProcessId, $_.CommandLine }
