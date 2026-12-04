@echo off
rem Temporary: run crop-detail.mjs with its own log and exit code (the inline call left no log).
cd /d "%~dp0.."
> .verify\run-crop-detail-status.txt echo start
call node .verify\crop-detail.mjs > .verify\crop-detail.log 2>&1
>> .verify\crop-detail.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\run-crop-detail-status.txt echo STEP_DONE
