# Spec 01 — Foundation

## Nevermore: The Curious Children's Society

**Version:** 1.1  
**Status:** Draft — Awaiting Final Approval  
**Scope:** Project scaffold, toolchain, shared systems, design tokens, and project-wide standards. No visible game content.

---

## Background

This spec establishes the complete technical foundation for Nevermore. All subsequent specs (Opening Experience, Enchanted Atlas, Realm Shell, and the six Realms) depend on the systems, structure, and conventions established here. No feature work should begin until this spec is complete and verified.

---

## Revision History

| Version | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.0     | Initial draft                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 1.1     | Applied changes C1–C9 following consistency review: added ESLint (C1); added hook stubs to REQ-F03 and a new hooks requirement (C2); moved tokens to `src/core/tokens/` (C3); added font loading strategy (C4); clarified crossfade is typed in Spec 1, behaviorally verified in Spec 2 (C5); scoped Modal to lightweight stub (C6); resolved placeholderIcon to string path only (C7); added viewport meta requirement (C8); extended reduced-motion rule to CSS keyframes (C9) |

---

## Requirements

Requirements are written in EARS (Easy Approach to Requirements Syntax) notation.  
Every requirement is uniquely numbered and independently testable.

---

### REQ-F01 — Project Scaffold

**REQ-F01-01**  
When the project is initialized, the system SHALL generate a Vite project configured with React 18 and TypeScript strict mode.

**REQ-F01-02**  
When the project is built, the system SHALL produce a static bundle containing no server-side rendering requirements, so the application can be deployed to any static hosting provider.

**REQ-F01-03**  
When a developer runs the development server, the system SHALL start without errors and serve the application at a local URL within 10 seconds.

**REQ-F01-04**  
When a developer runs the production build command, the system SHALL complete without TypeScript errors, linting errors, or build failures.

**REQ-F01-05**  
The project SHALL enforce TypeScript strict mode, with `noImplicitAny`, `strictNullChecks`, and `strictFunctionTypes` enabled.

**REQ-F01-06** _(added C1)_  
The project SHALL install and configure ESLint with a TypeScript-aware ruleset (using `@typescript-eslint/eslint-plugin` and `@typescript-eslint/parser`). A `lint` script SHALL be defined in `package.json` so linting can be run as `npm run lint`. The lint configuration SHALL enforce no unused variables, no implicit `any`, consistent import ordering, and the prohibition on cross-realm imports.

---

### REQ-F02 — Dependency Installation

**REQ-F02-01**  
The project SHALL include React Router v6 as a dependency, configured for browser-history-based URL routing.

**REQ-F02-02**  
The project SHALL include Tailwind CSS v3, configured with a custom theme extending the project design tokens.

**REQ-F02-03**  
The project SHALL include Framer Motion for declarative React-based animations and page transitions.

**REQ-F02-04**  
The project SHALL include Zustand for lightweight global state management.

**REQ-F02-05**  
The project SHALL include Howler.js for cross-browser audio playback.

**REQ-F02-06**  
The project SHALL include Vitest and React Testing Library for unit and integration testing.

**REQ-F02-07**  
The project SHALL pin all dependencies to exact versions in `package.json` to ensure reproducible builds.

**REQ-F02-08**  
The project SHALL not include any AI SDK, language model client, chat interface, or real-time communication library.

---

### REQ-F03 — Folder Structure

**REQ-F03-01**  
The project SHALL implement the following top-level `src/` directory structure, with each directory containing at minimum an `index.ts` barrel export or placeholder file:

```
src/
  assets/
    branding/
    characters/
    realms/
  core/
    audio/
    progress/
    routing/
    tokens/
    types/
  ui/
  scenes/
    Opening/
    SocietyIntro/
    Atlas/
  realms/
    WhisperingWilds/
    MidnightAthenaeum/
    ClockworkCrypt/
    ThornveilConservatory/
    PeculiarAtelier/
    HollowHearth/
  hooks/
```

The `src/hooks/` directory SHALL contain at minimum stub implementations of `useAudio.ts` and `useProgress.ts`. _(updated C2)_

**REQ-F03-02**  
Each realm directory under `src/realms/` SHALL contain the following subdirectories at initialization: `components/`, `challenges/`, `characters/`, and a `realm.config.ts` file.

**REQ-F03-03**  
The project SHALL contain a `public/` directory with subdirectories for `audio/`, `fonts/`, and `images/`, each containing a `.gitkeep` placeholder so the directories are tracked in version control.

**REQ-F03-04**  
No realm directory SHALL import from another realm directory. Cross-realm logic SHALL only be expressed through `src/core/`.

---

### REQ-F04 — Design Tokens

