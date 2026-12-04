@echo off
setlocal
set "HERE=%~dp0"
cd /d "%HERE%.."
call "%HERE%s3-run.cmd" diag2-build npx vite build
call "%HERE%s3-run.cmd" diag2 node .verify\cdp-hoverdiag.mjs
call "%HERE%s3-run.cmd" diag3 node .verify\cdp-hoverdiag.mjs
> "%HERE%run\diag2-all.done" echo done
endlocal
