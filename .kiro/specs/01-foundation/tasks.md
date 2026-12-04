# Spec 01 — Foundation: Implementation Tasks
## Nevermore: The Curious Children's Society

**Version:** 1.0  
**Status:** Draft — Awaiting Approval  
**Depends on:** requirements.md v1.1 (approved), design.md v1.1 (approved)

---

## Overview

26 tasks organized into 7 groups, sequenced across two days.  
Each task is small, independently verifiable, and produces no broken intermediate state.  
No task should take more than 90 minutes. Most take 20–45 minutes.

**Day 1** covers the scaffold, configuration, type system, and core logic (Groups 1–4).  
**Day 2** covers UI components, assets, placeholder shell, steering files, and final verification (Groups 5–7).

---

## Day 1 — Scaffold, Configuration, and Core Systems

### Group 1 — Project Scaffold and Toolchain

**Task 1.1 — Initialize Vite + React + TypeScript project**

Create the Vite project with the React-TypeScript template. Confirm the dev server starts and the default page loads.

- Run `npm create vite@latest nevermore -- --template react-ts` in the workspace parent directory (or scaffold directly into the existing workspace root)
- Verify `npm run dev` starts without errors
- Verify `npm run build` completes without errors
- Delete the Vite template boilerplate: `src/App.css`, `src/assets/react.svg`, contents of `src/App.tsx` and `src/main.tsx` (leave files, clear contents)

Acceptance: Dev server runs. Build succeeds. No template content remains.

---

**Task 1.2 — Install and pin all dependencies**

Install all required packages at exact versions. Update `package.json` to use exact version pins (remove `^`).

Packages to install:
```
react-router-dom
framer-motion
zustand
howler
@types/howler
tailwindcss
postcss
autoprefixer
@vitejs/plugin-react
```

Dev packages:
```
vitest
@vitest/ui
jsdom
@testing-library/react
@testing-library/jest-dom
@testing-library/user-event
eslint
@typescript-eslint/parser
@typescript-eslint/eslint-plugin
eslint-plugin-react
eslint-plugin-react-hooks
eslint-plugin-import
```

Acceptance: `package.json` lists all packages. No `^` or `~` prefixes. `npm install` completes without errors.

---

**Task 1.3 — Configure Vite with path aliases**

Update `vite.config.ts` to add the five path aliases defined in design Section 3.1.

```typescript
// aliases to add:
// '@'       → 'src/'
// '@core'   → 'src/core/'
// '@ui'     → 'src/ui/'
// '@realms' → 'src/realms/'
// '@assets' → 'src/assets/'
```

