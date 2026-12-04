@echo off
cd /d "%~dp0.."
if exist .verify\crypt-env-shoot-only.status del .verify\crypt-env-shoot-only.status
node .verify\crypt-env-shots.mjs > .verify\crypt-env-shots.log 2>&1
echo shots EXIT=%ERRORLEVEL% > .verify\crypt-env-shoot-only.status
