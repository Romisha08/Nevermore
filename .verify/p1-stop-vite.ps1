# Stops exactly PID 15596 (vite) and PID 14060 (esbuild), only if they are still those processes.
$targets = @{ 15596 = 'vite\bin\vite.js'; 14060 = '@esbuild\win32-x64\esbuild.exe' }
foreach ($id in $targets.Keys) {
  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$id"
  if (-not $p) { "pid $id already gone"; continue }
  if ($p.CommandLine -and $p.CommandLine.Contains($targets[$id])) {
    Stop-Process -Id $id -Force
    "pid $id stopped ($($p.Name))"
  } else {
    "pid $id is now a different process, NOT stopped: $($p.CommandLine)"
  }
}
Start-Sleep -Seconds 2
foreach ($id in $targets.Keys) {
  if (Get-Process -Id $id -ErrorAction SilentlyContinue) { "pid $id STILL RUNNING" } else { "pid $id confirmed stopped" }
}
