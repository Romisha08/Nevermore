@echo off
rem Task 4.0: the only two dependency changes approved for Spec 04 v0.6.
rem No --force, no --legacy-peer-deps. .npmrc already sets save-exact=true.
cd /d "%~dp0.."
if exist .verify\a8-install.status del .verify\a8-install.status
call npm install --save-exact three@0.187.0 > .verify\a8-install-three.log 2>&1
echo three EXIT=%ERRORLEVEL% > .verify\a8-install-three.status
call npm install --save-dev --save-exact @types/three@0.187.0 > .verify\a8-install-types.log 2>&1
echo types EXIT=%ERRORLEVEL% > .verify\a8-install-types.status
echo done > .verify\a8-install.status