Update `tsconfig.json` to add matching `paths` entries under `compilerOptions`, and set `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `strictFunctionTypes: true`, `moduleResolution: "bundler"`.

Acceptance: `npm run build` succeeds with the updated config. A test import using `@core/` resolves correctly (verify by importing in a temporary file and confirming no TS error).

---

**Task 1.4 — Configure ESLint**

Create `.eslintrc.cjs` with the TypeScript-aware ruleset defined in design Section 3.3.

Rules to enforce:
- `no-unused-vars: error`
- `@typescript-eslint/no-explicit-any: error`
- `import/order` with group ordering: builtin → external → internal (`@/`) → relative
- `no-restricted-imports` to block cross-realm imports (pattern: a file inside `src/realms/<RealmA>/` may not import from `src/realms/<RealmB>/`)

Add `"lint": "eslint src --ext .ts,.tsx"` to `package.json` scripts.

Acceptance: `npm run lint` completes without errors on the (currently empty) `src/` directory. Introducing a deliberate `any` type causes lint to fail (verify manually, then remove).

---

**Task 1.5 — Initialize Tailwind CSS**

Run `npx tailwindcss init -p` to generate `tailwind.config.ts` and `postcss.config.js`.

Configure `tailwind.config.ts`:
- Set `content` to `['./index.html', './src/**/*.{ts,tsx}']`
- Extend `theme` with the full color palette, font families, spacing scale, z-index levels, and font sizes from design Sections 2.2–2.6

Create `src/styles/global.css` with:
- `@tailwind base`, `@tailwind components`, `@tailwind utilities` directives
- CSS custom property declarations for all design tokens (Section 2.2)
- `@font-face` placeholder blocks for Cinzel Decorative, Lora, and Nunito (pointing to `public/fonts/`, with system fallback stacks active)
- Global focus ring style (`:focus-visible` rule from design Section 10.1)
- `prefers-reduced-motion` media query block (design Section 10.2)

Create `src/styles/keyframes.css` with the five named keyframe definitions:
`@keyframes float`, `@keyframes flicker`, `@keyframes glow-pulse`, `@keyframes drift`, `@keyframes shimmer`

Create `src/index.css` importing both style files.

Update `src/main.tsx` to import `./index.css`.

Acceptance: Tailwind utility classes resolve in components. CSS variables are defined. The five keyframes exist in the stylesheet. The reduced-motion media query is present.

---

**Task 1.6 — Set up Vitest**

Create `vitest.config.ts` (or add `test` configuration to `vite.config.ts`) with:
- `environment: 'jsdom'`
- `globals: true`
- `setupFiles: ['./src/test-setup.ts']`

Create `src/test-setup.ts` importing `@testing-library/jest-dom`.

Add `"test": "vitest --run"` to `package.json` scripts.

Write a single smoke-test at `src/core/smoke.test.ts` that asserts `true === true` to confirm the test runner works.

Acceptance: `npm test` runs and passes. The smoke test passes.

---

### Group 2 — Folder Structure and Public Assets

**Task 2.1 — Create the complete src/ directory tree**

Create every directory and placeholder file defined in design Section 4. Use `.gitkeep` for empty directories and minimal `index.ts` barrel files for source directories.

Directories and their `index.ts` stubs:
```
src/assets/branding/
src/assets/characters/
src/assets/realms/
src/core/audio/index.ts
src/core/progress/index.ts
src/core/routing/index.ts
src/core/tokens/index.ts
src/core/types/index.ts
src/ui/Button/index.ts
src/ui/DialogBox/index.ts
src/ui/Modal/index.ts
src/ui/Transition/index.ts
src/ui/AudioControls/index.ts
src/ui/index.ts
src/scenes/Opening/index.ts
src/scenes/SocietyIntro/index.ts
src/scenes/Atlas/index.ts
src/hooks/index.ts
```

Each realm directory (all 6) with subdirectories:
```
src/realms/<RealmName>/
  components/.gitkeep
  challenges/.gitkeep
  characters/.gitkeep
  index.ts
