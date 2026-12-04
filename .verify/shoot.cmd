@echo off
rem Temporary: headless Edge screenshots of the preview pages.
rem Each shot uses its own profile folder, so a launch never hands off to an earlier instance.
rem Edge's own output goes to nul: its helper processes keep inherited handles open.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots
set PAGES=file:///%CD:\=/%/.verify/preview
set FLAGS=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=3000 --no-first-run
if exist "%OUT%" rmdir /s /q "%OUT%"
mkdir "%OUT%"
for /d %%D in (.verify\edge-*) do rmdir /s /q "%%D"
> .verify\shoot-status.txt echo start

%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-1" --window-size=1600,900 --screenshot="%OUT%\desktop-1600x900.png" "%PAGES%/scene.html?w=1600&h=900" > nul 2>&1
>> .verify\shoot-status.txt echo desktop EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-2" --window-size=1600,900 --screenshot="%OUT%\desktop-doors-closed-1600x900.png" "%PAGES%/scene.html?w=1600&h=900&doors=closed" > nul 2>&1
>> .verify\shoot-status.txt echo desktop-closed EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-3" --window-size=390,844 --screenshot="%OUT%\portrait-390x844.png" "%PAGES%/scene.html?w=390&h=844" > nul 2>&1
>> .verify\shoot-status.txt echo portrait EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-4" --window-size=390,844 --screenshot="%OUT%\portrait-after-approach-390x844.png" "%PAGES%/scene.html?w=390&h=844&approach=end" > nul 2>&1
>> .verify\shoot-status.txt echo portrait-approach EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-5" --window-size=390,844 --screenshot="%OUT%\portrait-doors-closed-390x844.png" "%PAGES%/scene.html?w=390&h=844&doors=closed" > nul 2>&1
>> .verify\shoot-status.txt echo portrait-closed EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-6" --window-size=1640,1000 --screenshot="%OUT%\layers.png" "%PAGES%/layers.html" > nul 2>&1
>> .verify\shoot-status.txt echo layers EXIT=%ERRORLEVEL%

rem Edge writes the file shortly after exiting; wait before reading sizes.
timeout /t 6 /nobreak > nul
call node .verify\png-size.mjs > .verify\png-size.txt 2>&1
echo STEP_DONE
