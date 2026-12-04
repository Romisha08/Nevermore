@echo off
cd /d C:\Users\romis\nevermore
findstr /n /c:"lowPass(chord" /c:"function atelierTheme" scripts\generate-placeholder-audio.mjs > .verify\p6-find8.log 2>&1
