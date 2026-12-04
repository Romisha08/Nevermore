@echo off
rem Temporary: dump the rendered DOM of /intro from headless Edge.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if exist .verify\edge-dump rmdir /s /q .verify\edge-dump
if exist .verify\edge-dump2 rmdir /s /q .verify\edge-dump2
%EDGE% --headless=old --disable-gpu --virtual-time-budget=15000 --no-first-run --window-size=1366,768 --user-data-dir="%CD%\.verify\edge-dump" --dump-dom "http://localhost:5173/intro" > .verify\intro-dom.html 2> .verify\intro-dom.err
%EDGE% --headless --disable-gpu --virtual-time-budget=15000 --no-first-run --window-size=1366,768 --user-data-dir="%CD%\.verify\edge-dump2" --dump-dom "http://localhost:5173/intro" > .verify\intro-dom2.html 2> .verify\intro-dom2.err
timeout /t 4 /nobreak > nul
echo STEP_DONE
