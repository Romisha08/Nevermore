@echo off
rem Temporary: read-only scan of the current state before planning Group F.
cd /d "%~dp0.."
set O=.verify\f-scan.txt
> %O% echo === design.md section 12
findstr /n /c:"## 12" .kiro\specs\02-opening-experience\design.md >> %O%
>> %O% echo === design-system.md: section 12 entries already present?
findstr /n /i /c:"35" /c:"linear" /c:"artboard" /c:"story beat" .kiro\steering\design-system.md >> %O%
>> %O% echo === tests mentioning crossfade / replay / release
findstr /s /n /i /c:"crossfade" /c:"replay" /c:"releaseSoundscape" src\scenes\*.test.tsx src\app\*.test.tsx src\*.integration.test.tsx >> %O%
>> %O% echo === SocietyIntro and routing files
dir /b src\scenes\SocietyIntro >> %O%
dir /b src\core\routing >> %O%
>> %O% echo === spec mentions of wisps / fireflies
findstr /n /i /c:"wisp" /c:"firefl" .kiro\specs\02-opening-experience\design.md .kiro\specs\02-opening-experience\tasks.md .kiro\specs\02-opening-experience\requirements.md >> %O%
>> %O% echo === top-level files
dir /b >> %O%
>> %O% echo STEP_DONE
