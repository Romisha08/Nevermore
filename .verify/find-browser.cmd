@echo off
cd /d "%~dp0.."
> .verify\browser.log echo Searching...
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" >> .verify\browser.log echo FOUND "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" >> .verify\browser.log echo FOUND "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" >> .verify\browser.log echo FOUND "C:\Program Files\Google\Chrome\Application\chrome.exe"
if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" >> .verify\browser.log echo FOUND "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
>> .verify\browser.log echo DONE
echo STEP_DONE