```

Acceptance: `dir /s src` (or equivalent) shows the complete tree. All `index.ts` files are valid (empty export or `export {}` to satisfy TypeScript module rules). `npm run build` still passes.

---

**Task 2.2 — Create the public/audio/ directory tree**

Create the complete `public/audio/` subdirectory structure defined in design Section 6.3, with `.gitkeep` in each leaf directory.

```
public/audio/opening/
public/audio/music/
public/audio/ambience/whispering-wilds/
public/audio/ambience/midnight-athenaeum/
public/audio/ambience/clockwork-crypt/
public/audio/ambience/thornveil-conservatory/
public/audio/ambience/peculiar-atelier/
public/audio/ambience/hollow-hearth/
public/audio/sfx/ui/
public/audio/sfx/feedback/
public/fonts/
public/images/
```

Acceptance: All directories exist with `.gitkeep` files. No audio files required — the directories are the deliverable.

---

### Group 3 — Type System

**Task 3.1 — Define RealmId, RealmConfig, and RealmAudioConfig types**

Create `src/core/types/realm.ts` with:
- `RealmId` string literal union (all 6 realm IDs)
- `REALM_IDS` constant array
- `RealmColorPalette` interface
- `RealmAudioConfig` interface
- `RealmConfig` interface

All types exactly as specified in design Sections 5.1 and 5.2.

Update `src/core/types/index.ts` to re-export everything from `realm.ts`.

Acceptance: File compiles with no TypeScript errors. All six realm ID strings are present. `npm run build` passes.

---

**Task 3.2 — Define ProgressState types**

Create `src/core/types/progress.ts` with:
- `RealmProgress` interface
- `ProgressByRealm` type
- `ProgressState` interface

All types exactly as specified in design Section 5.3.

Update `src/core/types/index.ts` to re-export from `progress.ts`.

Acceptance: File compiles. `npm run build` passes.

---

**Task 3.3 — Define Audio types**

Create `src/core/types/audio.ts` with:
- `SoundCategory` type (`'music' | 'ambience' | 'sfx'`)
- `SfxEvent` union type (all 12 named events from design Section 5.4)
- `AudioManagerInterface` interface (full API from design Section 5.4)

Update `src/core/types/index.ts` to re-export from `audio.ts`.

Acceptance: File compiles. All 12 `SfxEvent` values are present. `npm run build` passes.

---

**Task 3.4 — Define design tokens**

Create `src/core/tokens/tokens.ts` with named constants for:
- All color tokens (Section 2.2) — background, surface, accent, and realm identity colors
- Spacing scale (Section 2.5)
- Z-index levels (Section 2.6)
- Font size values (Section 3.4)

Update `src/core/tokens/index.ts` to re-export all constants.

Acceptance: File compiles. At least one token is imported in a temporary file without error. `npm run build` passes. Token values match the design document.

---

### Group 4 — Core Logic

**Task 4.1 — Implement the Progress Store**

Create `src/core/progress/progressStore.ts` implementing the Zustand store with `persist` middleware, exactly as designed in Section 6.7 / 6.3.

The store must:
- Initialize all 6 realms with default `RealmProgress` (visited: false, challengesCompleted: [], unlockedAt: null)
- Implement `markVisited(realmId)`, `completeChallenge(realmId, challengeId)`, `resetProgress()`
- Persist under the localStorage key `'nevermore-progress'`
- Use `RealmId` and `ProgressState` types from `@core/types`

Write tests at `src/core/progress/progressStore.test.ts`:
1. Default state has all realms unvisited with empty challengesCompleted
2. `markVisited('whispering-wilds')` sets visited to true and sets unlockedAt
3. `completeChallenge('clockwork-crypt', 'count-to-10')` adds the ID to challengesCompleted
4. Calling `completeChallenge` twice with the same ID does not duplicate it
5. `resetProgress()` returns all realms to default state

Acceptance: All 5 tests pass. `npm run build` passes.

---

**Task 4.2 — Implement the Sound Catalog**

Create `src/core/audio/soundCatalog.ts` with the `soundCatalog` record mapping all 12 `SfxEvent` values to their file paths, exactly as specified in design Section 6.5.

Acceptance: File compiles. Every key in `SfxEvent` has a corresponding entry (TypeScript will enforce this via `Record<SfxEvent, string>`). `npm run build` passes.

---

**Task 4.3 — Implement the Audio Manager**

Create `src/core/audio/audioManager.ts` implementing `AudioManagerInterface` using Howler.js, as designed in Section 6.4.

The implementation must:
- Export a singleton `audioManager` instance
- Manage internal state: `unlocked`, `pendingMusic`, `musicHowl`, `ambienceHowls[0..2]`, volume and mute state per category
- `unlock()`: sets `unlocked = true`, plays `pendingMusic` if queued, removes the document event listener
- `playMusic(path)`: queues if not unlocked; otherwise creates Howl, stops/unloads previous `musicHowl`, plays new one
- `stopMusic(fadeMs?)`: stops and unloads `musicHowl`
- `playAmbience(path, channel?)`: plays on specified channel (default 0), stops existing channel first
- `stopAmbience(channel?)`, `stopAllAmbience()`: stop channels
- `crossfade(path, durationMs = 1500)`: Spec 1 stub — calls `stopMusic()` then `playMusic(path)`, logs `console.info` noting full implementation pending
- `playSfx(event)`: looks up path in `soundCatalog`, creates one-shot Howl, plays immediately (no-op if muted or not unlocked)
- `setVolume(category, volume)`: sets volume for music/ambience/sfx, clamps 0–1
- `getVolume(category)`: returns current volume
- `toggleMute()`, `isMuted()`: global mute toggling all categories
- `setMusicMuted()`, `setAmbienceMuted()`, `setSfxMuted()`: per-category mute
- All Howl instances: `onloaderror` and `onplayerror` log `console.warn`, never throw
- `isUnlocked()`: returns current unlock state

Write tests at `src/core/audio/audioManager.test.ts`:
1. `isMuted()` returns false by default
2. `toggleMute()` sets `isMuted()` to true; calling again returns false
3. `isUnlocked()` returns false before `unlock()` is called
4. `getVolume('music')` returns 0.7 by default
5. `setVolume('sfx', 0.5)` causes `getVolume('sfx')` to return 0.5
6. `setVolume('music', 1.5)` clamps to 1.0

Note: Tests mock Howler.js (the actual audio behavior cannot be tested in jsdom). Tests cover state management only.

Acceptance: All 6 tests pass. `npm run build` passes.

---

**Task 4.4 — Implement useAudio and useProgress hooks**

Create `src/hooks/useAudio.ts` returning the `audioManager` singleton plus reactive state (musicVolume, ambienceVolume, sfxVolume, musicMuted, ambienceMuted, sfxMuted, globalMuted) as defined in design Section 6.6.

Reactive state implementation: use `useState` to hold a snapshot of the manager's state, and expose a `syncState` callback. The `audioManager` module calls `syncState` after any state-mutating operation. In Spec 1 this is a simple polling-free callback pattern — no `useSyncExternalStore` required.

Create `src/hooks/useProgress.ts` using individual Zustand selectors as designed in Section 6.6.

Update `src/hooks/index.ts` to export both hooks.

Acceptance: Both hooks compile. A simple test component renders without crashing. `npm run build` passes.

---

**Task 4.5 — Implement the Realm Registry and Routing**

Create `src/realms/<RealmName>/realm.config.ts` for all 6 realms, each conforming to `RealmConfig` with values from design Section 8.2.

Create `src/core/routing/realmRegistry.ts` importing all 6 configs and exporting `realmRegistry` and `getRealmConfig()` as designed in Section 6.2.

Create `src/core/routing/routes.tsx` with `createBrowserRouter` and all 5 routes (/, /intro, /atlas, /realm/:realmId, *). Route components for /intro, /atlas, /realm/:realmId return a minimal stub `<div>` with a text label for Spec 1. The * catch-all uses `<Navigate to="/" replace />`.

Create `src/App.tsx` rendering `<RouterProvider router={router} />`.

Update `src/main.tsx` to render `<App />` into the root element.

Acceptance: `npm run dev` starts. Navigating to `http://localhost:5173/` does not crash. Navigating to `/unknown-path` redirects to `/`. `npm run build` passes.

