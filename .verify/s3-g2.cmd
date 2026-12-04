@echo off
rem Spec 03 G2: the full verification from DEPENDENCIES.md, each command on its own with its exit code,
rem plus a lockfile match check, the Atlas budget check and the protected-files check.
setlocal
set "HERE=%~dp0"
cd /d "%HERE%.."
rem package.json and package-lock.json are compared byte for byte with the Spec 03 baseline by the protected check.
call "%HERE%s3-run.cmd" g2-npm-ci npm ci
call "%HERE%s3-run.cmd" g2-lock node .verify\lock-check.mjs
call "%HERE%s3-run.cmd" g2-test npm test
call "%HERE%s3-run.cmd" g2-lint npm run lint
call "%HERE%s3-run.cmd" g2-tsc npx tsc -b
call "%HERE%s3-run.cmd" g2-build npm run build
call "%HERE%s3-run.cmd" g2-audit npm audit --omit=dev
call "%HERE%s3-run.cmd" g2-budget node scripts\check-atlas-budget.mjs --art --build
call "%HERE%s3-run.cmd" g2-protected node .verify\spec03-protected-check.mjs
> "%HERE%run\g2-all.done" echo done
endlocal
