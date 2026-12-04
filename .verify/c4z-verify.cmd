@echo off
rem Phase 4 final verification (dependency-policy.md order). Each command separately.
cd /d C:\Users\romis\nevermore
if exist .verify\c4z.status del .verify\c4z.status
call npm ci > .verify\c4z-ci.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo NPM_CI %CODE%
call npm test > .verify\c4z-test.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo NPM_TEST %CODE%
call npm run lint > .verify\c4z-lint.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo LINT %CODE%
call npx tsc -b > .verify\c4z-tsc.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo TSC %CODE%
call npm run build > .verify\c4z-build.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo BUILD %CODE%
call npm audit --omit=dev > .verify\c4z-audit.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo AUDIT_OMIT_DEV %CODE%
node scripts\check-realm-budget.mjs > .verify\c4z-budget.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo BUDGET %CODE%
node .verify\spec04-protected-check.mjs > .verify\c4z-protect.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4z.status echo PROTECT %CODE%
>> .verify\c4z.status echo DONE
