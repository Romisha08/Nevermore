@echo off
node .verify\draw-atlas.mjs
if errorlevel 1 exit /b 1
echo ===== art check
node scripts\check-atlas-budget.mjs --art