---

## Day 2 — UI Components, Assets, Shell, and Steering

### Group 5 — Shared UI Components

**Task 5.1 — Implement Button component**

Create `src/ui/Button/Button.tsx` with the full stub implementation from design Section 7.1.

Requirements:
- Props: `label`, `onClick`, `disabled?`, `variant?`, `sfxEvent?`, `className?`
- Renders as native `<button>`
- Three variants: `primary` (amber pill), `secondary` (dark surface + purple border), `ghost` (transparent)
- Calls `useAudio().playSfx(sfxEvent ?? 'ui.button-click')` on click before invoking `onClick`
- Minimum 44×44px touch target
- `moon-purple` focus ring via global CSS (inherits from `:focus-visible`)
- Hover: scale 1.02, `lantern-amber-light` for primary
- Active: scale 0.98
- 150ms ease-out transitions

Write a test at `src/ui/Button/Button.test.tsx`:
1. Renders with the provided label
2. Calls `onClick` when clicked
3. Does not call `onClick` when `disabled` is true
4. Has `disabled` attribute when `disabled` prop is true

Acceptance: All 4 tests pass. Component renders in the placeholder shell without crashing. `npm run build` passes.

---

**Task 5.2 — Implement DialogBox component**

Create `src/ui/DialogBox/DialogBox.tsx` with the stub from design Section 7.2.

