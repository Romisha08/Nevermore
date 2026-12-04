# Nevermore — Dependency Record

**Status:** Frozen (end of Spec 01). One approved change since: Spec 04 task 4.0 (amendment A8) added `three` and `@types/three`. See "Spec 04 task 4.0: Three.js" below.
**Last verified:** 4 December 2026, on Windows with Node.js v24.12.0 and npm 11.6.2 (pre-deployment check, see "Verification before deployment" below). The earlier results at freeze (12 November 2026) and for task 4.0 (26 November 2026) are kept below as history.

This file records the exact dependency set that Nevermore is built and tested with. `package.json` pins every dependency to an exact version, and `package-lock.json` locks the full tree.

## Change policy

Do not add, remove, upgrade, downgrade, or replace any dependency, or edit `overrides`, without explicit approval from the project owner. This applies to every future spec. If a spec seems to need a dependency change, stop and propose it with the reason, the exact versions, and the compatibility evidence.

`.npmrc` sets `save-exact=true`, so any approved `npm install <pkg>` records an exact version.

## Runtime requirements

| Tool    | Required                 | Verified with |
| ------- | ------------------------ | ------------- |
| Node.js | `^20.9.0 \|\| >=22.0.0`  | v24.12.0      |
| npm     | `>=10.0.0` (lockfile v3) | 11.6.2        |

The Node.js range is the intersection of the engine requirements of Vite 6, Vitest 3, ESLint 9 and typescript-eslint 8. Node 18 also meets those, but it is excluded because it reached end-of-life in April 2025.

## Production dependencies

| Package          | Version | Role                                                                                                                              |
| ---------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| react            | 19.1.0  | UI library                                                                                                                        |
| react-dom        | 19.1.0  | React DOM renderer                                                                                                                |
| react-router-dom | 7.18.5  | URL routing (installs react-router 7.18.5)                                                                                        |
| framer-motion    | 12.23.6 | Page and UI transitions                                                                                                           |
| zustand          | 5.0.6   | Progress state store with localStorage persistence                                                                                |
| howler           | 2.2.4   | Audio playback                                                                                                                    |
| three            | 0.187.0 | Cinematic entrance for the Clockwork Crypt (Spec 04, A8). Loaded only through `await import('three')` in the Crypt entrance chunk |

## Development dependencies

| Package                           | Version | Role                                                                                |
| --------------------------------- | ------- | ----------------------------------------------------------------------------------- |
| vite                              | 6.4.6   | Dev server and production bundler                                                   |
| @vitejs/plugin-react              | 4.5.2   | React support for Vite                                                              |
| typescript                        | 5.8.3   | Type checking                                                                       |
| tailwindcss                       | 3.4.17  | Utility CSS                                                                         |
| postcss                           | 8.5.33  | CSS processing for Tailwind                                                         |
| autoprefixer                      | 10.4.21 | CSS vendor prefixes                                                                 |
| vitest                            | 3.2.4   | Test runner                                                                         |
| @vitest/ui                        | 3.2.4   | Optional test UI (must match vitest exactly)                                        |
| jsdom                             | 26.1.0  | Browser environment for tests                                                       |
| @testing-library/react            | 16.3.0  | Component testing                                                                   |
| @testing-library/dom              | 10.4.2  | Required peer of @testing-library/react 16                                          |
| @testing-library/jest-dom         | 6.6.3   | DOM assertions                                                                      |
| @testing-library/user-event       | 14.5.2  | Simulated user interaction                                                          |
| eslint                            | 9.30.1  | Linter                                                                              |
| @eslint/js                        | 9.30.1  | ESLint core rules (matches eslint)                                                  |
| typescript-eslint                 | 8.72.2  | TypeScript parser and rules; provides all `@typescript-eslint/*` packages at 8.72.2 |
| eslint-plugin-react               | 7.37.5  | React lint rules                                                                    |
| eslint-plugin-react-hooks         | 5.2.0   | Hooks lint rules                                                                    |
| eslint-plugin-react-refresh       | 0.4.20  | Fast Refresh lint rules                                                             |
| eslint-plugin-import              | 2.31.0  | Import ordering and restrictions                                                    |
| eslint-import-resolver-typescript | 4.4.4   | Resolves `@core/*`, `@ui/*` and other path aliases for eslint-plugin-import         |
| globals                           | 16.3.0  | Browser and Node global definitions for ESLint                                      |
| @types/react                      | 19.1.8  | React types                                                                         |
| @types/react-dom                  | 19.1.6  | React DOM types                                                                     |
| @types/howler                     | 2.2.12  | Howler types                                                                        |
| @types/node                       | 24.0.10 | Node types (config files only)                                                      |
| @types/three                      | 0.187.0 | Three.js types (`three` ships none); needed for `tsc -b` strict mode. Spec 04, A8   |

