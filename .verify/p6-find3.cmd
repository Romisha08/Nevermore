@echo off
cd /d C:\Users\romis\nevermore
(
findstr /s /n /i /c:"Art District" /c:"Inventorium" .kiro\specs\04-playable-realms\*.md .kiro\steering\*.md
echo === requirements R15
findstr /n /c:"REQ-R15" .kiro\specs\04-playable-realms\requirements.md
echo === shell
type src\ui\RealmShell\useRealmShell.ts
) > .verify\p6-find3.log 2>&1
