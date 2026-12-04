@echo off
cd /d C:\Users\romis\nevermore
call npm test > .verify\pa1-final2-test.log 2>&1
echo test %ERRORLEVEL% > .verify\pa1-final2.status
call npx tsc -b > .verify\pa1-final2-tsc.log 2>&1
echo tsc %ERRORLEVEL% >> .verify\pa1-final2.status
call npm run lint > .verify\pa1-final2-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\pa1-final2.status
findstr /c:"Test Files" /c:"Tests " /c:"FAIL" .verify\pa1-final2-test.log > .verify\pa1-final2-summary.log
echo done >> .verify\pa1-final2.status
