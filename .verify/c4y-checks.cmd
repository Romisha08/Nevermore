@echo off
cd /d C:\Users\romis\nevermore
call npm run lint > .verify\c4y-lint.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4y.status echo LINT %CODE%
call npx vitest run src/realms/ClockworkCrypt/components/CryptEntrance.test.tsx > .verify\c4y-entrance.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4y.status echo ENTRANCE_TEST %CODE%
>> .verify\c4y.status echo DONE
