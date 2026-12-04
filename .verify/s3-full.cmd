@echo off
rem Standard check plus build and the Atlas budget checks. Usage: s3-full.cmd <tag>
setlocal
set "HERE=%~dp0"
set "TAG=%~1"
cd /d "%HERE%.."
call "%HERE%s3-checks.cmd" %TAG%
call "%HERE%s3-run.cmd" %TAG%-build npx vite build
call "%HERE%s3-run.cmd" %TAG%-budget node scripts\check-atlas-budget.mjs --art --build
> "%HERE%run\%TAG%-full.done" echo done
endlocal
