@echo off
cd /d C:\Users\romis\nevermore
call npm run audio:placeholders > .verify\p6-audio.log 2>&1
echo exit %ERRORLEVEL% >> .verify\p6-audio.log
