@echo off
rem Temporary: test summary + what DEPENDENCIES.md recorded about audits + test warnings check.
cd /d "%~dp0.."
call node .verify\test-summary.mjs > .verify\f3-test-summary.log 2>&1
>> .verify\f3-test-summary.log echo EXIT_CODE=%ERRORLEVEL%
findstr /n /i /c:"audit" /c:"vulnerab" /c:"tinypool" /c:"minimatch" DEPENDENCIES.md > .verify\deps-md-audit.txt 2>&1
findstr /i /c:"stderr" /c:"not wrapped in act" /c:"Warning:" /c:"console.warn" /c:"console.error" .verify\f3-npm-test.log > .verify\f3-test-warnings.txt 2>&1
> .verify\summ-status.txt echo STEP_DONE