Requirements:
- Props: `text`, `speakerName?` (defaults to "Morrow"), `onClose?`, `className?`
- Parchment-pale background, parchment-dark border
- Speaker name: display font, moon-purple, small-caps
- Body text: body font, ink-black, 16px minimum
- Rounded corners 12px, drop shadow
- Close button (Button ghost variant) visible only when `onClose` is provided
- `role="status"`, `aria-live="polite"`

Write a test at `src/ui/DialogBox/DialogBox.test.tsx`:
1. Renders the provided text
2. Renders "Morrow" as speaker name when `speakerName` is not provided
3. Renders the custom `speakerName` when provided
4. Close button is not rendered when `onClose` is not provided
5. Close button is rendered and calls `onClose` when provided

Acceptance: All 5 tests pass. `npm run build` passes.

---

**Task 5.3 — Implement Modal component**

Create `src/ui/Modal/Modal.tsx` with the Spec 1 stub from design Section 7.3.

Requirements:
- Props: `isOpen`, `onClose`, `title?`, `children`, `playSfxOnOpen?`, `playSfxOnClose?`, `className?`
- Renders into a React portal on `document.body`
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` when `title` is provided
- Semi-transparent `night-deep` backdrop at `z-modal`
- Escape key calls `onClose`
- Plays `ui.modal-open` / `ui.modal-close` SFX (suppressible via props)
- Animated entry via `<Transition>` component
- Full focus trapping deferred

Write a test at `src/ui/Modal/Modal.test.tsx`:
1. Does not render when `isOpen` is false
2. Renders children when `isOpen` is true
3. Renders the title when provided
4. Calls `onClose` when Escape key is pressed
5. Has `role="dialog"` and `aria-modal="true"`

Acceptance: All 5 tests pass. `npm run build` passes.

---

**Task 5.4 — Implement Transition component**

Create `src/ui/Transition/Transition.tsx` with the Framer Motion wrapper from design Section 7.4.

Requirements:
- Props: `children`, `className?`, `duration?` (default 0.4s)
- Entry: `opacity 0→1`, `y 12px→0`
- Exit: `opacity 1→0`, `y 0→-8px`
- Uses `useReducedMotion()`: when true, opacity-only transition, no y movement
- Wraps `AnimatePresence` and `motion.div`

Write a test at `src/ui/Transition/Transition.test.tsx`:
1. Renders children
2. Applies `motion.div` wrapper (check for the element in DOM)

Acceptance: Both tests pass. `npm run build` passes.

---

**Task 5.5 — Implement AudioControls component**

Create `src/ui/AudioControls/AudioControls.tsx` with the stub from design Section 7.5.

Requirements:
- Props: `className?`
- Fixed position, bottom-right, `z-top` (z-index 50)
- Single mute/unmute toggle button — 44×44px minimum
- Uses `useAudio()` to call `toggleMute()` and read `globalMuted`
- Semi-transparent `night-elevated` background, `ghost-white` icon (SVG inline — speaker on / speaker off)
- CSS `glow-pulse` animation on the icon when unmuted; animation paused when `globalMuted` is true
- `aria-label` changes: "Mute all sounds" / "Unmute all sounds"
- `aria-pressed` reflects current mute state

Add `<AudioControls />` to `src/App.tsx`, rendered outside `<RouterProvider>` (sibling, both inside a wrapping fragment).

Write a test at `src/ui/AudioControls/AudioControls.test.tsx`:
1. Renders with aria-label "Mute all sounds" when not muted
2. Calls `toggleMute` when clicked
3. aria-label changes to "Unmute all sounds" when muted

Acceptance: All 3 tests pass. AudioControls renders visibly in the browser over the placeholder shell. `npm run build` passes.

---

### Group 6 — Assets, Realm Configs, and Placeholder Shell

**Task 6.1 — Create SVG placeholder assets**

Create all 8 SVG placeholder files described in design Section 9.2.

Each SVG must:
- Have the correct `viewBox` for its type (120×120 for realm icons, 80×160 for Morrow, 320×80 for logotype)
- Include `role="img"` and an accurate `aria-label`
- Use only the specified colors for that asset
- Use simple shapes that communicate the theme (no text, no external references)

Files:
1. `src/assets/branding/nevermore-logo.svg` — gothic arch + "N" + raven silhouette
2. `src/assets/characters/morrow.svg` — ghost teardrop silhouette, gentle eyes, glow halo
3. `src/assets/realms/whispering-wilds.svg` — concentric tree rings / spiral
4. `src/assets/realms/midnight-athenaeum.svg` — open book + moon
5. `src/assets/realms/clockwork-crypt.svg` — gear + clock face
6. `src/assets/realms/thornveil-conservatory.svg` — leaf with branching veins
7. `src/assets/realms/peculiar-atelier.svg` — paint palette + sparkle
8. `src/assets/realms/hollow-hearth.svg` — heart + flame

Acceptance: All 8 files exist. Each has `role="img"` and `aria-label`. Each uses the correct colors. Files open without error in a browser.

---

**Task 6.2 — Build the placeholder application shell**

Create `src/scenes/Opening/PlaceholderShell.tsx` as defined in design Section 12.

The component must:
- Fill the viewport with `night-deep` background
- Render `src/assets/branding/nevermore-logo.svg` as an `<img>` with `alt="Nevermore"`, centered
- Render the subtitle "The Curious Children's Society" in `body` font, `parchment-light` color
- Render a `<Button label="Begin" variant="primary" />` centered below the subtitle
- On `Begin` click: call `audioManager.unlock()` (wires the autoplay policy, even though no audio files exist yet)
- Wrap the whole component in `<Transition>`
- Import using the `@assets/` alias

Update `src/core/routing/routes.tsx` to import and render `<PlaceholderShell>` at the `/` route.

Acceptance: `npm run dev` → navigating to `/` renders the logotype, subtitle, and Begin button on a dark background. The Begin button applies design tokens visually. `npm run build` passes.

---

**Task 6.3 — Verify index.html baseline**

Update `index.html` to match design Section 10.3 exactly:
- `lang="en"` on `<html>`
- `<meta name="viewport" content="width=device-width, initial-scale=1">`
- `<meta name="description" ...>` with the Nevermore description
- `<title>Nevermore: The Curious Children's Society</title>`
- `<link rel="icon">` pointing to `/images/favicon.svg`

