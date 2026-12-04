@echo off
rem Temporary (F4): 1x review captures of /, /intro and /atlas at 1366x768 and 390x844, plus reduced motion.
rem Same headless Edge method as shoot-1x.cmd. Mobile shots use a 520x900 window and are cropped to 390x844.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-f4
set H=http://localhost:5173/.verify/harness-route.html
set F1=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --no-first-run
set F1R=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --no-first-run --force-prefers-reduced-motion
if not exist "%OUT%" mkdir "%OUT%"
for /d %%D in (.verify\edge-f4-*) do rmdir /s /q "%%D"
> .verify\shoot-f4-status.txt echo start %TIME%

call :shot 0 "%F1%" 1366 768 warmup 8000 "%H%?w=1366&h=768&path=/"
call :shot 1 "%F1%" 1366 768 desktop-opening 4000 "%H%?w=1366&h=768&path=/"
call :shot 2 "%F1%" 1366 768 desktop-intro 4500 "%H%?w=1366&h=768&path=/intro"
call :shot 3 "%F1%" 1366 768 desktop-atlas 3000 "%H%?w=1366&h=768&path=/atlas"
call :shot 4 "%F1R%" 1366 768 desktop-opening-reduced 4000 "%H%?w=1366&h=768&path=/"
call :shot 5 "%F1R%" 1366 768 desktop-intro-reduced 4500 "%H%?w=1366&h=768&path=/intro"
call :shot 6 "%F1%" 520 900 mobile-opening-raw 4000 "%H%?w=390&h=844&path=/"
call :shot 7 "%F1%" 520 900 mobile-intro-raw 4500 "%H%?w=390&h=844&path=/intro"
call :shot 8 "%F1%" 520 900 mobile-atlas-raw 3000 "%H%?w=390&h=844&path=/atlas"

timeout /t 3 /nobreak > nul
call node .verify\crop-f4.mjs > .verify\crop-f4.log 2>&1
>> .verify\crop-f4.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\shoot-f4-status.txt echo STEP_DONE %TIME%
goto :eof

:shot
%EDGE% %~2 --user-data-dir="%CD%\.verify\edge-f4-%1" --window-size=%3,%4 --virtual-time-budget=%6 --screenshot="%OUT%\%5.png" %7 > nul 2>&1
>> .verify\shoot-f4-status.txt echo %5 EXIT=%ERRORLEVEL%
goto :eof
