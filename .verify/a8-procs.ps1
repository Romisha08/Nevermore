# Lists (does not stop) processes started by the Spec 04 A8 scripts, and any vitest runs.
$p = Get-CimInstance Win32_Process | Where-Object { ($_.CommandLine -like '*edge-a8-*' -and $_.CommandLine -notlike '*--type=*') -or $_.CommandLine -like '*a8-gates*' -or $_.CommandLine -like '*vitest*' -or $_.CommandLine -like '*crypt-*' }
"count=$(@($p).Count)" | Out-File -Encoding ascii "$PSScriptRoot\a8-procs.txt"
$p | ForEach-Object { "$($_.ProcessId) $($_.Name) $($_.CommandLine)" } | Out-File -Append -Encoding ascii "$PSScriptRoot\a8-procs.txt"