Create a minimal `public/images/favicon.svg` (a simple moon or raven shape, `viewBox="0 0 32 32"`).

Acceptance: Page source contains all required meta tags. The `lang` attribute is present. The favicon link does not produce a 404 in the browser console.

---

### Group 7 — Steering Files, Final Lint, and Verification

**Task 7.1 — Write coding-standards.md steering file**

Create `.kiro/steering/coding-standards.md` covering everything defined in design Section 11.1:

- TypeScript strict mode: no `any`, no non-null assertions without justification, prefer `unknown` over `any` when type is uncertain
- Components: functional only, no class components
- Exports: named exports for all components and hooks; default exports only for lazy-loaded route components
- File naming: PascalCase for component files and directories, camelCase for modules, kebab-case for asset files
- Import ordering: builtin → external → `@core/` → `@ui/` → `@realms/` (own only) → `@assets/` → relative
- Cross-realm import prohibition: a file in `src/realms/<A>/` must never import from `src/realms/<B>/`
- Barrel exports: every directory exposes a typed `index.ts`; do not import from deep paths when a barrel exists
- Testing: test files co-located with the source file they test (`Button.test.tsx` next to `Button.tsx`)

Acceptance: File exists and contains all required sections. Readable and actionable.

---

**Task 7.2 — Write design-system.md steering file**

Create `.kiro/steering/design-system.md` covering everything defined in design Section 11.2:

