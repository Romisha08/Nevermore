@echo off
cd /d C:\Users\romis\nevermore
set OUT=.verify\p6-check2.txt
echo START > %OUT%
call npx tsc -b > .verify\p6-check2-tsc.txt 2>&1
echo tsc=%ERRORLEVEL% >> %OUT%
call npx vitest --run src/realms/PeculiarAtelier > .verify\p6-check2-test.txt 2>&1
echo test=%ERRORLEVEL% >> %OUT%
call npx eslint src/realms/PeculiarAtelier > .verify\p6-check2-lint.txt 2>&1
echo lint=%ERRORLEVEL% >> %OUT%
call npm run build > .verify\p6-check2-build.txt 2>&1
echo build=%ERRORLEVEL% >> %OUT%
call node scripts\check-realm-budget.mjs > .verify\p6-check2-budget.txt 2>&1
echo budget=%ERRORLEVEL% >> %OUT%
echo DONE >> %OUT%