**REQ-F04-01** _(updated C3)_  
The project SHALL define a design token file at `src/core/tokens/tokens.ts` that exports named constants for all project colors, with values that reflect the gothic-fairytale visual direction (deep purples, midnight blues, warm ambers, parchment whites, and moss greens). Shared TypeScript interfaces and types SHALL remain in `src/core/types/`, keeping constants and type definitions in separate directories.

**REQ-F04-02**  
The project SHALL extend the Tailwind CSS theme in `tailwind.config.ts` with the custom color palette from REQ-F04-01, so all colors are accessible as Tailwind utility classes.

**REQ-F04-03** _(updated C4)_  
The project SHALL define typography tokens for at minimum three font roles: `display` (decorative gothic headings), `body` (readable body text), and `ui` (interface labels and buttons). The font loading strategy SHALL be declared in Spec 1: custom font files SHALL be placed in `public/fonts/` and loaded via `@font-face` declarations in the global stylesheet. If final custom fonts are not yet available, system font stack fallbacks SHALL be defined for each role with a code comment identifying the intended replacement font.

**REQ-F04-04**  
The project SHALL define spacing tokens for touch-target sizing: the minimum interactive touch target SHALL be 44×44 CSS pixels, in compliance with WCAG 2.1 Success Criterion 2.5.5.

**REQ-F04-05**  
The project SHALL define a set of named z-index levels (e.g., `base`, `overlay`, `modal`, `tooltip`) to prevent arbitrary z-index values across components.

**REQ-F04-06**  
The project SHALL define CSS custom properties (variables) in a global stylesheet that map to the design tokens, so they are available outside of Tailwind utility classes.

---

### REQ-F05 — Routing

**REQ-F05-01**  
The application SHALL define routes using React Router v6 `createBrowserRouter`, with the following URL structure:

| Route             | Scene                              |
| ----------------- | ---------------------------------- |
| `/`               | Opening Experience (Spec 2)        |
| `/intro`          | Society Introduction (Spec 2)      |
| `/atlas`          | Enchanted Atlas world map (Spec 3) |
| `/realm/:realmId` | Realm hub scene (Spec 4+)          |
| `*`               | 404 / Not Found redirect to `/`    |

**REQ-F05-02**  
When a user navigates to an unknown route, the application SHALL redirect to `/` without displaying an error page or broken UI.

**REQ-F05-03**  
The routing configuration SHALL be defined in a single file at `src/core/routing/routes.tsx` and imported by `App.tsx`.

**REQ-F05-04**  
Each realm route SHALL accept a `:realmId` URL parameter corresponding to the realm's kebab-case identifier (e.g., `whispering-wilds`, `midnight-athenaeum`).

**REQ-F05-05**  
The routing layer SHALL be the only place that maps `realmId` strings to realm components. Realm components SHALL NOT reference each other directly.

---

### REQ-F06 — Progress Store

**REQ-F06-01**  
The application SHALL implement a Zustand store at `src/core/progress/progressStore.ts` that tracks per-realm progress for each of the six realms.

**REQ-F06-02**  
The progress store SHALL track at minimum the following state per realm: `visited` (boolean), `challengesCompleted` (array of string IDs), and `unlockedAt` (ISO timestamp string or null).

**REQ-F06-03**  
The progress store SHALL persist its state to `localStorage` using Zustand's `persist` middleware, under the key `nevermore-progress`.

**REQ-F06-04**  
When the application loads, the progress store SHALL rehydrate from `localStorage` automatically, so a child's progress is restored between sessions.

**REQ-F06-05**  
The progress store SHALL expose a `resetProgress()` action that clears all progress and removes the `localStorage` entry, to allow parents or educators to reset a child's save state.

**REQ-F06-06**  
The progress store SHALL be strongly typed: realm identifiers SHALL use a TypeScript union type (`RealmId`) defined in `src/core/types/`, not arbitrary strings.

---

### REQ-F07 — Audio Manager

**REQ-F07-01**  
The application SHALL implement an audio manager module at `src/core/audio/audioManager.ts` that wraps Howler.js and exposes a consistent API for playing, pausing, stopping, and fading audio tracks.

**REQ-F07-02**  
The audio manager SHALL support two audio categories: `music` (looping ambient tracks) and `sfx` (one-shot sound effects), with independent volume controls for each category.

**REQ-F07-03**  
The audio manager SHALL handle the browser autoplay restriction by not attempting to play audio until the first user interaction has occurred.

**REQ-F07-04** _(updated C5)_  
The audio manager SHALL expose a `crossfade(trackPath: string, durationMs?: number): void` method that is correctly typed and exported as part of the public API in Spec 1. The default duration parameter SHALL be 1500 milliseconds. Full behavioral verification of the crossfade effect (simultaneous volume ramping between two Howler instances) is deferred to Spec 2, when audio files are first present in the project.

**REQ-F07-05**  
The audio manager SHALL expose a mute toggle that silences all audio without destroying loaded sounds, so audio can be quickly resumed.

