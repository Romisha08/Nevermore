@echo off
cd /d "%~dp0.."
if exist .verify\a8-gates.status del .verify\a8-gates.status
call .verify\a8-spike.cmd
node .verify\a8-gates.mjs > .verify\a8-gates.log 2>&1
echo gates EXIT=%ERRORLEVEL% > .verify\a8-gates.status
