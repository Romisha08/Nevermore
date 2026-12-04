@echo off
cd /d C:\Users\romis\nevermore
call npx vitest run src/realms/PeculiarAtelier > .verify\pa1-fix-tests.log 2>&1
echo tests %ERRORLEVEL% > .verify\pa1-fix-check.status
call npx tsc -b > .verify\pa1-fix-tsc.log 2>&1
echo tsc %ERRORLEVEL% >> .verify\pa1-fix-check.status
call npx eslint src/realms/PeculiarAtelier > .verify\pa1-fix-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\pa1-fix-check.status
echo done >> .verify\pa1-fix-check.status
