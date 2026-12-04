@echo off
rem Temporary: doc diff against the backup, plus a read-only npm audit (no fix).
cd /d "%~dp0.."
call node .verify\doc-diff.mjs > .verify\doc-diff.log 2>&1
>> .verify\doc-diff.log echo EXIT_CODE=%ERRORLEVEL%
call npm audit --omit=dev > .verify\f3-audit-prod.log 2>&1
>> .verify\f3-audit-prod.log echo EXIT_CODE=%ERRORLEVEL%
call npm audit > .verify\f3-audit-all.log 2>&1
>> .verify\f3-audit-all.log echo EXIT_CODE=%ERRORLEVEL%
> .verify\doc-check-status.txt echo STEP_DONE %TIME%
