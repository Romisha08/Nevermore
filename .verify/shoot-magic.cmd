@echo off
rem Temporary: real-browser captures of the opening's wisps, fireflies and lantern tap (headless Edge, virtual time).
rem Width and height are separate arguments: cmd splits arguments on commas.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-magic
set H=http://localhost:5173/.verify/harness.html
set FLAGS=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --no-first-run
if exist "%OUT%" rmdir /s /q "%OUT%"
mkdir "%OUT%"
for /d %%D in (.verify\edge-magic-*) do rmdir /s /q "%%D"
> .verify\shoot-magic-status.txt echo start

rem Desktop 1366x768: ambient at two moments, then the tap at +0.5 s, +1.3 s and +2.2 s, then the approach
call :shot 1 1366 768 desktop-ambient-a 3000 "%H%?w=1366&h=768"
call :shot 2 1366 768 desktop-ambient-b 9000 "%H%?w=1366&h=768"
call :shot 3 1366 768 desktop-tap-0500 2000 "%H%?w=1366&h=768&click=1500"
call :shot 4 1366 768 desktop-tap-1300 2800 "%H%?w=1366&h=768&click=1500"
call :shot 5 1366 768 desktop-tap-2200 3700 "%H%?w=1366&h=768&click=1500"
call :shot 6 1366 768 desktop-approach 7000 "%H%?w=1366&h=768&click=1500"

rem Mobile 390x844 (inside a 520x900 window; cropped afterwards)
call :shot 7 520 900 mobile-ambient 3000 "%H%?w=390&h=844"
call :shot 8 520 900 mobile-tap-1300 2800 "%H%?w=390&h=844&click=1500"
call :shot 9 520 900 mobile-approach 7000 "%H%?w=390&h=844&click=1500"

timeout /t 6 /nobreak > nul
call node .verify\crop-magic.mjs > .verify\crop-magic.log 2>&1
>> .verify\crop-magic.log echo EXIT_CODE=%ERRORLEVEL%
echo STEP_DONE
goto :eof

:shot
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-magic-%1" --window-size=%2,%3 --virtual-time-budget=%5 --screenshot="%OUT%\%4.png" %6 > nul 2>&1
>> .verify\shoot-magic-status.txt echo %4 EXIT=%ERRORLEVEL%
goto :eof
