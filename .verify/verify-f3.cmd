@echo off
rem Temporary (F3): the five verification commands, each run separately with its own log and real exit code,
rem then the dependency comparison and the F1 steering-file comparison against the pre-Group-F backup.
rem Hardened after the first attempt (npm ci EPERM from orphaned dev servers; later steps then hit npx install prompts):
rem   - refuses to start while any node.exe or esbuild.exe from this project is running,
rem   - stops at the first failing step,
rem   - npx --no: npx may never install a package.
cd /d "%~dp0.."
set B=c:\Users\romis\nevermore-backup-before-group-f
> .verify\f3-status.txt echo start %DATE% %TIME%

powershell -NoProfile -Command "$p = Get-CimInstance Win32_Process -Filter \"Name='esbuild.exe' or Name='node.exe'\" | Where-Object { $_.CommandLine -like '*nevermore*' -or $_.ExecutablePath -like '*nevermore*' }; if ($p) { $p | Select-Object ProcessId,CommandLine | Format-List | Out-String -Width 300; exit 1 } else { exit 0 }" >> .verify\f3-status.txt 2>&1
if errorlevel 1 (
  >> .verify\f3-status.txt echo ABORTED: project processes still running
  goto done
)

call npm ci > .verify\f3-npm-ci.log 2>&1
set RC=%ERRORLEVEL%
>> .verify\f3-npm-ci.log echo EXIT_CODE=%RC%
>> .verify\f3-status.txt echo npm ci exit=%RC% %TIME%
if not "%RC%"=="0" goto done

call npm test -- --reporter=verbose --reporter=json --outputFile=.verify/f3-test-results.json > .verify\f3-npm-test.log 2>&1
set RC=%ERRORLEVEL%
>> .verify\f3-npm-test.log echo EXIT_CODE=%RC%
>> .verify\f3-status.txt echo npm test exit=%RC% %TIME%
if not "%RC%"=="0" goto done

call npm run lint > .verify\f3-lint.log 2>&1
set RC=%ERRORLEVEL%
>> .verify\f3-lint.log echo EXIT_CODE=%RC%
>> .verify\f3-status.txt echo lint exit=%RC% %TIME%
if not "%RC%"=="0" goto done

rem "--" is required: without it npm treats -b as its own option and tsc runs with no arguments (checks nothing).
call npx --no -- tsc -b > .verify\f3-tsc.log 2>&1
set RC=%ERRORLEVEL%
>> .verify\f3-tsc.log echo EXIT_CODE=%RC%
>> .verify\f3-status.txt echo tsc exit=%RC% %TIME%
if not "%RC%"=="0" goto done

call npm run build > .verify\f3-build.log 2>&1
set RC=%ERRORLEVEL%
>> .verify\f3-build.log echo EXIT_CODE=%RC%
>> .verify\f3-status.txt echo build exit=%RC% %TIME%

:done
call node .verify\deps-compare.mjs > .verify\f3-deps.log 2>&1
>> .verify\f3-deps.log echo EXIT_CODE=%ERRORLEVEL%

> .verify\f3-steering.log echo F1: steering files other than design-system.md must be byte-identical to the backup
for %%F in (child-safety.md coding-standards.md realm-authoring.md dependency-policy.md) do (
  fc /b ".kiro\steering\%%F" "%B%\.kiro\steering\%%F" > nul 2>&1 && (>> .verify\f3-steering.log echo %%F identical) || (>> .verify\f3-steering.log echo %%F DIFFERENT)
)
>> .verify\f3-steering.log echo --- design-system.md diff against the backup
fc /n "%B%\.kiro\steering\design-system.md" ".kiro\steering\design-system.md" >> .verify\f3-steering.log 2>&1
>> .verify\f3-status.txt echo STEP_DONE %TIME%
