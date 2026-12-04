@echo off
rem Crypt environment: focused checks (test file, tsc, lint of the realm folder).
cd /d "%~dp0.."
if exist .verify\crypt-env-check.status del .verify\crypt-env-check.status
call npx vitest --run src/realms/ClockworkCrypt > .verify\crypt-env-test.log 2>&1
echo test EXIT=%ERRORLEVEL% >> .verify\crypt-env-check.status
call npx tsc -b > .verify\crypt-env-tsc.log 2>&1
echo tsc EXIT=%ERRORLEVEL% >> .verify\crypt-env-check.status
call npx eslint src/realms/ClockworkCrypt > .verify\crypt-env-lint.log 2>&1
echo lint EXIT=%ERRORLEVEL% >> .verify\crypt-env-check.status
echo done >> .verify\crypt-env-check.status