**REQ-F07-06**  
When an audio file is not found or fails to load, the audio manager SHALL fail silently and log a warning to the console, so missing audio assets do not crash the application.

---

### REQ-F08 — Shared UI Components (Stubs)

**REQ-F08-01**  
The project SHALL define a stub `Button` component at `src/ui/Button/Button.tsx` that accepts `label`, `onClick`, `disabled`, and `variant` props. It SHALL meet the minimum 44×44px touch target requirement.

**REQ-F08-02**  
The project SHALL define a stub `DialogBox` component at `src/ui/DialogBox/DialogBox.tsx` for Morrow's speech and narration. It SHALL accept `text`, `speakerName`, and `onClose` props.

**REQ-F08-03** _(updated C6)_  
The project SHALL define a stub `Modal` component at `src/ui/Modal/Modal.tsx`. In Spec 1, the Modal SHALL render with `role="dialog"` and `aria-modal="true"`, render its children into a React portal, and close when the Escape key is pressed. Full focus trapping (cycling keyboard focus within the modal and preventing focus from escaping to background content) is deferred to the first spec that actively uses the Modal in a user-facing flow.

**REQ-F08-04**  
The project SHALL define a stub `Transition` wrapper component at `src/ui/Transition/Transition.tsx` using Framer Motion that wraps page-level content and applies a default fade transition on mount and unmount.

**REQ-F08-05**  
All stub UI components SHALL render visually without crashing and SHALL include the correct ARIA roles and attributes for their component type.

---

### REQ-F09 — Realm Configuration System

**REQ-F09-01** _(updated C7)_  
The project SHALL define a `RealmConfig` TypeScript interface in `src/core/types/` that describes the metadata for a realm, including at minimum: `id` (RealmId), `name` (string), `tagline` (string), `educationalTheme` (string), `colorPalette` (object with named color values), `musicTrack` (string file path), and `placeholderIcon` (string file path pointing to an SVG asset under `src/assets/realms/`). Component-based icons are deferred to later specs.

**REQ-F09-02**  
Each realm directory SHALL contain a `realm.config.ts` file that exports a single object conforming to the `RealmConfig` interface.

**REQ-F09-03**  
The project SHALL define a realm registry at `src/core/routing/realmRegistry.ts` that imports all six realm configs and exports them as a keyed record, so the Atlas and routing layer can access realm metadata without importing realm components directly.

**REQ-F09-04**  
Realm configs SHALL define placeholder color palettes that reflect each realm's intended visual identity, using values from the global design token set.

---

### REQ-F10 — SVG Placeholder Assets

**REQ-F10-01**  
The project SHALL include a unique SVG placeholder icon for each of the six realms, stored under `src/assets/realms/`. Each SVG SHALL use a distinct color palette and simple shape composition that communicates the realm's theme.

**REQ-F10-02**  
The project SHALL include an SVG placeholder for the Morrow character, stored at `src/assets/characters/morrow.svg`, using a friendly ghost-like silhouette.

**REQ-F10-03**  
The project SHALL include an SVG placeholder for the Nevermore logotype / wordmark, stored at `src/assets/branding/nevermore-logo.svg`.

**REQ-F10-04**  
All placeholder SVGs SHALL use `role="img"` and `aria-label` attributes describing their content, in compliance with WCAG 2.1 Success Criterion 1.1.1.

**REQ-F10-05**  
All placeholder SVG files SHALL be organized so final illustrated assets can replace them by substituting files at the same path, without requiring changes to any component that imports them.

---

### REQ-F11 — Accessibility Baseline

**REQ-F11-01**  
The application SHALL define a global focus style in its base CSS that provides a clearly visible focus ring on all interactive elements, meeting WCAG 2.1 Success Criterion 2.4.7.

**REQ-F11-02**  
The application SHALL define base font sizes such that body text renders at a minimum of 16px at default browser zoom, and heading text at a minimum of 24px.

**REQ-F11-03**  
All color combinations used in the design token palette SHALL be documented with their WCAG contrast ratios. Text token combinations SHALL meet a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text (WCAG 2.1 AA).

**REQ-F11-04** _(updated C9)_  
The application SHALL define a `prefers-reduced-motion` media query in its global CSS that disables or reduces non-essential animations for users who have enabled this system setting. This rule SHALL cover both Framer Motion transitions and CSS keyframe animations used for ambient environmental effects (such as flickering, floating, or pulsing). Framer Motion's `useReducedMotion` hook SHALL be used in animated components to respect this preference programmatically.

**REQ-F11-05**  
The application root `<html>` element SHALL include a `lang` attribute set to the application's primary language (English: `lang="en"`).

**REQ-F11-06** _(added C8)_  
The `index.html` file SHALL include `<meta name="viewport" content="width=device-width, initial-scale=1">` to ensure correct scaling on tablet and touch devices, which are the primary target hardware for this application.

