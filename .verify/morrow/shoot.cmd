@echo off
rem Temporary: close-up sheet plus headless Edge previews of the processed Morrow on the hall.
cd /d "%~dp0..\.."
call node .verify\morrow\closeups.mjs > .verify\morrow\closeups.log 2>&1
>> .verify\morrow\closeups.log echo EXIT_CODE=%ERRORLEVEL%
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set PAGE=file:///%CD:\=/%/.verify/morrow/preview.html
set FLAGS=--headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=3000 --no-first-run --allow-file-access-from-files
for /d %%D in (.verify\morrow\edge-*) do rmdir /s /q "%%D"
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\morrow\edge-1" --window-size=1366,768 --screenshot="%CD%\.verify\morrow\hall-landscape.png" "%PAGE%" > nul 2>&1
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\morrow\edge-2" --window-size=520,900 --screenshot="%CD%\.verify\morrow\hall-portrait.png" "%PAGE%" > nul 2>&1
timeout /t 6 /nobreak > nul
call node .verify\morrow\hash.mjs > .verify\morrow\hash-after.log 2>&1
echo STEP_DONE
