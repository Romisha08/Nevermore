@echo off
rem Thornveil Phase 5: focused tests and tsc. Exit codes on their own lines.
cd /d c:\Users\romis\nevermore
del /q .verify\tv-quick.status 2>nul
call npx vitest --run src/realms/ThornveilConservatory > .verify\tv-quick-tests.log 2>&1
echo tests=%ERRORLEVEL% >> .verify\tv-quick.status
call npx tsc -b > .verify\tv-quick-tsc.log 2>&1
echo tsc=%ERRORLEVEL% >> .verify\tv-quick.status
echo finished >> .verify\tv-quick.status
