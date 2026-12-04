@echo off
rem B9 contact sheet: headless Edge screenshots of .verify\atlas-sheet.html.
rem Each shot uses its own profile folder. Edge output goes to nul (helper processes keep handles open).
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-atlas-b9
set PAGE=file:///%CD:\=/%/.verify/atlas-sheet.html
set FLAGS=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=3000 --no-first-run --allow-file-access-from-files
if not exist "%OUT%" mkdir "%OUT%"
> .verify\run\shoot-b9.status echo start
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-b9-1" --window-size=1100,1100 --screenshot="%OUT%\world-unvisited.png" "%PAGE%?mode=world&scale=0.5" > nul 2>&1
>> .verify\run\shoot-b9.status echo world-unvisited EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-b9-2" --window-size=1100,1100 --screenshot="%OUT%\world-visited.png" "%PAGE%?mode=world&scale=0.5&visited=1" > nul 2>&1
>> .verify\run\shoot-b9.status echo world-visited EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-b9-3" --window-size=1920,1280 --screenshot="%OUT%\tiles-unvisited.png" "%PAGE%?mode=tiles" > nul 2>&1
>> .verify\run\shoot-b9.status echo tiles-unvisited EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-b9-4" --window-size=1920,1280 --screenshot="%OUT%\tiles-visited.png" "%PAGE%?mode=tiles&visited=1" > nul 2>&1
>> .verify\run\shoot-b9.status echo tiles-visited EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-b9-5" --window-size=1600,2200 --screenshot="%OUT%\parts.png" "%PAGE%?mode=parts" > nul 2>&1
>> .verify\run\shoot-b9.status echo parts EXIT=%ERRORLEVEL%
timeout /t 6 /nobreak > nul
for /d %%D in (.verify\edge-b9-*) do rmdir /s /q "%%D"
>> .verify\run\shoot-b9.status echo STEP_DONE
