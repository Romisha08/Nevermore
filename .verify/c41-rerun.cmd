@echo off
cd /d C:\Users\romis\nevermore
call npx vitest run src/scenes/Atlas/atlasAssets.test.ts src/scenes/Atlas/desktopLayout.test.tsx src/core/routing/realmRoute.test.tsx > .verify\c41-rerun.log 2>&1
echo rerun %ERRORLEVEL% > .verify\c41-rerun.status
