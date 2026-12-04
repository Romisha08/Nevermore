@echo off
cd /d C:\Users\romis\nevermore
if exist .verify\c4v.status del .verify\c4v.status
call npx tsc -b > .verify\c4v-tsc.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4v.status echo TSC %CODE%
call npx vitest run src/realms/ClockworkCrypt > .verify\c4v-test.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4v.status echo CRYPT_TESTS %CODE%
call npm run lint > .verify\c4v-lint.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4v.status echo LINT %CODE%
call npm run build > .verify\c4v-build.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4v.status echo BUILD %CODE%
node .verify\crypt-hub-shot.mjs 1366 768 --seen --tag structures > .verify\c4v-shot.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4v.status echo SHOT %CODE%
>> .verify\c4v.status echo DONE
