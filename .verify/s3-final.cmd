@echo off
rem Full check, then the browser check against a fresh preview of the new build.
setlocal
set "HERE=%~dp0"
set "TAG=%~1"
cd /d "%HERE%.."
call "%HERE%s3-full.cmd" %TAG%
call "%HERE%s3-run.cmd" %TAG%-browser node .verify\cdp-hover.mjs .verify\shots-atlas-h
> "%HERE%run\%TAG%-final.done" echo done
endlocal
