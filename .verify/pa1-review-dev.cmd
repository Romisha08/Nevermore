@echo off
cd /d C:\Users\romis\nevermore
call node .verify\pa1-review.mjs http://localhost:5173 dev > .verify\pa1-review-dev.log 2>&1
echo review-dev %ERRORLEVEL% > .verify\pa1-review-dev.status
