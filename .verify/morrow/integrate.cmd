@echo off
rem Temporary: copy the approved transparent Morrow into src/assets (never touches morrow.png), then verify.
cd /d "%~dp0..\.."
copy /b /y .verify\morrow\morrow-transparent.png src\assets\characters\morrow-transparent.png > .verify\morrow\copy.log 2>&1
>> .verify\morrow\copy.log echo EXIT_CODE=%ERRORLEVEL%
call node .verify\morrow\verify-files.mjs > .verify\morrow\verify-files.log 2>&1
>> .verify\morrow\verify-files.log echo EXIT_CODE=%ERRORLEVEL%
