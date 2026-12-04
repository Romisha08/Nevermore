@echo off
cd /d C:\Users\romis\nevermore
findstr /n /c:"FAIL" /c:"AssertionError" /c:"Tests " /c:"Expected" /c:"Received" /c:"expected" .verify\pa1-fix-tests.log > .verify\pa1-grep.log 2>&1
echo done >> .verify\pa1-grep.log
