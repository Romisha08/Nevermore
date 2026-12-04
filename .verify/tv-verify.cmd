@echo off
rem Thornveil entrance verification. Each step's exit code is recorded on its own line.
cd /d c:\Users\romis\nevermore
del /q .verify\tv-verify.status 2>nul
call npx vitest --run src/realms/ThornveilConservatory > .verify\tv-tests.log 2>&1
echo tests=%ERRORLEVEL% >> .verify\tv-verify.status
call npx tsc -b > .verify\tv-tsc.log 2>&1
echo tsc=%ERRORLEVEL% >> .verify\tv-verify.status
call npm run lint > .verify\tv-lint.log 2>&1
echo lint=%ERRORLEVEL% >> .verify\tv-verify.status
call npm run build > .verify\tv-build.log 2>&1
echo build=%ERRORLEVEL% >> .verify\tv-verify.status
echo finished >> .verify\tv-verify.status