## Overrides

```json
"overrides": {
  "motion-dom": "12.23.6",
  "motion-utils": "12.23.6"
}
```

`framer-motion@12.23.6` declares `motion-dom` and `motion-utils` as `^12.23.6`. That range let npm install `motion-dom@12.43.0`, which no longer exports `activeAnimations`, and the production build failed. All three packages at 12.23.6 were published from the same Motion monorepo commit (`74a4413a8f545898109a0cf6aa4f763643972974`), so they are a matched set. If `framer-motion` is ever upgraded, these overrides must be updated to the same version at the same time.

## Install and verify

Clean install from the lockfile (deletes `node_modules` first, and fails if `package.json` and `package-lock.json` disagree):

```
npm ci
```

Verification, run as separate commands:

```
npm test
npm run lint
npx tsc -b
npm run build
npm audit --omit=dev
```

Never use `--force` or `--legacy-peer-deps`.

On Windows `cmd`, don't chain these with `&` and then read `%ERRORLEVEL%` on the same line. cmd expands `%ERRORLEVEL%` once when it parses the line, so it reports a stale exit code. Run each command separately, or check `%ERRORLEVEL%` on the next line.

## Verification results at freeze

| Check                  | Exit code | Result                                                          |
| ---------------------- | --------- | --------------------------------------------------------------- |
| `npm ci`               | 0         | 484 packages installed from lockfile, no peer dependency errors |
| `npm test`             | 0         | 7 files, 30/30 tests passed                                     |
| `npm run lint`         | 0         | 0 errors, 0 warnings                                            |
| `npx tsc -b`           | 0         | No errors                                                       |
| `npm run build`        | 0         | 445 modules; JS 446.20 kB (143.35 kB gzip), CSS 14.46 kB        |
| `npm audit --omit=dev` | 0         | 0 vulnerabilities in production dependencies                    |
| `npm audit`            | 1         | 11 dev-only findings (see below)                                |
| `npm ls --all`         | 0         | No invalid, missing or extraneous packages                      |

## Security audit

**Production code: 0 vulnerabilities.**

Safe, same-major fixes applied at freeze:

| Package                         | From  | To     | Why                                                            |
| ------------------------------- | ----- | ------ | -------------------------------------------------------------- |
| react-router-dom / react-router | 7.6.3 | 7.18.5 | 13 high-severity advisories; the only issue in production code |
| vite                            | 6.3.5 | 6.4.6  | High-severity dev server issues, several specific to Windows   |
| postcss                         | 8.5.6 | 8.5.33 | High-severity source map / file read issues                    |

Remaining dev-only findings, accepted because the only fix is a major upgrade:

| Package                           | Severity | Where       | Fix                                                                | Exposure                                                                                                                 |
| --------------------------------- | -------- | ----------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| tinypool, vitest, @vitest/ui      | Critical | Test runner | Vitest 4 (major)                                                   | Prototype pollution through worker options. Our tests and config don't pass untrusted input to the worker pool.          |
| @vitest/mocker                    | Moderate | Test runner | Vitest 4 (major)                                                   | Affects mock redirection and manual mock registration in the Vitest server. Tests run locally, not exposed to a network. |
| minimatch (via typescript-eslint) | Moderate | Linter      | None yet; all typescript-eslint versions up to 8.72.2 are affected | Denial of service through crafted glob patterns. The only patterns are in our own ESLint config.                         |

None of these packages are in the production bundle.

## Spec 04 task 4.0: Three.js (amendment A8)

**Approved by the project owner** for Spec 04 v0.6, task 4.0 only. Installed with the project `.npmrc` (`save-exact=true`), no `--force`, no `--legacy-peer-deps`:

```
npm install --save-exact three@0.187.0
npm install --save-dev --save-exact @types/three@0.187.0
```

Nothing else in `package.json` changed: a field-by-field comparison with the pre-install copy (`.verify/a8-baseline/`) shows only the two new entries. `overrides` is unchanged. No existing lockfile entry changed version, and none was removed. Lockfile entries went from 555 to 562.

### Packages in the resolved set

`three` has no dependencies. `@types/three` lists six packages as hard `dependencies` (not peers), so npm installs them whether or not our code uses them. All seven non-`three` packages are marked `"dev": true` in the lockfile and never reach a bundle. None has an install script.

