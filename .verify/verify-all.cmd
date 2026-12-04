@echo off
rem Temporary: tests, lint, tsc and build (each with its own log and real exit code), then fresh 1x and 2x captures.
cd /d "%~dp0.."
> .verify\verify-all-status.txt echo start %TIME%

call npx vitest run > .verify\check-test.log 2>&1
>> .verify\check-test.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\verify-all-status.txt echo test done %TIME%

call npm run lint > .verify\check-lint.log 2>&1
>> .verify\check-lint.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\verify-all-status.txt echo lint done %TIME%

call npx tsc -b > .verify\check-tsc.log 2>&1
>> .verify\check-tsc.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\verify-all-status.txt echo tsc done %TIME%

call npm run build > .verify\check-build.log 2>&1
>> .verify\check-build.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\verify-all-status.txt echo build done %TIME%

call .verify\shoot-1x.cmd
>> .verify\verify-all-status.txt echo 1x shots done %TIME%
call .verify\shoot-detail.cmd
call node .verify\crop-detail.mjs > .verify\crop-detail.log 2>&1
>> .verify\crop-detail.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\verify-all-status.txt echo 2x shots done %TIME%
>> .verify\verify-all-status.txt echo STEP_DONE
