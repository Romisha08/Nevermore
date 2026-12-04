@echo off
rem Thornveil Phase 5 final verification. Each step's exit code is on its own line.
cd /d c:\Users\romis\nevermore
del /q .verify\tv-full.status 2>nul
call npx vitest --run src/realms/ThornveilConservatory > .verify\tv-full-focused.log 2>&1
echo focused=%ERRORLEVEL% >> .verify\tv-full.status
call npx tsc -b > .verify\tv-full-tsc.log 2>&1
echo tsc=%ERRORLEVEL% >> .verify\tv-full.status
call npm run lint > .verify\tv-full-lint.log 2>&1
echo lint=%ERRORLEVEL% >> .verify\tv-full.status
call npm test > .verify\tv-full-tests.log 2>&1
echo fulltests=%ERRORLEVEL% >> .verify\tv-full.status
call npm run build > .verify\tv-full-build.log 2>&1
echo build=%ERRORLEVEL% >> .verify\tv-full.status
call node scripts\check-realm-budget.mjs > .verify\tv-full-budget.log 2>&1
echo budget=%ERRORLEVEL% >> .verify\tv-full.status
echo finished >> .verify\tv-full.status