| Package                   | Version | Licence    | Prod / dev | New in lockfile      | Why it is present                                                                                                      |
| ------------------------- | ------- | ---------- | ---------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| three                     | 0.187.0 | MIT        | prod       | yes                  | Direct. Crypt first-entry cinematic only                                                                               |
| @types/three              | 0.187.0 | MIT        | dev        | yes                  | Direct. Types for `three`                                                                                              |
| @types/webxr              | 0.5.24  | MIT        | dev        | yes                  | Via `@types/three`. The core `WebGLRenderer.xr` type uses WebXR types, so `tsc` needs it                               |
| @types/stats.js           | 0.17.4  | MIT        | dev        | yes                  | Via `@types/three`. Types for the Stats addon only; not used                                                           |
| meshoptimizer             | 1.1.1   | MIT        | dev        | yes                  | Via `@types/three`. Types for the glTF mesh decoder addon only; not used                                               |
| @tweenjs/tween.js         | 23.1.3  | MIT        | dev        | yes                  | Via `@types/three`. Types for the Tween addon only; not used                                                           |
| @dimforge/rapier3d-compat | 0.12.0  | Apache-2.0 | dev        | yes                  | Via `@types/three`. Types for the Rapier physics addon only; not used. About 7.5 MB on disk (inlined WebAssembly)      |
| fflate                    | 0.8.3   | MIT        | dev        | no (already present) | Via `@types/three` (unzip-loader addon types). Already in the tree at the same version through `@vitest/ui`, so reused |

npm's install logs match this: `added 1 package` for `three`, then `added 6 packages` for `@types/three` (fflate was already installed).

Apache-2.0 (`@dimforge/rapier3d-compat`) is a permissive licence compatible with this project. No `overrides` entry is used to stub it out, because that would edit the frozen `overrides` block for a package we never import.

**Guards.** `three` may be imported only inside `src/realms/ClockworkCrypt/entrance/`, by dynamic `import('three')` and named imports. `three/addons`, `three/examples/*`, `three/webgpu`, `three/tsl` and the five addon-only packages must not be imported. The lint rule for this is added in Spec 04 task 4.5a.

### Audit after the install

The comparison with the pre-install tree was done by the project owner. `npm audit fix` was not run.

| Audit                  | Pre-install baseline                  | After install                         | Change |
| ---------------------- | ------------------------------------- | ------------------------------------- | ------ |
| `npm audit --omit=dev` | 0 vulnerabilities                     | 0 vulnerabilities                     | none   |
| `npm audit` (full)     | 11 (8 moderate, 3 critical), dev-only | 11 (8 moderate, 3 critical), dev-only | none   |

The 11 full-audit findings are the same pre-existing dev-only findings listed under "Security audit" above (Vitest 3 and its tinypool and mocker, and minimatch through typescript-eslint). None involves `three`, `@types/three` or any of their transitive packages. No new finding was introduced by Three.js.

### Verification with Three.js installed (26 November 2026)

`npm ci` was not re-run, at the project owner's instruction (no reinstall). Audits are in the table above.

