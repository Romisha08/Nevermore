@echo off
cd /d C:\Users\romis\nevermore
call npm run build > .verify\c41-build.log 2>&1
echo build %ERRORLEVEL% > .verify\c41-shot.status
call node .verify\crypt-hub-shot.mjs > .verify\c41-shot.log 2>&1
echo shot %ERRORLEVEL% >> .verify\c41-shot.status
