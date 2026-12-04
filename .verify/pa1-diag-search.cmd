@echo off
cd /d C:\Users\romis\nevermore
(
echo === main.tsx
type src\main.tsx
echo === navigate to realm in src\scenes
findstr /s /n /c:"/realm/" src\scenes\*.tsx src\scenes\*.ts
echo === entranceSeen writers
findstr /s /n /c:"markEntranceSeen" src\*.ts src\*.tsx
echo === persist name
findstr /s /n /c:"nevermore-progress" src\core\progress\*.ts
echo === vite scripts
findstr /n /c:"\"dev\"" /c:"\"preview\"" package.json
) > .verify\pa1-diag-search.log 2>&1
echo done >> .verify\pa1-diag-search.log
