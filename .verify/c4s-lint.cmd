@echo off
cd /d C:\Users\romis\nevermore
if exist .verify\c4s.status del .verify\c4s.status
call npm run lint > .verify\c4s-lint.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4s.status echo LINT %CODE%
call npx vitest run src/realms/ClockworkCrypt/components/CryptEntrance.test.tsx > .verify\c4s-entrance.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4s.status echo ENTRANCE_TEST %CODE%
call npx vitest run src/realms/ClockworkCrypt/clockworkCrypt.scene.test.tsx > .verify\c4s-scene.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4s.status echo SCENE_TEST_ALONE %CODE%
>> .verify\c4s.status echo DONE
