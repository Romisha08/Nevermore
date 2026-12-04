@echo off
rem Temporary: actual-size (1x) previews after the max-w-none fix. Requires the dev server on :5173.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-review
set H=http://localhost:5173/.verify/harness.html
set F1=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --no-first-run
for /d %%D in (.verify\edge-1x-*) do rmdir /s /q "%%D"
> .verify\shoot-1x-status.txt echo start %TIME%
call :shot 0 1366 768 warmup1x 6000 "%H%?w=1366&h=768"
call :shot 1 1366 768 final-desktop-ambient 4000 "%H%?w=1366&h=768"
call :shot 2 1366 768 final-desktop-tap-0800 2300 "%H%?w=1366&h=768&click=1500"
call :shot 3 520 900 final-mobile-ambient-raw 4000 "%H%?w=390&h=844"
call :shot 4 520 900 final-mobile-tap-0800-raw 2300 "%H%?w=390&h=844&click=1500"
timeout /t 3 /nobreak > nul
call node .verify\crop-1x.mjs > .verify\crop-1x.log 2>&1
>> .verify\crop-1x.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\shoot-1x-status.txt echo STEP_DONE %TIME%
goto :eof

:shot
%EDGE% %F1% --user-data-dir="%CD%\.verify\edge-1x-%1" --window-size=%2,%3 --virtual-time-budget=%5 --screenshot="%OUT%\%4.png" %6 > nul 2>&1
>> .verify\shoot-1x-status.txt echo %4 EXIT=%ERRORLEVEL%
goto :eof
