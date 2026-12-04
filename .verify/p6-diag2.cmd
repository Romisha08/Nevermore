@echo off
cd /d C:\Users\romis\nevermore
call npx vitest --run src/realms/PeculiarAtelier/PeculiarAtelier.scene.test.tsx > .verify\p6-diag2.txt 2>&1
echo diag=%ERRORLEVEL% >> .verify\p6-diag2.txt
echo DONE >> .verify\p6-diag2.txt
