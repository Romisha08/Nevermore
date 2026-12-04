@echo off
cd /d C:\Users\romis\nevermore
(
findstr /n /i /c:"ATELIER" /c:"export const COLOR_" src\core\tokens\tokens.ts
echo === tokens index
type src\core\tokens\index.ts
echo === useRealmAudio usage of snap
findstr /s /n /c:"atelier.snap" src\*.ts src\*.tsx
echo === ActivityFrame props
findstr /n /c:"interface" /c:"Props" src\ui\ActivityFrame\ActivityFrame.tsx
echo === shell ActivityView render
findstr /n /c:"View" /c:"demoRequest" src\ui\RealmShell\RealmShell.tsx
) > .verify\p6-find6.log 2>&1
