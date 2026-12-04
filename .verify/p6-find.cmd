@echo off
cd /d C:\Users\romis\nevermore
(
findstr /n /c:"### 6.13" /c:"### 6.14" /c:"### 6.15" /c:"### 6.16" /c:"### 7.5" /c:"### 7.6" /c:"### 6.0" /c:"### 6.1 " /c:"### 6.12" /c:"### 6.10" /c:"### 7.4" /c:"### 3.3" /c:"### 3.4" /c:"## 8." /c:"### 9.5" /c:"### 9.1" .kiro\specs\04-playable-realms\design.md
echo ===
findstr /n /c:"creations" /c:"Creation" src\core\types\progress.ts src\core\progress\progressStore.ts
echo ===
dir /b /s src\realms\ThornveilConservatory\*.ts src\realms\ThornveilConservatory\*.tsx
echo ===
dir /b /s src\realms\PeculiarAtelier
echo ===
dir /b src\ui
) > .verify\p6-find.log 2>&1
