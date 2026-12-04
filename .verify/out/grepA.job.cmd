@echo off
findstr /c:"FAIL" /c:"Test Files" /c:"Tests " /c:"Error:" /c:"AssertionError" /c:"lint" /c:"warning" .verify\out\chkA.stdout.txt .verify\out\chkA.stderr.txt
exit /b 0
