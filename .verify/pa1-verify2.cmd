@echo off
cd /d C:\Users\romis\nevermore
call npx vitest run src/realms/PeculiarAtelier > .verify\pa1-fix-tests.log 2>&1
echo tests %ERRORLEVEL% > .verify\pa1-verify2.status
call npx eslint src/realms/PeculiarAtelier > .verify\pa1-fix-lint.log 2>&1
echo lint %ERRORLEVEL% >> .verify\pa1-verify2.status
call npm run build > .verify\pa1-fix-build.log 2>&1
echo build %ERRORLEVEL% >> .verify\pa1-verify2.status
rem Dev server on 5173 and vite preview on 4173 are running; preview serves the fresh dist.
call node .verify\pa1-stills.mjs http://localhost:5173 dev > .verify\pa1-stills-dev.log 2>&1
echo stills-dev %ERRORLEVEL% >> .verify\pa1-verify2.status
call node .verify\pa1-stills.mjs http://localhost:4173 build > .verify\pa1-stills-build.log 2>&1
echo stills-build %ERRORLEVEL% >> .verify\pa1-verify2.status
echo done >> .verify\pa1-verify2.status
