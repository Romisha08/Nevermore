@echo off
cd /d c:\Users\romis\nevermore
node .verify\thornveil-p5-shots.mjs > .verify\tv-p5.log 2>&1
echo shots=%ERRORLEVEL% >> .verify\tv-p5.log
