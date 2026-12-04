@echo off
rem Temporary: detail captures after diagnosing shoot-review.cmd.
rem Desktop 3x frames (4098x2304, software raster) came out blank or half-painted and one crashed Edge;
rem mobile 3x (1560x2700, about the same pixel count as desktop 2x) was reliable, so desktop uses 2x here.
rem The reduced-motion captures hold every firefly still at a known position for single-firefly close-ups.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-review
set H=http://localhost:5173/.verify/harness.html
set F2=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --no-first-run
set F2R=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --no-first-run --force-prefers-reduced-motion
set F3R=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=3 --no-first-run --force-prefers-reduced-motion
for /d %%D in (.verify\edge-detail-*) do rmdir /s /q "%%D"
> .verify\shoot-detail-status.txt echo start

call :shot 0 "%F2%" 1366 768 warmup2x 6000 "%H%?w=1366&h=768"
call :shot 1 "%F2R%" 1366 768 desktop2x-still 4000 "%H%?w=1366&h=768"
call :shot 2 "%F2%" 1366 768 desktop2x-ambient 4000 "%H%?w=1366&h=768"
call :shot 3 "%F2%" 1366 768 desktop2x-tap-0300 1800 "%H%?w=1366&h=768&click=1500"
call :shot 4 "%F2%" 1366 768 desktop2x-tap-0800 2300 "%H%?w=1366&h=768&click=1500"
call :shot 5 "%F2%" 1366 768 desktop2x-tap-1300 2800 "%H%?w=1366&h=768&click=1500"
call :shot 6 "%F2%" 1366 768 desktop2x-tap-2200 3700 "%H%?w=1366&h=768&click=1500"
call :shot 7 "%F3R%" 520 900 mobile3x-still 4000 "%H%?w=390&h=844"

timeout /t 4 /nobreak > nul
>> .verify\shoot-detail-status.txt echo STEP_DONE
goto :eof

:shot
%EDGE% %~2 --user-data-dir="%CD%\.verify\edge-detail-%1" --window-size=%3,%4 --virtual-time-budget=%6 --screenshot="%OUT%\%5.png" %7 > nul 2>&1
>> .verify\shoot-detail-status.txt echo %5 EXIT=%ERRORLEVEL%
goto :eof
