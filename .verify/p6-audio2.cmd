@echo off
cd /d C:\Users\romis\nevermore
rem Only the Atelier music file written a minute ago by this phase is removed and regenerated.
del public\audio\music\peculiar-atelier.wav
call npm run audio:placeholders > .verify\p6-audio2.log 2>&1
echo exit %ERRORLEVEL% >> .verify\p6-audio2.log
