@echo off
cd /d C:\Users\romis\nevermore
if exist .verify\c4r.status del .verify\c4r.status
call npm ci > .verify\c4r-ci.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4r.status echo NPM_CI %CODE%
if not "%CODE%"=="0" goto end
node -e "for (const p of ['three','@types/three']) console.log(p, require('./node_modules/' + p + '/package.json').version)" > .verify\c4r-versions.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4r.status echo VERSIONS %CODE%
call npx tsc -b > .verify\c4r-tsc.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4r.status echo TSC %CODE%
call npm run lint > .verify\c4r-lint.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4r.status echo LINT %CODE%
call npm test > .verify\c4r-test.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4r.status echo NPM_TEST %CODE%
call npm run build > .verify\c4r-build.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4r.status echo BUILD %CODE%
:end
>> .verify\c4r.status echo DONE
