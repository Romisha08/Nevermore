@echo off
rem Rebuild with the FinaleLayer fix, run the finale tests, then the Phase 5 screenshots.
cd /d c:\Users\romis\nevermore
del /q .verify\tv-rebuild.status 2>nul
call npx vitest --run src/ui/FinaleLayer src/realms/ThornveilConservatory > .verify\tv-rebuild-tests.log 2>&1
echo tests=%ERRORLEVEL% >> .verify\tv-rebuild.status
call npm run build > .verify\tv-rebuild-build.log 2>&1
echo build=%ERRORLEVEL% >> .verify\tv-rebuild.status
node .verify\thornveil-p5-shots.mjs > .verify\tv-p5.log 2>&1
echo shots=%ERRORLEVEL% >> .verify\tv-rebuild.status
echo finished >> .verify\tv-rebuild.status
