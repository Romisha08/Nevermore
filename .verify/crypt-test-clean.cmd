@echo off
cd /d "%~dp0.."
call npm test > .verify\crypt-test-clean.log 2>&1
echo test EXIT=%ERRORLEVEL% > .verify\crypt-test-clean.status
