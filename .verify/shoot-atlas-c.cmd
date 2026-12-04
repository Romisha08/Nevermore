@echo off
rem Group C review: headless Edge screenshots of the running Atlas from vite preview (port 4173).
rem Real-time wait (--timeout), not virtual time: Framer Motion's fade runs on the browser's
rem own animation clock, which virtual time does not advance.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set OUT=%CD%\.verify\shots-atlas-c
set URL=http://localhost:4173/atlas
set FLAGS=--headless=new --hide-scrollbars --force-device-scale-factor=1 --timeout=15000 --no-first-run
if not exist "%OUT%" mkdir "%OUT%"
> .verify\run\shoot-c.status echo start
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-c-1" --window-size=1920,1080 --screenshot="%OUT%\desktop-1920x1080.png" "%URL%" > nul 2>&1
>> .verify\run\shoot-c.status echo 1920 EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-c-2" --window-size=1280,720 --screenshot="%OUT%\laptop-1280x720.png" "%URL%" > nul 2>&1
>> .verify\run\shoot-c.status echo 1280 EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-c-3" --window-size=3440,1440 --screenshot="%OUT%\ultrawide-3440x1440.png" "%URL%" > nul 2>&1
>> .verify\run\shoot-c.status echo 3440 EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-c-4" --window-size=390,844 --screenshot="%OUT%\phone-390x844.png" "%URL%" > nul 2>&1
>> .verify\run\shoot-c.status echo 390 EXIT=%ERRORLEVEL%
%EDGE% %FLAGS% --user-data-dir="%CD%\.verify\edge-c-5" --window-size=1920,1080 --screenshot="%OUT%\desktop-lite-1920x1080.png" "%URL%?atlasDetail=lite" > nul 2>&1
>> .verify\run\shoot-c.status echo lite EXIT=%ERRORLEVEL%
timeout /t 6 /nobreak > nul
for /d %%D in (.verify\edge-c-*) do rmdir /s /q "%%D"
>> .verify\run\shoot-c.status echo STEP_DONE
