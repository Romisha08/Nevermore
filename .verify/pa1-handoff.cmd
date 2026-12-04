@echo off
cd /d C:\Users\romis\nevermore
call node .verify\pa1-stills.mjs http://localhost:4173 handoff 6000,6250,6400,6500 > .verify\pa1-handoff.log 2>&1
echo handoff %ERRORLEVEL% > .verify\pa1-handoff.status
