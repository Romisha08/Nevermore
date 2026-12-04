@echo off
cd /d C:\Users\romis\nevermore
rem The dev server (StrictMode, as the owner most likely ran it) must already be running on 5173.
call node .verify\pa1-diag.mjs http://localhost:5173 dev > .verify\pa1-diag-dev.log 2>&1
echo dev %ERRORLEVEL% > .verify\pa1-diag.status
echo done >> .verify\pa1-diag.status
