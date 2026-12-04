@echo off
rem Spec 04 task 4.0: standard verification with three installed. Each command separately.
rem npm ci and npm audit are intentionally not run (owner instruction: no reinstall, audits done).
cd /d "%~dp0.."
if exist .verify\a8-verify.status del .verify\a8-verify.status
call npm test > .verify\a8-verify-test.log 2>&1
echo test EXIT=%ERRORLEVEL% >> .verify\a8-verify.status
call npm run lint > .verify\a8-verify-lint.log 2>&1
echo lint EXIT=%ERRORLEVEL% >> .verify\a8-verify.status
call npx tsc -b > .verify\a8-verify-tsc.log 2>&1
echo tsc EXIT=%ERRORLEVEL% >> .verify\a8-verify.status
call npm run build > .verify\a8-verify-build.log 2>&1
echo build EXIT=%ERRORLEVEL% >> .verify\a8-verify.status
call npm ls --all > .verify\a8-verify-ls.log 2>&1
echo ls EXIT=%ERRORLEVEL% >> .verify\a8-verify.status
echo done >> .verify\a8-verify.status
