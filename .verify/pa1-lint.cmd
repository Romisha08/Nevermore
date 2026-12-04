@echo off
cd /d C:\Users\romis\nevermore
if "%1"=="fix" call npx eslint src/realms/PeculiarAtelier --fix > .verify\pa1-lint-fix.log 2>&1
call npx eslint src/realms/PeculiarAtelier src/core/audio src/core/types/audio.ts src/core/realm/audio.realm.test.ts -f stylish -o .verify\pa1-lint-out.txt > .verify\pa1-lint.log 2>&1
echo lint %ERRORLEVEL% > .verify\pa1-lint.status
