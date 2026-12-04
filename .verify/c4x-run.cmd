@echo off
rem Runs one command and records its exit code on its own line. Usage: c4x-run.cmd <name> <command...>
cd /d C:\Users\romis\nevermore
set NAME=%1
shift
set CMDLINE=
:collect
if "%~1"=="" goto run
set CMDLINE=%CMDLINE% %1
shift
goto collect
:run
call %CMDLINE% > .verify\c4x-%NAME%.log 2>&1
set CODE=%ERRORLEVEL%
>> .verify\c4x-%NAME%.log echo EXIT_CODE %CODE%
