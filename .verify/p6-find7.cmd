@echo off
cd /d C:\Users\romis\nevermore
findstr /n /c:"function thornveilTheme" /c:"function thornveilBirdsong" /c:"function thornveilWaterGentle" scripts\generate-placeholder-audio.mjs > .verify\p6-find7.log 2>&1
