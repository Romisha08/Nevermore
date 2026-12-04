@echo off
rem Temporary: after the max-w-none fix, re-run the proven 2x/3x detail captures and crops, with timestamps.
cd /d "%~dp0.."
> .verify\recapture-status.txt echo start %DATE% %TIME%
findstr /c:"max-w-none" src\scenes\Opening\components\FireflySprite.tsx >> .verify\recapture-status.txt
if exist .verify\shots-review\desktop2x-still.png del .verify\shots-review\desktop2x-still.png
if exist .verify\shots-review\mobile3x-still.png del .verify\shots-review\mobile3x-still.png
call .verify\shoot-detail.cmd
>> .verify\recapture-status.txt echo shots done %TIME%
type .verify\shoot-detail-status.txt >> .verify\recapture-status.txt
call node .verify\crop-detail.mjs > .verify\crop-detail.log 2>&1
>> .verify\crop-detail.log echo EXIT_CODE=%ERRORLEVEL%
>> .verify\recapture-status.txt echo crops done %TIME%
dir .verify\shots-review\desktop2x-still.png .verify\shots-review\detail-desktop-left-still.png >> .verify\recapture-status.txt
>> .verify\recapture-status.txt echo STEP_DONE
