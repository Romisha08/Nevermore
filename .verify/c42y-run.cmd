@echo off
cd /d C:\Users\romis\nevermore
call node .verify\crypt-hub-shot.mjs 1920 1080 --still --tag probe > .verify\c42y-probe.log 2>&1
echo probe %ERRORLEVEL% > .verify\c42y-run.status
echo done >> .verify\c42y-run.status
