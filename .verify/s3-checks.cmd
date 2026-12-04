@echo off
rem Spec 03 standard check. Each step gets its own .out, .err and .code file.
rem Usage: s3-checks.cmd [tag]   (tag defaults to "std")
setlocal
set "HERE=%~dp0"
set "TAG=%~1"
if "%TAG%"=="" set "TAG=std"
cd /d "%HERE%.."
call "%HERE%s3-run.cmd" %TAG%-test npx vitest --run
call "%HERE%s3-run.cmd" %TAG%-lint npx eslint src
call "%HERE%s3-run.cmd" %TAG%-tsc npx tsc -b
call "%HERE%s3-run.cmd" %TAG%-protected node .verify\spec03-protected-check.mjs
> "%HERE%run\%TAG%-all.done" echo done
endlocal
