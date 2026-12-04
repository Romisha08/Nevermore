@echo off
rem Temporary: read-only scan for writing the F2 integration tests.
cd /d "%~dp0.."
set O=.verify\f2-scan.txt
> %O% echo === framer-motion imports (non-test)
findstr /s /n /c:"framer-motion" src\*.tsx src\*.ts > .verify\f2-tmp.txt
findstr /v /c:".test." .verify\f2-tmp.txt >> %O%
>> %O% echo === motion.X usages (non-test)
findstr /s /n /r /c:"<motion\.[a-z]*" src\*.tsx > .verify\f2-tmp.txt
findstr /v /c:".test." .verify\f2-tmp.txt >> %O%
>> %O% echo === progress and routing exports
findstr /n /c:"export" src\core\progress\progressStore.ts src\core\progress\index.ts src\core\routing\index.ts src\core\routing\RouteStubs.tsx src\hooks\useProgress.ts >> %O%
>> %O% echo === app shell
dir /b src >> %O%
findstr /s /n /c:"RouterProvider" src\*.tsx >> %O%
>> %O% echo STEP_DONE
