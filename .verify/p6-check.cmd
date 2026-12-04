@echo off
cd /d C:\Users\romis\nevermore
call npx tsc -b > .verify\p6-tsc.log 2>&1
echo tsc %ERRORLEVEL% > .verify\p6-check.status
call npx vitest run src/realms/PeculiarAtelier > .verify\p6-tests.log 2>&1
echo tests %ERRORLEVEL% >> .verify\p6-check.status
findstr /c:"FAIL" /c:"Test Files" /c:"Tests " /c:"AssertionError" /c:"Error:" /c:"expected" .verify\p6-tests.log > .verify\p6-tests-summary.log
echo done >> .verify\p6-check.status
