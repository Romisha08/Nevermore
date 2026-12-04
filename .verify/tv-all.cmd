@echo off
rem Thornveil: focused tests, tsc, lint, build, then the screenshots. Exit codes on their own lines.
cd /d c:\Users\romis\nevermore
del /q .verify\tv-all.status 2>nul
call npx vitest --run src/realms/ThornveilConservatory src/core/routing/realmRoute.test.tsx > .verify\tv-tests.log 2>&1
echo tests=%ERRORLEVEL% >> .verify\tv-all.status
call npx tsc -b > .verify\tv-tsc.log 2>&1
echo tsc=%ERRORLEVEL% >> .verify\tv-all.status
call npm run lint > .verify\tv-lint.log 2>&1
echo lint=%ERRORLEVEL% >> .verify\tv-all.status
call npm run build > .verify\tv-build.log 2>&1
echo build=%ERRORLEVEL% >> .verify\tv-all.status
node .verify\thornveil-shots.mjs > .verify\tv-shots.log 2>&1
echo shots=%ERRORLEVEL% >> .verify\tv-all.status
echo finished >> .verify\tv-all.status
