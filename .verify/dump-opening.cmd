@echo off
rem Temporary: dump the rendered DOM of / (the opening) from headless Edge, to check the firefly SVGs are mounted.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if exist .verify\edge-dump-open rmdir /s /q .verify\edge-dump-open
%EDGE% --headless=new --disable-gpu --virtual-time-budget=6000 --no-first-run --window-size=1366,768 --user-data-dir="%CD%\.verify\edge-dump-open" --dump-dom "http://localhost:5173/" > .verify\opening-dom.html 2> .verify\opening-dom.err
> .verify\dump-opening-status.txt echo EXIT=%ERRORLEVEL%
timeout /t 3 /nobreak > nul
>> .verify\dump-opening-status.txt echo STEP_DONE
