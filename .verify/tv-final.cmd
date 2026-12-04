@echo off
rem Thornveil Phase 5 final verification. Upper-case C: (atlasAssets.test.ts needs it, see tasks.md 4.1 notes).
cd /d C:\Users\romis\nevermore
del /q .verify\tv-final.status 2>nul
call npx vitest --run src/realms/ThornveilConservatory src/ui/FinaleLayer > .verify\tv-final-focused.log 2>&1
echo focused=%ERRORLEVEL% >> .verify\tv-final.status
call npx tsc -b > .verify\tv-final-tsc.log 2>&1
echo tsc=%ERRORLEVEL% >> .verify\tv-final.status
call npm run lint > .verify\tv-final-lint.log 2>&1
echo lint=%ERRORLEVEL% >> .verify\tv-final.status
call npm test > .verify\tv-final-tests.log 2>&1
echo fulltests=%ERRORLEVEL% >> .verify\tv-final.status
call npx vitest --run src/scenes/Atlas/atlasAssets.test.ts src/core/routing/realmRoute.test.tsx src/scenes/Atlas/AtlasScene.test.tsx src/scenes/Atlas/desktopLayout.test.tsx > .verify\tv-final-rerun.log 2>&1
echo rerun=%ERRORLEVEL% >> .verify\tv-final.status
call npm run build > .verify\tv-final-build.log 2>&1
echo build=%ERRORLEVEL% >> .verify\tv-final.status
call node scripts\check-realm-budget.mjs > .verify\tv-final-budget.log 2>&1
echo budget=%ERRORLEVEL% >> .verify\tv-final.status
node .verify\thornveil-p5-shots.mjs > .verify\tv-p5.log 2>&1
echo shots=%ERRORLEVEL% >> .verify\tv-final.status
echo finished >> .verify\tv-final.status
