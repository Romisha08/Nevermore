@echo off
cd /d C:\Users\romis\nevermore
call npx vitest run src/realms/PeculiarAtelier > .verify\pa1-fix-tests.log 2>&1
echo tests %ERRORLEVEL% > .verify\pa1-verify3.status
call node .verify\pa1-stills.mjs http://localhost:4173 build > .verify\pa1-stills-build.log 2>&1
echo stills-build %ERRORLEVEL% >> .verify\pa1-verify3.status
call node .verify\pa1-stills.mjs http://localhost:5173 dev > .verify\pa1-stills-dev.log 2>&1
echo stills-dev %ERRORLEVEL% >> .verify\pa1-verify3.status
echo done >> .verify\pa1-verify3.status
