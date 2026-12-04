@echo off
rem Temporary: list every node/esbuild process (read-only).
cd /d "%~dp0.."
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='esbuild.exe' or Name='node.exe'\" | Select-Object ProcessId,CommandLine | Format-Table -AutoSize -Wrap | Out-String -Width 300" > .verify\proc-check.txt 2>&1
>> .verify\proc-check.txt echo STEP_DONE %TIME%
