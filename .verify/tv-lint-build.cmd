@echo off
rem Thornveil entrance verification, part 2: lint, then build. Exit codes on their own lines.
cd /d c:\Users\romis\nevermore
del /q .verify\tv-lint-build.status 2>nul
call npx eslint src > .verify\tv-lint.log 2>&1
echo lint=%ERRORLEVEL% >> .verify\tv-lint-build.status
call npx tsc -b > .verify\tv-build.log 2>&1
echo build-tsc=%ERRORLEVEL% >> .verify\tv-lint-build.status
call npx vite build >> .verify\tv-build.log 2>&1
echo build-vite=%ERRORLEVEL% >> .verify\tv-lint-build.status
echo finished >> .verify\tv-lint-build.status
