@echo off
rem Temporary verification runner: lint, TypeScript and production build, each run separately.
rem Each command is on its own line so %ERRORLEVEL% is that command's real exit code.
cd /d "%~dp0.."
> .verify\checks-status.txt echo start

call npm run lint > .verify\check-lint.log 2>&1
>> .verify\check-lint.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\checks-status.txt echo lint done

call npx tsc -b > .verify\check-tsc.log 2>&1
>> .verify\check-tsc.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\checks-status.txt echo tsc done

call npm run build > .verify\check-build.log 2>&1
>> .verify\check-build.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\checks-status.txt echo build done

>> .verify\checks-status.txt echo STEP_DONE
