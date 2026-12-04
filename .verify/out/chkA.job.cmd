@echo off
echo ===== npm test
call npm test
> .verify\out\chkA.test.exit echo test=%ERRORLEVEL%
echo ===== npm run lint
call npm run lint
> .verify\out\chkA.lint.exit echo lint=%ERRORLEVEL%
echo ===== npx tsc -b
call npx tsc -b
> .verify\out\chkA.tsc.exit echo tsc=%ERRORLEVEL%
echo ===== protected check
node .verify\spec03-protected-check.mjs
> .verify\out\chkA.prot.exit echo protected=%ERRORLEVEL%
