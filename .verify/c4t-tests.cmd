@echo off
cd /d C:\Users\romis\nevermore
if exist .verify\c4t.status del .verify\c4t.status
call npx vitest run src/realms/ClockworkCrypt/clockworkCrypt.scene.test.tsx > .verify\c4t-scene.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4t.status echo SCENE_TEST %CODE%
call npm test > .verify\c4t-full.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4t.status echo NPM_TEST %CODE%
>> .verify\c4t.status echo DONE
