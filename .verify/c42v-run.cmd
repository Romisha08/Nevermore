@echo off
rem Task 4.2 budget fix: before shots from the current build, then tests, lint, tsc, build, after shots, diffs.
cd /d C:\Users\romis\nevermore
call node .verify\crypt-hub-shot.mjs 1366 768 --still --tag before-still > .verify\c42v-before-1366.log 2>&1
echo before1366 %ERRORLEVEL% > .verify\c42v-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --tag before-still > .verify\c42v-before-1920.log 2>&1
echo before1920 %ERRORLEVEL% >> .verify\c42v-run.status
call npx vitest run src/realms/ClockworkCrypt src/core/realm/webpHeader.test.ts > .verify\c42v-test.log 2>&1
echo test %ERRORLEVEL% >> .verify\c42v-run.status
call npx eslint src/realms/ClockworkCrypt src/core/realm > .verify\c42v-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\c42v-run.status
call npx tsc -b > .verify\c42v-tsc.log 2>&1
echo tsc %ERRORLEVEL% >> .verify\c42v-run.status
call npm run build > .verify\c42v-build.log 2>&1
echo build %ERRORLEVEL% >> .verify\c42v-run.status
call node .verify\crypt-hub-shot.mjs 1366 768 --still --tag after-still > .verify\c42v-after-1366.log 2>&1
echo after1366 %ERRORLEVEL% >> .verify\c42v-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --tag after-still > .verify\c42v-after-1920.log 2>&1
echo after1920 %ERRORLEVEL% >> .verify\c42v-run.status
call node .verify\crypt-hub-shot.mjs 1366 768 > .verify\c42v-moving-1366.log 2>&1
echo moving1366 %ERRORLEVEL% >> .verify\c42v-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 > .verify\c42v-moving-1920.log 2>&1
echo moving1920 %ERRORLEVEL% >> .verify\c42v-run.status
call node .verify\crypt-diff.mjs hub-before-still-1366x768.png hub-after-still-1366x768.png diff-still-1366x768.png > .verify\c42v-diff-1366.log 2>&1
echo diff1366 %ERRORLEVEL% >> .verify\c42v-run.status
call node .verify\crypt-diff.mjs hub-before-still-1920x1080.png hub-after-still-1920x1080.png diff-still-1920x1080.png > .verify\c42v-diff-1920.log 2>&1
echo diff1920 %ERRORLEVEL% >> .verify\c42v-run.status
call node scripts\check-realm-budget.mjs > .verify\c42v-budget.log 2>&1
echo budget %ERRORLEVEL% >> .verify\c42v-run.status
echo done >> .verify\c42v-run.status
