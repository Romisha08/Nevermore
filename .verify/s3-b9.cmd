@echo off
rem Spec 03 task B9: focused checks. Each step gets its own .out, .err and .code file.
setlocal
set "HERE=%~dp0"
cd /d "%HERE%.."
call "%HERE%s3-run.cmd" b9-test npx vitest --run src/scenes/Atlas/atlasAssets.test.ts
call "%HERE%s3-run.cmd" b9-art node scripts\check-atlas-budget.mjs --art
> "%HERE%run\b9-all.done" echo done
endlocal
