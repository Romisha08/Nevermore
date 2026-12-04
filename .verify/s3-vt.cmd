@echo off
rem Run chosen test files. Usage: s3-vt.cmd <tag> <test file...>
setlocal
set "HERE=%~dp0"
set "TAG=%~1"
shift
set "FILES="
:collect
if "%~1"=="" goto run
set "FILES=%FILES% %1"
shift
goto collect
:run
cd /d "%HERE%.."
call "%HERE%s3-run.cmd" %TAG% npx vitest --run %FILES%
endlocal
