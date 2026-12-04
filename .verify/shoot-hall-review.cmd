@echo off
rem Temporary: desktop and tablet screenshots of /intro for the floating-lantern review.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-app
set FLAGS=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=15000 --no-first-run
if not exist "%OUT%" mkdir "%OUT%"
for /d %%D in (.verify\edge-review-*) do rmdir /s /q "%%D"
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-review-1" --window-size=1366,768 --screenshot="%OUT%\lanterns-1366x768.png" "http://localhost:5173/intro" > nul 2>&1
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-review-2" --window-size=1920,1080 --screenshot="%OUT%\lanterns-1920x1080.png" "http://localhost:5173/intro" > nul 2>&1
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-review-3" --window-size=1024,768 --screenshot="%OUT%\lanterns-1024x768.png" "http://localhost:5173/intro" > nul 2>&1
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-review-4" --window-size=768,1024 --screenshot="%OUT%\lanterns-768x1024.png" "http://localhost:5173/intro" > nul 2>&1
timeout /t 6 /nobreak > nul
echo STEP_DONE
