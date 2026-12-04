@echo off
cd /d C:\Users\romis\nevermore
call node .verify\crypt-hub-shot.mjs 1920 1080 > .verify\c42-prof.log 2>&1
echo prof %ERRORLEVEL% > .verify\c42-prof.status
