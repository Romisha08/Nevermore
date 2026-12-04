@echo off
rem Temporary: stop the orphaned processes started during this session (identified in diag-lock2.txt):
rem   12792 and 936 = "npm run dev" (each with a vite node child and an esbuild.exe grandchild holding node_modules)
rem   8540          = "npx vitest" stuck at an install prompt (nothing was installed)
rem /T ends each process tree. Only these exact PIDs are targeted.
cd /d "%~dp0.."
> .verify\stop-orphans.txt echo start %TIME%
for %%P in (12792 936 8540) do (
  taskkill /PID %%P /T /F >> .verify\stop-orphans.txt 2>&1
)
rem Any vite/esbuild child left behind if its parent had already exited:
for %%P in (6636 18028 3392 23920) do (
  taskkill /PID %%P /T /F >> .verify\stop-orphans.txt 2>&1
)
>> .verify\stop-orphans.txt echo --- remaining node/esbuild processes
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='esbuild.exe' or Name='node.exe'\" | Select-Object ProcessId,CommandLine | Format-Table -AutoSize -Wrap | Out-String -Width 300" >> .verify\stop-orphans.txt 2>&1
>> .verify\stop-orphans.txt echo STEP_DONE
