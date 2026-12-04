@echo off
rem TypeScript and lint only. Usage: s3-static.cmd <tag>
setlocal
set "HERE=%~dp0"
set "TAG=%~1"
if "%TAG%"=="" set "TAG=static"
cd /d "%HERE%.."
call "%HERE%s3-run.cmd" %TAG%-tsc npx tsc -b
call "%HERE%s3-run.cmd" %TAG%-lint npx eslint src/scenes/Atlas src/core/routing
> "%HERE%run\%TAG%-all.done" echo done
endlocal
