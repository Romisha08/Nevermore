# Who started the remaining vite process, and what is left in node_modules after the failed npm ci.
$p = Get-CimInstance Win32_Process -Filter "ProcessId=12360"
"parent 12360: {0}  started {1}  {2}" -f $p.Name, $p.CreationDate, $p.CommandLine
$v = Get-CimInstance Win32_Process -Filter "ProcessId=28220"
"vite 28220 started {0}" -f $v.CreationDate
"node_modules entries: {0}" -f (@(Get-ChildItem node_modules -ErrorAction SilentlyContinue).Count)
"vitest present: {0}  react present: {1}  vite present: {2}" -f (Test-Path node_modules\vitest\package.json), (Test-Path node_modules\react\package.json), (Test-Path node_modules\vite\package.json)
