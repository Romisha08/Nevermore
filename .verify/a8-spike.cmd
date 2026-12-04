@echo off
rem Spec 04 task 4.0: type-check and build the throw-away gate spike. No dependency changes.
cd /d "%~dp0.."
call npx tsc -p .verify/a8-spike/tsconfig.json > .verify\a8-spike-tsc.log 2>&1
echo tsc EXIT=%ERRORLEVEL% > .verify\a8-spike.status
call npx vite build --config .verify/a8-spike/vite.config.mjs > .verify\a8-spike-build.log 2>&1
echo build EXIT=%ERRORLEVEL% >> .verify\a8-spike.status
