@echo off
cd /d C:\Users\romis\nevermore
call node .verify\crypt-hub-shot.mjs 1366 768 > .verify\c42-shot-1366.log 2>&1
echo shot1366 %ERRORLEVEL% > .verify\c42-shot2.status
call node .verify\crypt-hub-shot.mjs 1920 1080 > .verify\c42-shot-1920.log 2>&1
echo shot1920 %ERRORLEVEL% >> .verify\c42-shot2.status
echo done >> .verify\c42-shot2.status
