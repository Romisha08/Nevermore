# Nevermore — Dependency Policy

The dependency set is frozen as of Spec 01. `DEPENDENCIES.md` is the authoritative record of exact versions, overrides and verification results.

## Rules

- Do not add, remove, upgrade, downgrade or replace any dependency without explicit approval from the project owner.
- Do not edit `overrides` in `package.json` without approval.
- Do not run `npm audit fix`, `npm update`, or `npm install <pkg>` without approval.
- Never use `--force` or `--legacy-peer-deps`.
- If a spec appears to need a dependency change, stop and propose it with the reason, exact versions, and evidence of compatibility (peer dependencies and engines from the registry).
- Keep `framer-motion`, `motion-dom` and `motion-utils` at the same version. They are released together.
- Keep `vitest` and `@vitest/ui` at the same version, and `eslint` and `@eslint/js` at the same version.
- After any approved dependency change, re-run the full verification in `DEPENDENCIES.md` and update that file.

## Verification commands

Run each separately and check its exit code:

```
npm ci
npm test
npm run lint
npx tsc -b
npm run build
npm audit --omit=dev
```

On Windows `cmd`, don't read `%ERRORLEVEL%` on the same line as a chained command; it reports a stale value.
