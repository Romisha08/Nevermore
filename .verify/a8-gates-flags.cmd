@echo off
cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -File .verify\a8-stop-orphans.ps1
copy /y .verify\a8-gates.log .verify\a8-gates-main.log > nul
node .verify\a8-gates.mjs --only-flags > .verify\a8-gates-flags.log 2>&1
echo flags EXIT=%ERRORLEVEL% > .verify\a8-gates-flags.status
