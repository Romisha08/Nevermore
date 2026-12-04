@echo off
rem Task 4.0 audit gate: compare the tree after the install with the saved pre-install lockfile.
cd /d "%~dp0.."
call npm audit --json > .verify\a8-audit-after-all.json 2> .verify\a8-audit-after-all.err
echo after-all EXIT=%ERRORLEVEL% > .verify\a8-audit.status
call npm audit --omit=dev --json > .verify\a8-audit-after-prod.json 2> .verify\a8-audit-after-prod.err
echo after-prod EXIT=%ERRORLEVEL% >> .verify\a8-audit.status
if exist .verify\a8-audit-before rmdir /s /q .verify\a8-audit-before
mkdir .verify\a8-audit-before
copy /y .verify\a8-baseline\package.json .verify\a8-audit-before\package.json > nul
copy /y .verify\a8-baseline\package-lock.json .verify\a8-audit-before\package-lock.json > nul
cd /d .verify\a8-audit-before
call npm audit --json > ..\a8-audit-before-all.json 2> ..\a8-audit-before-all.err
echo before-all EXIT=%ERRORLEVEL% >> ..\a8-audit.status
call npm audit --omit=dev --json > ..\a8-audit-before-prod.json 2> ..\a8-audit-before-prod.err
echo before-prod EXIT=%ERRORLEVEL% >> ..\a8-audit.status
echo done >> ..\a8-audit.status
