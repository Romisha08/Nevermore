@echo off
cd /d C:\Users\romis\nevermore
call npx vitest --run src/core/routing/realmRoute.test.tsx src/core/routing/routes.test.tsx > .verify\p6-route.txt 2>&1
echo route=%ERRORLEVEL% >> .verify\p6-route.txt
echo DONE >> .verify\p6-route.txt
