# Nevermore — Coding Standards

This document is the authoritative guide for all TypeScript, React, and project-structure conventions in Nevermore. All contributors must follow these standards. ESLint enforces the import and type rules automatically.

---

## TypeScript

- **Strict mode is mandatory.** `noImplicitAny`, `strictNullChecks`, and `strictFunctionTypes` are all enabled.
- Never use `any`. Prefer `unknown` when the type is genuinely unknown, then narrow it.
- Never use non-null assertions (`!`) without a code comment explaining why the value cannot be null.
- Use `type` for unions and type aliases. Use `interface` for object shapes that may be extended.
- Use `import type` for type-only imports — do not import runtime values you don't use.

## React Components

- Functional components only. No class components.
- Use named exports for all components (`export function Button`). Use default exports only for lazy-loaded route components.
- Props interfaces are named `<ComponentName>Props` and exported alongside the component.
- Keep components focused. If a component exceeds ~150 lines, consider extracting sub-components.
- Never use `React.FC` — it hides prop types. Write the return type explicitly or rely on inference.

## File Naming

- Component files and their directories: **PascalCase** (`Button/Button.tsx`)
- Module files (hooks, stores, utilities): **camelCase** (`audioManager.ts`, `useProgress.ts`)
- Asset files: **kebab-case** (`whispering-wilds.svg`, `nevermore-logo.svg`)
- Test files: co-located with source, same name + `.test.tsx` / `.test.ts`

## Import Ordering

ESLint enforces this order. Do not deviate:

1. Node built-ins (`path`, `fs`)
2. External packages (`react`, `framer-motion`, `zustand`)
3. `@core/` imports
4. `@ui/` imports
5. `@realms/` imports (own realm only — see cross-realm rule)
6. `@assets/` imports
7. Relative imports (`./`, `../`)

## Cross-Realm Import Prohibition

**A file inside `src/realms/<RealmA>/` must never import from `src/realms/<RealmB>/`.**

Realm components are independent modules. If two realms need shared logic, that logic belongs in `src/core/`. If they need shared UI, it belongs in `src/ui/`.

The ESLint `no-restricted-imports` rule enforces this. A lint error here is not negotiable.

## Barrel Exports

Every directory exposes a typed `index.ts` barrel file. Import from the barrel, not from deep internal paths:

```typescript
// ✅ Correct
import { Button } from '@ui/Button'

// ❌ Incorrect
import { Button } from '@ui/Button/Button'
```

## Testing

- Test files are co-located with the source file they test.
- Tests use Vitest + React Testing Library.
- Mock external side effects (Howler, fetch) — do not make real network or audio calls in tests.
- Test observable behavior, not implementation details.
- Run `npm test` before committing.

## Comments

- Use `// Spec N:` comments to mark deferred work. Example: `// Spec 2: add crossfade implementation`
- Do not leave `TODO` or `FIXME` comments — convert them to tracked tasks or spec notes.
- Document non-obvious decisions with a brief inline comment explaining *why*, not *what*.
