@echo off
cd /d C:\Users\romis\nevermore
call .verify\pa1-check.cmd
call .verify\pa1-build-shots.cmd
echo round2 done > .verify\pa1-round2.status
