@echo off
rem Temporary: run one Morrow processing step; output to .verify\morrow\<step>.log
cd /d "%~dp0..\.."
call node .verify\morrow\%1.mjs > .verify\morrow\%1.log 2>&1
>> .verify\morrow\%1.log echo EXIT_CODE=%ERRORLEVEL%
