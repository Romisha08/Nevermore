@echo off
cd /d C:\Users\romis\nevermore
call node .verify\crypt-diff.mjs hub-before-still-1366x768.png hub-after-still-1366x768.png diff-still-1366x768.png > .verify\c42v-diff-1366.log 2>&1
echo diff1366 %ERRORLEVEL% > .verify\c42v-diff.status
call node .verify\crypt-diff.mjs hub-before-still-1920x1080.png hub-after-still-1920x1080.png diff-still-1920x1080.png > .verify\c42v-diff-1920.log 2>&1
echo diff1920 %ERRORLEVEL% >> .verify\c42v-diff.status
echo done >> .verify\c42v-diff.status
