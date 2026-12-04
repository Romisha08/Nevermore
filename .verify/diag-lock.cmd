@echo off
rem Temporary: find which processes hold esbuild.exe / node.exe, with their full paths and command lines. Read-only.
cd /d "%~dp0.."
> .verify\diag-lock.txt echo === esbuild and node processes
wmic process where "name='esbuild.exe' or name='node.exe'" get ProcessId,ParentProcessId,ExecutablePath,CommandLine /format:list >> .verify\diag-lock.txt 2>&1
>> .verify\diag-lock.txt echo === node_modules state
if exist node_modules\.bin\vitest.cmd (>> .verify\diag-lock.txt echo vitest present) else (>> .verify\diag-lock.txt echo vitest MISSING)
if exist node_modules\vite\package.json (>> .verify\diag-lock.txt echo vite present) else (>> .verify\diag-lock.txt echo vite MISSING)
if exist node_modules\react\package.json (>> .verify\diag-lock.txt echo react present) else (>> .verify\diag-lock.txt echo react MISSING)
dir /b node_modules | find /c /v "" >> .verify\diag-lock.txt
>> .verify\diag-lock.txt echo STEP_DONE
