@echo off
rem Task 4.2 budget fix, final comparison with the corrected capture (virtual screen, explicit clip).
cd /d C:\Users\romis\nevermore
call node .verify\crypt-hub-shot.mjs 1366 768 --still --legacy-vignette --tag before-still > .verify\c42z-before-1366.log 2>&1
echo before1366 %ERRORLEVEL% > .verify\c42z-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --legacy-vignette --tag before-still > .verify\c42z-before-1920.log 2>&1
echo before1920 %ERRORLEVEL% >> .verify\c42z-run.status
call node .verify\crypt-hub-shot.mjs 1366 768 --still --tag after-still > .verify\c42z-after-1366.log 2>&1
echo after1366 %ERRORLEVEL% >> .verify\c42z-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --tag after-still > .verify\c42z-after-1920.log 2>&1
echo after1920 %ERRORLEVEL% >> .verify\c42z-run.status
call node .verify\crypt-hub-shot.mjs 1366 768 > .verify\c42z-moving-1366.log 2>&1
echo moving1366 %ERRORLEVEL% >> .verify\c42z-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 > .verify\c42z-moving-1920.log 2>&1
echo moving1920 %ERRORLEVEL% >> .verify\c42z-run.status
call node .verify\crypt-diff.mjs hub-before-still-1366x768.png hub-after-still-1366x768.png diff-still-1366x768.png > .verify\c42z-diff-1366.log 2>&1
echo diff1366 %ERRORLEVEL% >> .verify\c42z-run.status
call node .verify\crypt-diff.mjs hub-before-still-1920x1080.png hub-after-still-1920x1080.png diff-still-1920x1080.png > .verify\c42z-diff-1920.log 2>&1
echo diff1920 %ERRORLEVEL% >> .verify\c42z-run.status
echo done >> .verify\c42z-run.status
