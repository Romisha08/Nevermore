@echo off
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-atlas
if not exist "%OUT%" mkdir "%OUT%"
set S=file:///%CD:\=/%/.verify/atlas-sheet.html
set F=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --no-first-run --allow-file-access-from-files
%EDGE% %F% --user-data-dir="%CD%\.verify\edge-atlas-1" --window-size=1100,1100 --virtual-time-budget=3000 --screenshot="%OUT%\world.png" "%S%?mode=world&scale=0.5"
echo world=%ERRORLEVEL%
%EDGE% %F% --user-data-dir="%CD%\.verify\edge-atlas-2" --window-size=1920,1280 --virtual-time-budget=3000 --screenshot="%OUT%\kingdoms.png" "%S%?mode=tiles"
echo kingdoms=%ERRORLEVEL%
dir /b "%OUT%"
