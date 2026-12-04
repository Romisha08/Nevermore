@echo off
cd /d C:\Users\romis\nevermore
rem Dev server on 5173 and vite preview (the current build) on 4173 must be running.
call node .verify\pa1-reveal-probe.mjs http://localhost:5173 dev > .verify\pa1-probe-dev.log 2>&1
call node .verify\pa1-reveal-probe.mjs http://localhost:4173 build > .verify\pa1-probe-build.log 2>&1
echo done > .verify\pa1-probe.status
