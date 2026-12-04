@echo off
cd /d C:\Users\romis\nevermore
set OUT=.verify\p6-final.txt
echo START > %OUT%
call npx tsc -b > .verify\p6-tsc.txt 2>&1
echo tsc=%ERRORLEVEL% >> %OUT%
call npm test > .verify\p6-test.txt 2>&1
echo test=%ERRORLEVEL% >> %OUT%
call npm run lint > .verify\p6-fulllint.txt 2>&1
echo lint=%ERRORLEVEL% >> %OUT%
call npm run build > .verify\p6-build.txt 2>&1
echo build=%ERRORLEVEL% >> %OUT%
call node scripts\check-realm-budget.mjs > .verify\p6-budget.txt 2>&1
echo budget=%ERRORLEVEL% >> %OUT%
echo DONE >> %OUT%
