@echo off
rem Crypt environment: re-run the focused checks, build the visual harness, take stills.
cd /d "%~dp0.."
if exist .verify\crypt-env-run.status del .verify\crypt-env-run.status
call npx vitest --run src/realms/ClockworkCrypt > .verify\crypt-env-test.log 2>&1
echo test EXIT=%ERRORLEVEL% >> .verify\crypt-env-run.status
call npx eslint src/realms/ClockworkCrypt > .verify\crypt-env-lint.log 2>&1
echo lint EXIT=%ERRORLEVEL% >> .verify\crypt-env-run.status
call npx tsc -b > .verify\crypt-env-tsc.log 2>&1
echo tsc EXIT=%ERRORLEVEL% >> .verify\crypt-env-run.status
call npx vite build --config .verify/crypt-env-harness/vite.config.mjs > .verify\crypt-env-build.log 2>&1
echo build EXIT=%ERRORLEVEL% >> .verify\crypt-env-run.status
node .verify\crypt-env-shots.mjs > .verify\crypt-env-shots.log 2>&1
echo shots EXIT=%ERRORLEVEL% >> .verify\crypt-env-run.status
echo done >> .verify\crypt-env-run.status
