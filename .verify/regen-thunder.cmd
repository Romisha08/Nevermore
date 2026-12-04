@echo off
rem Temporary: regenerate missing placeholder files only (no --force), then validate.
cd /d "%~dp0.."
call node scripts\generate-placeholder-audio.mjs > .verify\regen.log 2>&1
>> .verify\regen.log echo EXIT_CODE=%ERRORLEVEL%
call node .verify\validate-audio.mjs > .verify\audio.log 2>&1
>> .verify\audio.log echo EXIT_CODE=%ERRORLEVEL%
echo STEP_DONE
