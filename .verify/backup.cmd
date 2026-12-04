@echo off
rem Temporary: full copy of the project before Group F. Read-only on the source; never deletes anything.
rem robocopy /E copies all subfolders (including empty ones). No /MIR, /MOV or /PURGE, so the source is untouched.
set SRC=c:\Users\romis\nevermore
set DST=c:\Users\romis\nevermore-backup-before-group-f
> "%SRC%\.verify\backup-status.txt" echo start %DATE% %TIME%
if exist "%DST%" (
  >> "%SRC%\.verify\backup-status.txt" echo DESTINATION EXISTS - not overwriting
  >> "%SRC%\.verify\backup-status.txt" echo STEP_DONE
  goto :eof
)
robocopy "%SRC%" "%DST%" /E /COPY:DAT /DCOPY:T /R:1 /W:1 /NP /NFL /NDL /LOG:"%SRC%\.verify\backup.log"
rem robocopy exit codes 0-7 mean success (8+ means at least one copy failed).
>> "%SRC%\.verify\backup-status.txt" echo ROBOCOPY_EXIT=%ERRORLEVEL%
>> "%SRC%\.verify\backup-status.txt" echo done %TIME%
>> "%SRC%\.verify\backup-status.txt" echo STEP_DONE
