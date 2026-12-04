# Nevermore — Dependency Record

**Status:** Frozen (end of Spec 01)
**Last verified:** 12 November 2026, on Windows with Node.js v24.12.0 and npm 11.6.2

This file records the exact dependency set that Nevermore is built and tested with. `package.json` pins every dependency to an exact version, and `package-lock.json` locks the full tree.

## Change policy

Do not add, remove, upgrade, downgrade, or replace any dependency, or edit `overrides`, without explicit approval from the project owner. This applies to every future spec. If a spec seems to need a dependency change, stop and propose it with the reason, the exact versions, and the compatibility evidence.

`.npmrc` sets `save-exact=true`, so any approved `npm install <pkg>` records an exact version.

## Runtime requirements

| Tool | Required | Verified with |
|---|---|---|
| Node.js | `^20.9.0 \|\| >=22.0.0` | v24.12.0 |
| npm | `>=10.0.0` (lockfile v3) | 11.6.2 |

The Node.js range is the intersection of the engine requirements of Vite 6, Vitest 3, ESLint 9 and typescript-eslint 8. Node 18 also meets those, but it is excluded because it reached end-of-life in April 2025.

## Production dependencies

| Package | Version | Role |
|---|---|---|
| react | 19.1.0 | UI library |
| react-dom | 19.1.0 | React DOM renderer |
| react-router-dom | 7.18.5 | URL routing (installs react-router 7.18.5) |
| framer-motion | 12.23.6 | Page and UI transitions |
| zustand | 5.0.6 | Progress state store with localStorage persistence |
| howler | 2.2.4 | Audio playback |

## Development dependencies

| Package | Version | Role |
|---|---|---|
| vite | 6.4.6 | Dev server and production bundler |
| @vitejs/plugin-react | 4.5.2 | React support for Vite |
| typescript | 5.8.3 | Type checking |
| tailwindcss | 3.4.17 | Utility CSS |
| postcss | 8.5.33 | CSS processing for Tailwind |
| autoprefixer | 10.4.21 | CSS vendor prefixes |
| vitest | 3.2.4 | Test runner |
| @vitest/ui | 3.2.4 | Optional test UI (must match vitest exactly) |
| jsdom | 26.1.0 | Browser environment for tests |
| @testing-library/react | 16.3.0 | Component testing |
| @testing-library/dom | 10.4.2 | Required peer of @testing-library/react 16 |
| @testing-library/jest-dom | 6.6.3 | DOM assertions |
| @testing-library/user-event | 14.5.2 | Simulated user interaction |
| eslint | 9.30.1 | Linter |
| @eslint/js | 9.30.1 | ESLint core rules (matches eslint) |
| typescript-eslint | 8.72.2 | TypeScript parser and rules; provides all `@typescript-eslint/*` packages at 8.72.2 |
| eslint-plugin-react | 7.37.5 | React lint rules |
| eslint-plugin-react-hooks | 5.2.0 | Hooks lint rules |
| eslint-plugin-react-refresh | 0.4.20 | Fast Refresh lint rules |
| eslint-plugin-import | 2.31.0 | Import ordering and restrictions |
| eslint-import-resolver-typescript | 4.4.4 | Resolves `@core/*`, `@ui/*` and other path aliases for eslint-plugin-import |
| globals | 16.3.0 | Browser and Node global definitions for ESLint |
| @types/react | 19.1.8 | React types |
| @types/react-dom | 19.1.6 | React DOM types |
| @types/howler | 2.2.12 | Howler types |
| @types/node | 24.0.10 | Node types (config files only) |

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

| Check | Exit code | Result |
|---|---|---|
| `npm ci` | 0 | 484 packages installed from lockfile, no peer dependency errors |
| `npm test` | 0 | 7 files, 30/30 tests passed |
| `npm run lint` | 0 | 0 errors, 0 warnings |
| `npx tsc -b` | 0 | No errors |
| `npm run build` | 0 | 445 modules; JS 446.20 kB (143.35 kB gzip), CSS 14.46 kB |
| `npm audit --omit=dev` | 0 | 0 vulnerabilities in production dependencies |
| `npm audit` | 1 | 11 dev-only findings (see below) |
| `npm ls --all` | 0 | No invalid, missing or extraneous packages |

## Security audit

**Production code: 0 vulnerabilities.**

Safe, same-major fixes applied at freeze:

| Package | From | To | Why |
|---|---|---|---|
| react-router-dom / react-router | 7.6.3 | 7.18.5 | 13 high-severity advisories; the only issue in production code |
| vite | 6.3.5 | 6.4.6 | High-severity dev server issues, several specific to Windows |
| postcss | 8.5.6 | 8.5.33 | High-severity source map / file read issues |

Remaining dev-only findings, accepted because the only fix is a major upgrade:

| Package | Severity | Where | Fix | Exposure |
|---|---|---|---|---|
| tinypool, vitest, @vitest/ui | Critical | Test runner | Vitest 4 (major) | Prototype pollution through worker options. Our tests and config don't pass untrusted input to the worker pool. |
| @vitest/mocker | Moderate | Test runner | Vitest 4 (major) | Affects mock redirection and manual mock registration in the Vitest server. Tests run locally, not exposed to a network. |
| minimatch (via typescript-eslint) | Moderate | Linter | None yet; all typescript-eslint versions up to 8.72.2 are affected | Denial of service through crafted glob patterns. The only patterns are in our own ESLint config. |

None of these packages are in the production bundle.

## Known issues

- npm marks `eslint@9.30.1` as no longer supported. Moving to ESLint 10 is blocked because `eslint-plugin-react@7.37.5` and `eslint-plugin-import@2.31.0` only declare support up to ESLint 9.
- npm marks `whatwg-encoding@3.1.1` as deprecated. It comes in through jsdom and is used only in tests.
- `tsconfig.app.json` has `skipLibCheck: true` from the Vite template. No fix in Spec 01 depends on it.
- `tsconfig.test.json` isn't referenced by `tsconfig.json`, so it has no effect. `tsconfig.app.json` already type-checks the test files.
- Tests mock framer-motion and Howler, so animation and audio playback are not exercised by the test suite.
