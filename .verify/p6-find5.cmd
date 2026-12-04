@echo off
cd /d C:\Users\romis\nevermore
(
dir /b src\ui\RealmShell\__fixtures__
dir /b src\core\progress
findstr /n /c:"export function" /c:"creation" src\core\progress\merge.ts
) > .verify\p6-find5.log 2>&1
