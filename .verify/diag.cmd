@echo off
rem Temporary: diagnose a capture run that wrote no screenshots.
cd /d "%~dp0.."
> .verify\diag.txt echo start %TIME%
netstat -ano | findstr ":5173" | findstr LISTENING >> .verify\diag.txt
>> .verify\diag.txt echo --- edge processes
tasklist /fi "imagename eq msedge.exe" | find /c "msedge.exe" >> .verify\diag.txt
>> .verify\diag.txt echo --- node processes
tasklist /fi "imagename eq node.exe" >> .verify\diag.txt
>> .verify\diag.txt echo --- http
curl -s -o nul -w "%%{http_code}" http://localhost:5173/.verify/harness.html >> .verify\diag.txt
>> .verify\diag.txt echo.
>> .verify\diag.txt echo STEP_DONE
