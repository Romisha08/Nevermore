# Spec 05 — Verification results (task D3)

4 December 2026, Windows, Node v24.12.0, npm 11.6.2. Every command was run on its own; the exit code was written to a marker file by `&& … || …` and read back. Logs are beside this file.

## Compared with the task 0 baseline (`spec05-baseline.json`)

| Check | Baseline | Spec 05 | Exit | Log |
| --- | --- | --- | --- | --- |
| `npm test` (full suite) | 133 files, 2,719 tests: 2,717 passed, 2 failed (5 s timeouts) | 141 files, 2,837 tests: 2,835 passed, 2 failed (5 s timeouts in `realmRoute.test.tsx` and `AtlasScene.test.tsx`) | non-zero | `spec05-v2-test.log` |
| Re-run of the 2 failing files on their own | — | 56 / 56 passed | 0 | `spec05-v2-rerun.log` |
| Tests touched after the full run (`profileGate.test.tsx`, `routes.test.tsx`, `PlayerSelectScene.test.tsx`) | — | 14 / 14 passed, then 10 / 10 (gate, after the lint fix), and 22 / 22 (selection screen) | 0 | `spec05-fix-test.log`, `spec05-d3-gate.log`, `spec05-d1-test.log` |
| `npm run lint` | 0 errors, 10 warnings | 0 errors, the same 10 Clockwork Crypt warnings | 0 | `spec05-d3-lint2.log` |
| `npx tsc -b` | no errors | no errors | 0 | `spec05-d3-tsc.log` |
| `npm run build` | 1,010 modules; main 516.44 kB (163.90 kB gzip) | 1,036 modules; main 528.00 kB (**168.11 kB gzip, +4.21 kB**, budget ≤ 5 kB); `PlayerSelect` is its own chunk, 12.32 kB (4.21 kB gzip); the 500 kB warning is unchanged | 0 | `spec05-fix-build.log` |
| `npm audit --omit=dev` | 0 vulnerabilities | 0 vulnerabilities | 0 | `spec05-d3-audit.log` |
| Protected-files check | — | 4 allowed changes (`progressStore.ts`, `routes.tsx`, `routes.test.tsx`, `child-safety.md`), 35 new files in allowed places, no other change | 0 | `spec05-d3-protected.log` |

**New test failures compared with the baseline:** none. Both full-run failures are 5-second timeouts in files that don't use the profile system (the `realmRoute.test.tsx` one also occurred in the baseline). Both files pass when run on their own.

**Why the full suite was not repeated after the Checkpoint 1 correction:** that correction changed only `ChangeExplorerButton.tsx`, which is rendered only by `ProfileGate`, and two test files. The tests that render it (`profileGate.test.tsx`, `routes.test.tsx`) were re-run and pass, and lint, `tsc` and the build were re-run on the final files.

## Checkpoint 1

- 54 screenshots and overlap measurements at 10 sizes: `spec05-shots/`, `report.txt`.
- The one overlap (844 × 390, Morrow) was corrected. A recheck at 844 × 390, 390 × 844 and 1366 × 768 found no overlaps: `recheck.txt`, `recheck-*.png`.

## Open, needs a person

See `spec05-audit.md`: a real screen-reader walk-through, a keyboard-only pass on a real laptop, and a physical touch device.
