@echo off
cd /d C:\Users\romis\nevermore
(
findstr /n /c:"@keyframes" src\styles\keyframes.css
echo === animate classes
findstr /n /c:".animate-" src\styles\keyframes.css
echo === ui index
type src\ui\index.ts
echo === renderRealm fixture
type src\ui\RealmShell\__fixtures__\renderRealm.tsx
echo === ThornveilEntrance test head
findstr /n /c:"vi.mock" /c:"installResizeObserver" /c:"import " src\realms\ThornveilConservatory\components\ThornveilEntrance.test.tsx
echo === activityIds
findstr /n /c:"peculiar" src\core\realm\activityIds.ts
echo === restoration
findstr /n /c:"export" src\core\realm\restoration.ts
echo === progressStore merge creations
findstr /n /c:"sanitize" /c:"function clean" /c:"creation" src\core\progress\progressStore.ts
) > .verify\p6-find4.log 2>&1
