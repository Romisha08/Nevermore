@echo off
cd /d c:\Users\romis\nevermore
call npx vitest --run src/realms/ThornveilConservatory/ThornveilConservatory.scene.test.tsx -t "records it once" > .verify\tv-trace2.log 2>&1
echo finished >> .verify\tv-trace2.log
