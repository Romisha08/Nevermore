@echo off
cd /d C:\Users\romis\nevermore
call node .verify\crypt-hub-shot.mjs 1366 768 --still --legacy-vignette --tag before-still > .verify\c42w-before-1366.log 2>&1
echo before1366 %ERRORLEVEL% > .verify\c42w-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --legacy-vignette --tag before-still > .verify\c42w-before-1920.log 2>&1
echo before1920 %ERRORLEVEL% >> .verify\c42w-run.status
call node .verify\crypt-hub-shot.mjs 1366 768 --still --tag after-still > .verify\c42w-after-1366.log 2>&1
echo after1366 %ERRORLEVEL% >> .verify\c42w-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --tag after-still > .verify\c42w-after-1920.log 2>&1
echo after1920 %ERRORLEVEL% >> .verify\c42w-run.status
call node .verify\crypt-hub-shot.mjs 1366 768 > .verify\c42w-moving-1366.log 2>&1
echo moving1366 %ERRORLEVEL% >> .verify\c42w-run.status
call node .verify\crypt-diff.mjs hub-before-still-1366x768.png hub-after-still-1366x768.png diff-still-1366x768.png > .verify\c42w-diff-1366.log 2>&1
echo diff1366 %ERRORLEVEL% >> .verify\c42w-run.status
call node .verify\crypt-diff.mjs hub-before-still-1920x1080.png hub-after-still-1920x1080.png diff-still-1920x1080.png > .verify\c42w-diff-1920.log 2>&1
echo diff1920 %ERRORLEVEL% >> .verify\c42w-run.status
echo done >> .verify\c42w-run.status
