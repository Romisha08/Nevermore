@echo off
cd /d C:\Users\romis\nevermore
(
findstr /n /c:"sit apart" /c:"Array(1)" /c:"+ Received" /c:"- Expected" /c:"overlaps" /c:"outside" /c:"keeper" .verify\p6-tests.log
echo ===
findstr /n /c:"wakes the workshop once" /c:"reads one line per beat" .verify\p6-tests.log
) > .verify\p6-grep.log 2>&1
