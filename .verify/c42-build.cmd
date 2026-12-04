@echo off
rem Task 4.2 budget fix: build, then the realm budget check, each separately.
cd /d "%~dp0.."
if exist .verify\c42-build.status del .verify\c42-build.status
call npm run build > .verify\c42-build.log 2>&1
echo build EXIT=%ERRORLEVEL% >> .verify\c42-build.status
node scripts\check-realm-budget.mjs > .verify\c42-budget.log 2>&1
echo budget EXIT=%ERRORLEVEL% >> .verify\c42-build.status
echo done >> .verify\c42-build.status
