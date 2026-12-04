@echo off
rem Spec 03 runner: s3-run.cmd <name> <command...>
rem Writes .verify\run\<name>.out, .err and .code; .done marks completion.
setlocal
rem Capture the script folder before SHIFT, because SHIFT also moves %0.
set "HERE=%~dp0"
set "NAME=%~1"
shift
set "CMDLINE="
:collect
if "%~1"=="" goto run
set "CMDLINE=%CMDLINE% %1"
shift
goto collect
:run
if not exist "%HERE%run" mkdir "%HERE%run"
del /q "%HERE%run\%NAME%.*" 2>nul
cd /d "%HERE%.."
call %CMDLINE% > "%HERE%run\%NAME%.out" 2> "%HERE%run\%NAME%.err"
set "RC=%ERRORLEVEL%"
> "%HERE%run\%NAME%.code" echo %RC%
> "%HERE%run\%NAME%.done" echo done
endlocal
