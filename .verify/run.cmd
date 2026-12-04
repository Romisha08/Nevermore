@echo off
rem Runs .verify\out\<name>.job.cmd and records stdout, stderr and the real exit code in separate files.
cd /d C:\Users\romis\nevermore
if exist .verify\out\%1.done del .verify\out\%1.done
call .verify\out\%1.job.cmd > .verify\out\%1.stdout.txt 2> .verify\out\%1.stderr.txt
> .verify\out\%1.exit.txt echo exit=%ERRORLEVEL%
> .verify\out\%1.done echo done
