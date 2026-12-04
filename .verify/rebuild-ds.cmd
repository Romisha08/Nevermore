@echo off
rem Temporary: run the design-system.md rebuild, then re-diff all edited docs against the backup.
cd /d "%~dp0.."
call node .verify\rebuild-design-system.mjs > .verify\rebuild-ds.log 2>&1
>> .verify\rebuild-ds.log echo EXIT_CODE=%ERRORLEVEL%
call node .verify\doc-diff.mjs >> .verify\rebuild-ds.log 2>&1
>> .verify\rebuild-ds.log echo STEP_DONE
