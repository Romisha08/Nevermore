@echo off
rem Temporary: stop the leftover "npx tsc -b" (PID 7536) from the aborted F3 run, then report what is left.
cd /d "%~dp0.."
> .verify\stop-tsc.txt echo start %TIME%
taskkill /PID 7536 /T /F >> .verify\stop-tsc.txt 2>&1
>> .verify\stop-tsc.txt echo --- remaining node/esbuild/cmd-running-verify processes
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='esbuild.exe' or Name='node.exe'\" | Select-Object ProcessId,CommandLine | Format-Table -AutoSize -Wrap | Out-String -Width 300" >> .verify\stop-tsc.txt 2>&1
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='cmd.exe'\" | Where-Object { $_.CommandLine -like '*verify-f3*' } | Select-Object ProcessId,CommandLine | Format-Table -AutoSize -Wrap | Out-String -Width 300" >> .verify\stop-tsc.txt 2>&1
>> .verify\stop-tsc.txt echo --- f3 logs so far
type .verify\f3-status.txt >> .verify\stop-tsc.txt
type .verify\f3-lint.log >> .verify\stop-tsc.txt 2>&1
type .verify\f3-tsc.log >> .verify\stop-tsc.txt 2>&1
>> .verify\stop-tsc.txt echo STEP_DONE
