@echo off
cd /d C:\Users\romis\nevermore
call npx vitest run src/realms/ClockworkCrypt src/core/realm/webpHeader.test.ts > .verify\c42-test.log 2>&1
echo test %ERRORLEVEL% > .verify\c42-run.status
call npx tsc -b > .verify\c42-tsc.log 2>&1
echo tsc %ERRORLEVEL% >> .verify\c42-run.status
call npx eslint src/realms/ClockworkCrypt src/core/realm > .verify\c42-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\c42-run.status
call node .verify\crypt-intake.mjs > .verify\c42-intake.log 2>&1
echo intake %ERRORLEVEL% >> .verify\c42-run.status
call node .verify\crypt-intake.mjs --self-test > .verify\c42-intake-selftest.log 2>&1
echo intake-selftest %ERRORLEVEL% >> .verify\c42-run.status
call npm run build > .verify\c42-build.log 2>&1
echo build %ERRORLEVEL% >> .verify\c42-run.status
call node scripts\check-realm-budget.mjs > .verify\c42-budget.log 2>&1
echo budget %ERRORLEVEL% >> .verify\c42-run.status
call node .verify\crypt-hub-shot.mjs > .verify\c42-shot.log 2>&1
echo shot %ERRORLEVEL% >> .verify\c42-run.status
echo done >> .verify\c42-run.status
