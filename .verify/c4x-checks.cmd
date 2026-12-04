@echo off
rem Phase 4 focused checks: each command separately, exit code read on its own line.
cd /d C:\Users\romis\nevermore
call npx tsc -b > .verify\c4x-tsc.log 2>&1
echo TSC_EXIT=%ERRORLEVEL%> .verify\c4x-checks.status
call npx vitest run src/realms/ClockworkCrypt > .verify\c4x-test.log 2>&1
echo TEST_EXIT=%ERRORLEVEL%>> .verify\c4x-checks.status
call npx eslint src/realms/ClockworkCrypt eslint.realmZones.js > .verify\c4x-lint.log 2>&1
echo LINT_EXIT=%ERRORLEVEL%>> .verify\c4x-checks.status
echo DONE>> .verify\c4x-checks.status
