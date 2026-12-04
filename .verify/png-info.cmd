@echo off
cd /d "%~dp0.."
call node .verify\png-info.mjs src\assets\characters\morrow.png > .verify\png-info.log 2>&1
>> .verify\png-info.log echo EXIT_CODE=%ERRORLEVEL%
