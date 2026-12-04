@echo off
rem Dump the rendered /atlas DOM and the browser console from vite preview.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
%EDGE% --headless=new --no-first-run --virtual-time-budget=6000 --window-size=1920,1080 --enable-logging=stderr --v=0 --user-data-dir="%CD%\.verify\edge-dump-c" --dump-dom "http://localhost:4173/atlas" > .verify\run\atlas-dom.html 2> .verify\run\atlas-console.txt
timeout /t 3 /nobreak > nul
rmdir /s /q .verify\edge-dump-c 2> nul
> .verify\run\atlas-dom.done echo done
