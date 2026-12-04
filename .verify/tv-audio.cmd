@echo off
rem Thornveil task 5.10: write only the missing Thornveil WAVs (no --force, so nothing existing changes).
cd /d c:\Users\romis\nevermore
findstr /c:"seed: 1061" /c:"seed: 1062" /c:"seed: 1063" scripts\generate-placeholder-audio.mjs > .verify\tv-audio.log
call npm run audio:placeholders >> .verify\tv-audio.log 2>&1
echo audio=%ERRORLEVEL% >> .verify\tv-audio.log
dir /b public\audio\music public\audio\ambience\thornveil-conservatory >> .verify\tv-audio.log
