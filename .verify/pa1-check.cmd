@echo off
cd /d C:\Users\romis\nevermore
call npx vitest run src/realms/PeculiarAtelier src/core/audio src/core/realm/audio.realm.test.ts > .verify\pa1-tests.log 2>&1
echo tests %ERRORLEVEL% > .verify\pa1-check.status
call npx tsc -b > .verify\pa1-tsc.log 2>&1
echo tsc %ERRORLEVEL% >> .verify\pa1-check.status
call npx eslint src/realms/PeculiarAtelier src/core/audio src/core/types/audio.ts src/core/realm/audio.realm.test.ts -f stylish -o .verify\pa1-lint-out.txt > .verify\pa1-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\pa1-check.status
echo done >> .verify\pa1-check.status
