@echo off
cd /d c:\Users\romis\nevermore
call npx eslint src/realms/PeculiarAtelier > .verify\p6-lint.txt 2>&1
echo lint=%ERRORLEVEL% >> .verify\p6-lint.txt
echo DONE >> .verify\p6-lint.txt
