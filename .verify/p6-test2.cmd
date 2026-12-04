@echo off
cd /d C:\Users\romis\nevermore
call npm test > .verify\p6-test2.txt 2>&1
echo test=%ERRORLEVEL% > .verify\p6-test2.status
echo DONE >> .verify\p6-test2.status
