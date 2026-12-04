@echo off
findstr /n /c:"finds the generated audio files" /c:"toBe(11)" /c:"glob" /c:".wav" src\scenes\Opening\openingSequence.test.ts
exit /b 0
