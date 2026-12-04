@echo off
cd /d c:\Users\romis\nevermore
node .verify\thornveil-shots.mjs > .verify\tv-shots.log 2>&1
echo shots=%ERRORLEVEL% >> .verify\tv-shots.log
