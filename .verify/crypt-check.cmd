@echo off
rem Tasks 4.5s to 4.5c: standard check, each command separately.
cd /d "%~dp0.."
if exist .verify\crypt-check.status del .verify\crypt-check.status
call npm run lint > .verify\crypt-check-lint.log 2>&1
echo lint EXIT=%ERRORLEVEL% >> .verify\crypt-check.status
call npx tsc -b > .verify\crypt-check-tsc.log 2>&1
echo tsc EXIT=%ERRORLEVEL% >> .verify\crypt-check.status
call npm test > .verify\crypt-check-test.log 2>&1
echo test EXIT=%ERRORLEVEL% >> .verify\crypt-check.status
call npm run build > .verify\crypt-check-build.log 2>&1
echo build EXIT=%ERRORLEVEL% >> .verify\crypt-check.status
node .verify\spec04-protected-check.mjs > .verify\crypt-check-protect.log 2>&1
echo protect EXIT=%ERRORLEVEL% >> .verify\crypt-check.status
echo done >> .verify\crypt-check.status