---

### REQ-F12 — Project-Wide Guidelines (Steering Files)

**REQ-F12-01**  
The project SHALL include a steering file at `.kiro/steering/coding-standards.md` that documents TypeScript conventions, component patterns, naming conventions, and import rules (including the prohibition on cross-realm imports).

**REQ-F12-02**  
The project SHALL include a steering file at `.kiro/steering/design-system.md` that documents the visual language, color palette, typography roles, animation principles, and the CSS/SVG ambient animation conventions for the project.

**REQ-F12-03**  
The project SHALL include a steering file at `.kiro/steering/child-safety.md` that documents the child safety and product principles: no advertisements, no unrestricted AI, no jump scares, no punishment mechanics, appropriate age range (5–8), and WCAG 2.1 AA compliance.

**REQ-F12-04**  
The project SHALL include a steering file at `.kiro/steering/realm-authoring.md` that documents how to create a new realm, the required files, the `RealmConfig` interface, naming conventions, and the rule that realm directories must not import from one another.

---

### REQ-F13 — Placeholder Application Shell

**REQ-F13-01**  
The application SHALL render a minimal placeholder shell at `/` that displays the Nevermore logotype SVG, a subtitle, and a "Begin" button, so the routing and component system can be verified end-to-end before Spec 2 begins.

**REQ-F13-02**  
The placeholder shell SHALL apply the global design tokens (background color, typography, and button styling) so the visual foundation can be visually verified.

**REQ-F13-03**  
The placeholder shell SHALL be replaced entirely by the Opening Experience in Spec 2 and SHALL contain no logic that leaks into Spec 2 content.

---

### REQ-F14 — Custom React Hooks (Stubs)

_(added C2)_

**REQ-F14-01**  
The project SHALL define a stub `useAudio` custom hook at `src/hooks/useAudio.ts` that wraps the audio manager module and exposes its API to React components without requiring direct imports of `audioManager.ts` from within component files.

**REQ-F14-02**  
The project SHALL define a stub `useProgress` custom hook at `src/hooks/useProgress.ts` that wraps the Zustand progress store and exposes typed selectors and actions to React components.

**REQ-F14-03**  
Both hooks SHALL be correctly typed and return the same interface that the underlying modules expose, so components authored in later specs can consume them without modification to the hook signature.

---

## Out of Scope for This Spec

The following are explicitly deferred to later specs and SHALL NOT be implemented here:

- Opening animation sequence (Spec 2)
- Morrow character dialogue or behavior (Spec 2)
- Behavioral verification of audio crossfade (Spec 2, once audio files are present)
- Full Modal focus trapping (deferred to first active use)
- Enchanted Atlas map rendering (Spec 3)
- Realm hub scenes or environments (Spec 4)
- Any challenge or activity content (Specs 5–8)
- Component-based realm icons (deferred from REQ-F09-01)
- Parent dashboard or settings screen
- Internationalization / multi-language support
- Cloud save or account system
- Any AI or language model integration

---

## Acceptance Criteria Summary

| Requirement | Verifiable by                                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| REQ-F01     | `npm run dev` starts without error; `npm run build` completes without error; `npm run lint` completes without error                     |
| REQ-F02     | `package.json` lists all required dependencies at exact versions; no AI SDK present                                                     |
| REQ-F03     | Directory tree matches specification; `useAudio.ts` and `useProgress.ts` exist in `src/hooks/`; no cross-realm imports present          |
| REQ-F04     | Tokens in `src/core/tokens/`; types in `src/core/types/`; Tailwind extended; font strategy declared; contrast ratios documented         |
| REQ-F05     | All routes resolve correctly; unknown routes redirect to `/`                                                                            |
| REQ-F06     | Progress persists across page reloads; `resetProgress()` clears state and localStorage entry                                            |
| REQ-F07     | Audio manager initialises; respects autoplay policy; `crossfade()` method is typed and exported; behavioral test deferred to Spec 2     |
| REQ-F08     | All stub components render without crashing; Modal has correct ARIA and closes on Escape; ARIA attributes present on all                |
| REQ-F09     | All six realm configs exist, type-check, and use string paths for `placeholderIcon`; registry exports correctly                         |
| REQ-F10     | All 8 SVG placeholders exist at correct paths, have ARIA labels, and use distinct visual identities                                     |
| REQ-F11     | Focus ring visible; font sizes correct; reduced-motion query covers keyframes and Framer Motion; `lang="en"` set; viewport meta present |
| REQ-F12     | All four steering files exist and contain the required guidance, including ambient animation conventions                                |
| REQ-F13     | Placeholder shell renders at `/` with tokens applied; no Spec 2 logic present                                                           |
| REQ-F14     | `useAudio` and `useProgress` hooks exist, are typed, and compile without errors                                                         |