- Color palette: all token names, hex values, and usage guidelines (reference design.md Section 2.2)
- Typography: three font roles, intended fonts, fallback stacks, minimum sizes, weight usage
- Spacing scale: all 10 values including touch-min and touch-comfortable
- Z-index levels: all 6 named levels with usage context
- CSS ambient animation conventions: five keyframes, compositor-thread only, duration ranges, reduced-motion requirement
- Framer Motion guidelines: use only for page-level transitions and UI enter/exit; not for ambient loops
- Touch targets: 44px minimum, 56px preferred for primary actions
- Audio design language: soft and warm, no sudden loud sounds, all interactions have both audio and visual feedback

Acceptance: File exists and contains all required sections.

---

**Task 7.3 — Write child-safety.md steering file**

Create `.kiro/steering/child-safety.md` covering everything defined in design Section 11.3:

- Target age range: 5–8 years
- Prohibited visual content: jump scares, gore, horror imagery, frightening characters
- Prohibited mechanics: punishment, time pressure, public leaderboards, failure penalties
- Prohibited features: advertisements, real-money transactions, public chat, unrestricted AI conversations
- WCAG 2.1 AA compliance: hard requirement from day one, not a retrofit
- Language and feedback: age-appropriate vocabulary, positive reinforcement only
- Challenge failure: gentle, non-punishing, encouraging — never a buzzer or alarm sound
- Audio safety rules: no sudden loud sounds, thunder must be distant and rolling, incorrect answer feedback is soft and kind, no horror audio tropes
- The game must be fully usable without sound: no instruction or game state communicated through audio alone

Acceptance: File exists and contains all required sections.

---

**Task 7.4 — Write realm-authoring.md steering file**

Create `.kiro/steering/realm-authoring.md` covering everything defined in design Section 11.4:

- Required file structure for a new realm (directory tree with components/, challenges/, characters/, realm.config.ts, index.ts)
- `RealmConfig` interface: each field documented with type, purpose, and example value
- `RealmAudioConfig` sub-object: musicTrack, ambienceLayers (0–3), realmSelectSfx, realmEnterSfx
- Realm ID convention: kebab-case, must match the URL segment in `routes.tsx` and the key in `realmRegistry.ts`
- Cross-realm import prohibition: explicitly restated
- How to register a new realm: 3 steps (create config, add to registry, add route)
- SVG placeholder naming: `src/assets/realms/<realm-id>.svg`
- Realm color palette: must use tokens from `src/core/tokens/tokens.ts`; no arbitrary hex values in configs

Acceptance: File exists and contains all required sections. A developer unfamiliar with the codebase could add a seventh realm by following this document alone.

---

**Task 7.5 — Final lint, build, and test verification**

Run the full verification suite and confirm everything passes clean.

Steps:
1. `npm run lint` — zero errors, zero warnings
2. `npm run build` — zero TypeScript errors, zero build errors
3. `npm test` — all tests pass (target: ≥20 passing tests across all test files)
4. Manual browser check: `npm run dev`
   - `/` renders the placeholder shell correctly (logo, subtitle, Begin button on dark background)
   - `/unknown-route` redirects to `/`
   - AudioControls widget is visible in the bottom-right corner
   - Begin button is interactive (hover state visible, click registers)
   - No console errors on load

Fix any issues found before marking this task complete.

Acceptance: All three automated checks pass clean. All four manual browser checks pass. No console errors.

---

**Task 7.6 — Remove smoke test and clean up**

Remove `src/core/smoke.test.ts` created in Task 1.6 (it was only needed to verify the test runner). Confirm `npm test` still passes without it.

Confirm:
- No `TODO` or `FIXME` comments remain in Spec 1 files (acceptable: `// Spec 2: ...` comments marking deferred work)
- No unused imports in any file (`npm run lint` enforces this)
- No dead files from the Vite template remain

Acceptance: `npm run lint`, `npm run build`, and `npm test` all pass. The workspace is clean.

---

## Task Summary

