@echo off
cd /d C:\Users\romis\nevermore
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --legacy-vignette --tag before-still > .verify\c42x-before-1920.log 2>&1
echo before1920 %ERRORLEVEL% > .verify\c42x-run.status
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --tag after-still > .verify\c42x-after-1920.log 2>&1
echo after1920 %ERRORLEVEL% >> .verify\c42x-run.status
call node .verify\crypt-diff.mjs hub-before-still-1920x1080.png hub-after-still-1920x1080.png diff-still-1920x1080.png > .verify\c42x-diff-1920.log 2>&1
echo diff1920 %ERRORLEVEL% >> .verify\c42x-run.status
echo done >> .verify\c42x-run.status
