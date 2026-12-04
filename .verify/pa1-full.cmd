@echo off
cd /d C:\Users\romis\nevermore
call npm test > .verify\pa1-full-test.log 2>&1
echo test %ERRORLEVEL% > .verify\pa1-full.status
call npm run lint > .verify\pa1-full-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\pa1-full.status
echo done >> .verify\pa1-full.status
