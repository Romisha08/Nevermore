@echo off
rem Temporary: list esbuild/node processes with their paths, read-only.
cd /d "%~dp0.."
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='esbuild.exe' or Name='node.exe'\" | Select-Object ProcessId,ParentProcessId,ExecutablePath,CommandLine | Format-List" > .verify\diag-lock2.txt 2>&1
>> .verify\diag-lock2.txt echo STEP_DONE
