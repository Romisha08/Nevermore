@echo off
node .verify\draw-atlas.mjs > nul
if errorlevel 1 exit /b 1
node scripts\check-atlas-budget.mjs --art
if errorlevel 1 exit /b 1
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-atlas
set S=file:///%CD:\=/%/.verify/atlas-sheet.html
set F=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --no-first-run --allow-file-access-from-files
%EDGE% %F% --user-data-dir="%CD%\.verify\edge-atlas-1" --window-size=1100,1100 --virtual-time-budget=3000 --screenshot="%OUT%\world2.png" "%S%?mode=world&scale=0.5"
%EDGE% %F% --user-data-dir="%CD%\.verify\edge-atlas-2" --window-size=1920,1280 --virtual-time-budget=3000 --screenshot="%OUT%\kingdoms2.png" "%S%?mode=tiles"
%EDGE% %F% --user-data-dir="%CD%\.verify\edge-atlas-3" --window-size=1920,1280 --virtual-time-budget=3000 --screenshot="%OUT%\kingdoms2-visited.png" "%S%?mode=tiles&visited=1"
echo shots done
