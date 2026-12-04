@echo off
rem Task 4.5s: render only (the harness is already built). Optional still ids as arguments.
cd /d "%~dp0.."
if exist .verify\crypt-stills.status del .verify\crypt-stills.status
call npx vite build --config .verify/crypt-stills-harness/vite.config.mjs > .verify\crypt-stills-build.log 2>&1
echo build EXIT=%ERRORLEVEL% >> .verify\crypt-stills.status
node .verify\crypt-stills.mjs %* > .verify\crypt-stills.log 2>&1
echo stills EXIT=%ERRORLEVEL% >> .verify\crypt-stills.status
echo done >> .verify\crypt-stills.status