| Check           | Exit code | Result                                                                                                            |
| --------------- | --------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm test`      | 0         | 102 files, 1,262/1,262 tests passed                                                                               |
| `npm run lint`  | 0         | 0 errors, 0 warnings                                                                                              |
| `npx tsc -b`    | 0         | No errors                                                                                                         |
| `npm run build` | 0         | All 52 output files identical in name, content hash and size to the pre-install build. No chunk contains Three.js |
| `npm ls --all`  | 0         | No invalid, missing or extraneous packages (only the usual unmet platform-specific optional packages)             |

### Gate results (task 4.0, design 5.3.4)

Measured on a throw-away gate spike (`.verify/a8-spike/`, built with its own Vite config so `vite.config.ts` is unchanged). The spike has a renderer, scene, camera, instanced meshes, four lights, `PMREMGenerator`, five gear rings, rivets, ticks and dust: **163,936 triangles in 15 draw calls**, at no more than 1,000,000 pixels. Headless Edge 158 on Windows, GPU path ANGLE Direct3D 11 (AMD Radeon integrated). Evidence: `.verify/a8-gates-main.log`, `.verify/a8-gates-flags.log`, `.verify/a8-isolation.txt`.

| Gate                 | Limit                                                          | Measured                                                                                                                                                                                                          | Result |
| -------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1. Bundle            | Entrance chunk ≤ 180 kB gzip (target 140)                      | 537.4 kB minified, **134.1 kB gzip** (Vite reports 134.5), in one lazy chunk. The loader chunk is 2.3 kB gzip and contains no Three.js                                                                            | Pass   |
| 2. Isolation         | App chunks unchanged; Three.js only in the entrance chunk      | App build byte-identical to pre-install. No app chunk contains Three.js. No bundle contains `rapier`, `fflate`, `meshopt` or `@tweenjs`. Wiring into the Crypt route is task 4.5a, and the check is repeated then | Pass   |
| 3. Build             | Verification exits 0                                           | See the table above                                                                                                                                                                                               | Pass   |
| 4. Perf              | Median ≥ 45 fps, 5th percentile ≥ 30 fps, 4× CPU throttle      | 1366×768, 4×: 601 frames drawn in 10 s (the 60 fps cap), median frame interval 14.0 ms, 5th percentile 47 fps, worst 21.5 ms. 1920×1080, 4×: same. Unthrottled: same                                              | Pass   |
| 5. Release           | 10 cycles: ≤ 1 context, no listener growth, heap growth ≤ 5 MB | 1 context while playing and 0 after each of 10 ends. Net listeners 0. No canvas left. Heap +2.42 MB including the first chunk load, +0.47 MB after warm-up. A natural 7 s end also releases everything            | Pass   |
| 6. Licence and audit | MIT; no new high or critical production advisory               | `three` MIT. `npm audit --omit=dev` 0. Full audit unchanged (11 pre-existing dev-only findings)                                                                                                                   | Pass   |

**CSS fallback.** In every one of these cases the CSS version played and the Three.js chunk was never requested: reduced motion, Still scene, `lite`, `saveData`, no WebGL (`--disable-webgl`) and a software renderer (real SwiftShader, detected from the renderer string). When the chunk was delayed past the 2 s ready limit, the CSS version played, and the context and canvas were released (0 left).

**Limits of these results.** The perf figures come from a desktop GPU in headless Edge, with the CPU throttled but not the GPU. The real-device result **requires the project owner's review**. The frame cap uses a fixed 60 fps schedule on a display refreshing at about 145 Hz, so frame intervals alternate between about 14 ms and 21 ms. The frame count (601 in 10 s) is the clearer measure. The spike is not the real entrance. Disposal, the decision function and the ready rule are rebuilt and tested in tasks 4.5a and 4.5e.

## Verification before deployment (4 December 2026)

No dependency changed since task 4.0, so `npm ci` was not re-run. Each command was run on its own.

| Check                  | Exit code | Result                                                                                       |
| ---------------------- | --------- | -------------------------------------------------------------------------------------------- |
| `npm test`             | 1         | 133 files, 2,714 tests: **2,710 passed, 4 failed** (about 199 s). See the notes below        |
| `npm run lint`         | 0         | 0 errors, 10 warnings (`react-refresh/only-export-components` in five Clockwork Crypt files) |
| `npx tsc -b`           | 0         | No errors                                                                                    |
| `npm run build`        | 0         | 1,010 modules, built in 8.78 s. Vite's 500 kB chunk-size warning is shown (see below)        |
| `npm audit --omit=dev` | 0         | 0 vulnerabilities in production dependencies                                                 |

**Test failures.** The 4 failures came from 4 files:

- `src/core/routing/realmRoute.test.tsx`, `src/core/routing/routes.test.tsx` and `src/scenes/Atlas/AtlasScene.test.tsx` hit the 5,000 ms test timeout during the full parallel run. All three passed when re-run on their own (60/60 tests).
- `src/scenes/Atlas/atlasAssets.test.ts` fails on every run on this machine. Vite cannot resolve the paths from its `import.meta.glob('/src/assets/scenes/atlas/**/*.svg')` call: they are built as `../../../../../../../c:/Users/...`. This looks like a Windows drive-letter case problem in this environment, not a fault in the Atlas code, but that has not been confirmed. It is not fixed.

**Build output.**

- Main `index` chunk: 516.44 kB (163.90 kB gzip). It is over Vite's 500 kB warning limit.
- Three.js entrance chunk (`player`): 599.76 kB (153.87 kB gzip). It is also over the limit. It is lazy-loaded only for the Clockwork Crypt's first-entry cinematic. At task 4.0 no chunk contained Three.js. Now that the cinematic is wired into the Crypt, this chunk is expected.
- The six realm scene chunks are 55 to 87 kB each.
- Largest asset: `morrow-transparent.png`, 1,824.53 kB.

The full `npm audit` (dev dependencies included) and `npm ls --all` were not re-run for this check.

## Known issues

- npm marks `eslint@9.30.1` as no longer supported. Moving to ESLint 10 is blocked because `eslint-plugin-react@7.37.5` and `eslint-plugin-import@2.31.0` only declare support up to ESLint 9.
- npm marks `whatwg-encoding@3.1.1` as deprecated. It comes in through jsdom and is used only in tests.
- `tsconfig.app.json` has `skipLibCheck: true` from the Vite template. No fix in Spec 01 depends on it.
- `tsconfig.test.json` isn't referenced by `tsconfig.json`, so it has no effect. `tsconfig.app.json` already type-checks the test files.
- Tests mock framer-motion and Howler, so animation and audio playback are not exercised by the test suite.
