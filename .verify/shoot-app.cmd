@echo off
rem Temporary: headless Edge screenshot of the running dev server (entry state).
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-app
set FLAGS=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=4000 --no-first-run
if not exist "%OUT%" mkdir "%OUT%"
if exist .verify\edge-app rmdir /s /q .verify\edge-app
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-app" --window-size=1366,768 --screenshot="%OUT%\entry-1366x768.png" "http://localhost:5173/" > nul 2>&1
> .verify\shoot-app-status.txt echo entry EXIT=%ERRORLEVEL%
timeout /t 6 /nobreak > nul
echo STEP_DONE
