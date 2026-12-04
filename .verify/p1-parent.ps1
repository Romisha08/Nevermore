# Read-only: shows the parent chain of the dev server that holds esbuild.exe.
$id = 15596
for ($i = 0; $i -lt 4 -and $id; $i++) {
  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$id"
  if (-not $p) { "pid $id not found"; break }
  "{0}  {1}  started {2}  {3}" -f $p.ProcessId, $p.Name, $p.CreationDate, $p.CommandLine
  $id = $p.ParentProcessId
}
