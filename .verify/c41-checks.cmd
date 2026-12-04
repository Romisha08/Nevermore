@echo off
cd /d c:\Users\romis\nevermore
call npx tsc -b > .verify\c41-tsc.log 2>&1
echo tsc %ERRORLEVEL% > .verify\c41-checks.status
call npm run lint > .verify\c41-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\c41-checks.status
call npx vitest run > .verify\c41-full-test.log 2>&1
echo test %ERRORLEVEL% >> .verify\c41-checks.status
call node .verify\spec04-protected-check.mjs > .verify\c41-protect.log 2>&1
echo protect %ERRORLEVEL% >> .verify\c41-checks.status
echo done >> .verify\c41-checks.status
