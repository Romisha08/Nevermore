@echo off
cd /d "%~dp0.."
if exist .verify\crypt-test-again.status del .verify\crypt-test-again.status
call npm test > .verify\crypt-test-again.log 2>&1
echo test EXIT=%ERRORLEVEL% > .verify\crypt-test-again.status
