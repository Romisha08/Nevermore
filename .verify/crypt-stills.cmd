@echo off
rem Task 4.5s: type-check, build the still harness, then render the Checkpoint 4a entrance stills.
cd /d "%~dp0.."
if exist .verify\crypt-stills.status del .verify\crypt-stills.status
call npx tsc -b > .verify\crypt-stills-tsc.log 2>&1
echo tsc EXIT=%ERRORLEVEL% >> .verify\crypt-stills.status
call npx vite build --config .verify/crypt-stills-harness/vite.config.mjs > .verify\crypt-stills-build.log 2>&1
echo build EXIT=%ERRORLEVEL% >> .verify\crypt-stills.status
node .verify\crypt-stills.mjs %* > .verify\crypt-stills.log 2>&1
echo stills EXIT=%ERRORLEVEL% >> .verify\crypt-stills.status
echo done >> .verify\crypt-stills.status
