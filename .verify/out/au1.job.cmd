@echo off
node scripts\generate-placeholder-audio.mjs
if errorlevel 1 exit /b 1
node scripts\generate-placeholder-audio.mjs --force --out .verify\audio-run-a
if errorlevel 1 exit /b 1
node scripts\generate-placeholder-audio.mjs --force --out .verify\audio-run-b
if errorlevel 1 exit /b 1
fc /b .verify\audio-run-a\atlas\atlas-theme.wav .verify\audio-run-b\atlas\atlas-theme.wav > nul || exit /b 2
fc /b .verify\audio-run-a\atlas\sea-night.wav .verify\audio-run-b\atlas\sea-night.wav > nul || exit /b 2
fc /b .verify\audio-run-a\atlas\wind-chimes.wav .verify\audio-run-b\atlas\wind-chimes.wav > nul || exit /b 2
fc /b .verify\audio-run-a\sfx\ui\realm-select.wav .verify\audio-run-b\sfx\ui\realm-select.wav > nul || exit /b 2
fc /b .verify\audio-run-a\sfx\ui\realm-enter.wav .verify\audio-run-b\sfx\ui\realm-enter.wav > nul || exit /b 2
fc /b .verify\audio-run-a\atlas\atlas-theme.wav public\audio\atlas\atlas-theme.wav > nul || exit /b 3
echo determinism ok
node .verify\spec03-protected-check.mjs
