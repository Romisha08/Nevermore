@echo off
cd /d C:\Users\romis\nevermore
call npm run audio:placeholders > .verify\pa1-audio.log 2>&1
echo exit %ERRORLEVEL% > .verify\pa1-audio.status
