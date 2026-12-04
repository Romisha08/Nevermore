@echo off
cd /d C:\Users\romis\nevermore
(
echo === contentPicker
type src\core\realm\contentPicker.ts
echo === shell discoverables and character use
findstr /n /c:"CHARACTER_BUTTON_OFFSET" /c:"characterAt" /c:"discoverables" /c:"onCharacter" /c:"repeatGreeting" /c:"say(" src\ui\RealmShell\RealmShell.tsx src\ui\RealmShell\useRealmShell.ts
echo === realm hooks dir
dir /b src\core\realm\hooks
echo === core realm dir
dir /b src\core\realm
echo === useRealmAudio
type src\core\realm\hooks\useRealmAudio.ts
echo === thornveil scene test head
findstr /n /c:"describe(" /c:"it(" src\realms\ThornveilConservatory\ThornveilConservatory.scene.test.tsx
echo === protected allowed list
findstr /n /c:"PeculiarAtelier" /c:"ALLOWED" .verify\spec04-protected-check.mjs
echo === realmLoaders
findstr /s /n /c:"peculiar-atelier" src\core\routing\*.ts src\core\routing\*.tsx
) > .verify\p6-find2.log 2>&1
