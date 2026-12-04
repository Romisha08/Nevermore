@echo off
rem Temporary: re-verify the Morrow files only (no copying).
cd /d "%~dp0..\.."
call node .verify\morrow\verify-files.mjs > .verify\morrow\verify-files.log 2>&1
>> .verify\morrow\verify-files.log echo EXIT_CODE=%ERRORLEVEL%
