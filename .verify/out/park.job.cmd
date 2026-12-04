@echo off
if not exist .verify\atlas-audio-pending\atlas mkdir .verify\atlas-audio-pending\atlas
if not exist .verify\atlas-audio-pending\sfx\ui mkdir .verify\atlas-audio-pending\sfx\ui
move /y public\audio\atlas\atlas-theme.wav .verify\atlas-audio-pending\atlas\ || exit /b 1
move /y public\audio\atlas\sea-night.wav .verify\atlas-audio-pending\atlas\ || exit /b 1
move /y public\audio\atlas\wind-chimes.wav .verify\atlas-audio-pending\atlas\ || exit /b 1
move /y public\audio\sfx\ui\realm-select.wav .verify\atlas-audio-pending\sfx\ui\ || exit /b 1
move /y public\audio\sfx\ui\realm-enter.wav .verify\atlas-audio-pending\sfx\ui\ || exit /b 1
rmdir public\audio\atlas
dir /b /s public\audio\*.wav
