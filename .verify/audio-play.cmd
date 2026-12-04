@echo off
rem Headless Edge: load and play each Atlas sound, then dump the result DOM.
cd /d "%~dp0.."
set EDGE="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
set PAGE=file:///%CD:\=/%/.verify/audio-play.html
%EDGE% --headless=new --disable-gpu --no-first-run --allow-file-access-from-files --autoplay-policy=no-user-gesture-required --timeout=15000 --user-data-dir="%CD%\.verify\edge-audio" --dump-dom "%PAGE%" > .verify\run\audio-play.html 2> nul
> .verify\run\audio-play.code echo %ERRORLEVEL%
timeout /t 3 /nobreak > nul
rmdir /s /q .verify\edge-audio 2> nul
> .verify\run\audio-play.done echo done
