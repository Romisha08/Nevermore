@echo off
cd /d C:\Users\romis\nevermore
call npm run build > .verify\pa1-build.log 2>&1
echo build %ERRORLEVEL% > .verify\pa1-build-shots.status
call node scripts\check-realm-budget.mjs > .verify\pa1-budget.log 2>&1
echo budget %ERRORLEVEL% >> .verify\pa1-build-shots.status
call node .verify\pa1-shots.mjs > .verify\pa1-shots.log 2>&1
echo shots %ERRORLEVEL% >> .verify\pa1-build-shots.status
echo done >> .verify\pa1-build-shots.status