| Task | Group | Day | Est. time | Deliverable |
|---|---|---|---|---|
| 1.1 | Scaffold | 1 | 20 min | Vite project initialized |
| 1.2 | Scaffold | 1 | 15 min | All dependencies installed and pinned |
| 1.3 | Scaffold | 1 | 25 min | Path aliases and TS strict config |
| 1.4 | Scaffold | 1 | 20 min | ESLint configured and passing |
| 1.5 | Scaffold | 1 | 40 min | Tailwind, global CSS, keyframes |
| 1.6 | Scaffold | 1 | 15 min | Vitest running with smoke test |
| 2.1 | Structure | 1 | 25 min | Complete src/ directory tree |
| 2.2 | Structure | 1 | 10 min | public/audio/ directory tree |
| 3.1 | Types | 1 | 20 min | RealmId, RealmConfig types |
| 3.2 | Types | 1 | 15 min | ProgressState types |
| 3.3 | Types | 1 | 20 min | Audio types (SfxEvent, AudioManagerInterface) |
| 3.4 | Types | 1 | 20 min | Design tokens constants |
| 4.1 | Core logic | 1 | 45 min | Progress store + 5 tests |
| 4.2 | Core logic | 1 | 15 min | Sound catalog |
| 4.3 | Core logic | 1 | 60 min | Audio manager + 6 tests |
| 4.4 | Core logic | 1 | 30 min | useAudio, useProgress hooks |
| 4.5 | Core logic | 1 | 45 min | Realm configs, registry, router, App |
| 5.1 | UI | 2 | 40 min | Button + 4 tests |
| 5.2 | UI | 2 | 35 min | DialogBox + 5 tests |
| 5.3 | UI | 2 | 35 min | Modal + 5 tests |
| 5.4 | UI | 2 | 25 min | Transition + 2 tests |
| 5.5 | UI | 2 | 35 min | AudioControls + 3 tests |
| 6.1 | Assets | 2 | 60 min | 8 SVG placeholder assets |
| 6.2 | Assets | 2 | 30 min | Placeholder shell |
| 6.3 | Assets | 2 | 15 min | index.html baseline + favicon |
| 7.1 | Steering | 2 | 25 min | coding-standards.md |
| 7.2 | Steering | 2 | 25 min | design-system.md |
| 7.3 | Steering | 2 | 20 min | child-safety.md |
| 7.4 | Steering | 2 | 20 min | realm-authoring.md |
| 7.5 | Verify | 2 | 20 min | Full lint + build + test + manual check |
| 7.6 | Verify | 2 | 10 min | Cleanup |

**Day 1 total: ~445 min (~7.5 hours)**  
**Day 2 total: ~375 min (~6.25 hours)**  
**Spec 1 total: ~820 min (~13.5 hours across 2 days)**

> Times are estimates for a single developer working without interruptions. The Day 1 total is tight; Tasks 4.3 (audio manager) and 4.5 (routing) carry the most risk. If Day 1 runs long, Tasks 7.1–7.4 (steering files) can be completed first thing on Day 2 as lighter warm-up work before the UI components.

---

## Dependencies Between Tasks

```
1.1 → 1.2 → 1.3 → 1.4
           → 1.5 → 1.6
                 → 2.1 → 2.2
                       → 3.1 → 3.2
                              → 3.3 → 3.4
                                    → 4.1
                                    → 4.2 → 4.3 → 4.4 → 4.5 → 5.1
                                                              → 5.2
                                                              → 5.3 → 5.4
                                                                     → 5.5 → 6.1
                                                                            → 6.2 → 6.3
                                                                                   → 7.1
                                                                                   → 7.2
                                                                                   → 7.3
                                                                                   → 7.4
                                                                                   → 7.5 → 7.6
```

Tasks 7.1–7.4 (steering files) have no technical dependencies — they can be written at any point from Task 2.1 onwards. They are placed at the end to avoid blocking implementation, but could be interleaved with Day 2 UI work if a task is blocked.

---

## Out of Scope

Nothing beyond what is listed in design.md Out of Scope. No task here touches:
- Opening animation or Morrow dialogue
- Audio crossfade behavioral implementation
- Atlas map or realm hub scenes
- Challenge content
- Parent settings or cloud save
