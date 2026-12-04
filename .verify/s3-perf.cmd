@echo off
rem Rebuild, then measure the Atlas with WebGL, and again with WebGL turned off.
setlocal
set "HERE=%~dp0"
set "TAG=%~1"
cd /d "%HERE%.."
call "%HERE%s3-run.cmd" %TAG%-build npx vite build
call "%HERE%s3-run.cmd" %TAG%-perf node .verify\cdp-perf.mjs .verify\perf-webgl.json
call "%HERE%s3-run.cmd" %TAG%-perf-nogl node .verify\cdp-perf.mjs .verify\perf-nowebgl.json --no-webgl
> "%HERE%run\%TAG%-perf.done" echo done
endlocal
