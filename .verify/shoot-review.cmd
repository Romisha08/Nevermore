@echo off
rem Temporary: fresh review captures of the fireflies and the lantern-tap gathering (headless Edge, virtual time).
rem Differences from shoot-magic.cmd: a warm-up load first (cold dev-server loads gave blank frames),
rem 3x device-scale captures for close-ups, and output to a new folder so the old shots are kept.
rem Click is at 1500 ms; tap shots at budgets 1800/2300/2800/3700 = about +0.3/+0.8/+1.3/+2.2 s after the tap.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-review
set H=http://localhost:5173/.verify/harness.html
set F1=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --no-first-run
set F3=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=3 --no-first-run
if not exist "%OUT%" mkdir "%OUT%"
for /d %%D in (.verify\edge-review-*) do rmdir /s /q "%%D"
> .verify\shoot-review-status.txt echo start

rem Warm-up: makes the dev server transform every module before the real shots
call :shot 0 "%F1%" 1366 768 warmup 6000 "%H%?w=1366&h=768"

rem Desktop 1366x768 previews at 1x
call :shot 1 "%F1%" 1366 768 desktop-ambient 4000 "%H%?w=1366&h=768"
call :shot 2 "%F1%" 1366 768 desktop-tap-1300 2800 "%H%?w=1366&h=768&click=1500"

rem Desktop at 3x for close-ups: ambient at two moments, then the tap sequence
call :shot 3 "%F3%" 1366 768 desktop3x-ambient-a 4000 "%H%?w=1366&h=768"
call :shot 4 "%F3%" 1366 768 desktop3x-ambient-b 12000 "%H%?w=1366&h=768"
call :shot 5 "%F3%" 1366 768 desktop3x-tap-0300 1800 "%H%?w=1366&h=768&click=1500"
call :shot 6 "%F3%" 1366 768 desktop3x-tap-0800 2300 "%H%?w=1366&h=768&click=1500"
call :shot 7 "%F3%" 1366 768 desktop3x-tap-1300 2800 "%H%?w=1366&h=768&click=1500"
call :shot 8 "%F3%" 1366 768 desktop3x-tap-2200 3700 "%H%?w=1366&h=768&click=1500"

rem Mobile 390x844 (inside a 520x900 window; cropped afterwards)
call :shot 9 "%F1%" 520 900 mobile-ambient 4000 "%H%?w=390&h=844"
call :shot 10 "%F1%" 520 900 mobile-tap-1300 2800 "%H%?w=390&h=844&click=1500"
call :shot 11 "%F3%" 520 900 mobile3x-ambient 4000 "%H%?w=390&h=844"
call :shot 12 "%F3%" 520 900 mobile3x-tap-0800 2300 "%H%?w=390&h=844&click=1500"
call :shot 13 "%F3%" 520 900 mobile3x-tap-1300 2800 "%H%?w=390&h=844&click=1500"

timeout /t 4 /nobreak > nul
>> .verify\shoot-review-status.txt echo STEP_DONE
goto :eof

:shot
%EDGE% %~2 --user-data-dir="%CD%\.verify\edge-review-%1" --window-size=%3,%4 --virtual-time-budget=%6 --screenshot="%OUT%\%5.png" %7 > nul 2>&1
>> .verify\shoot-review-status.txt echo %5 EXIT=%ERRORLEVEL%
goto :eof
