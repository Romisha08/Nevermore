@echo off
cd /d C:\Users\romis\nevermore
call npx vitest run src/realms/ClockworkCrypt > .verify\c41b-test.log 2>&1
echo test %ERRORLEVEL% > .verify\c41b-run.status
call npx tsc -b > .verify\c41b-tsc.log 2>&1
echo tsc %ERRORLEVEL% >> .verify\c41b-run.status
call npx eslint src/realms/ClockworkCrypt > .verify\c41b-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\c41b-run.status
echo done >> .verify\c41b-run.status
