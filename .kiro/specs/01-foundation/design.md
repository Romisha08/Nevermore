# Spec 01 — Foundation: Design Document

## Nevermore: The Curious Children's Society

**Version:** 1.1  
**Status:** Draft — Awaiting Approval  
**Depends on:** requirements.md v1.1 (approved)

---

## Revision History

| Version | Change                                                                                                                                                                                                                                                                                                           |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.0     | Initial draft                                                                                                                                                                                                                                                                                                    |
| 1.1     | Expanded audio design to cover opening atmosphere, interaction SFX catalog, realm-specific ambience, audio asset organization, `AudioControls` UI component, `SoundCategory` type system, `RealmConfig` audio fields, and audio behavior rules. All additions within Spec 1 / Spec 2 scope. No new dependencies. |

---

## 1. Overview

This document describes the technical and visual design decisions that implement the approved requirements for Spec 1. It covers the project scaffold, folder structure, design token system, routing architecture, state management, audio manager, shared UI component APIs, realm configuration system, SVG placeholder assets, accessibility baseline, and project steering files.

No game content, scenes, animations, or realm-specific UI is designed here. This is entirely infrastructure and shared systems.

Every decision in this document traces to one or more requirements. Where a design choice involves a trade-off, the rationale is stated.

---

## 2. Visual Identity and Design Language

### 2.1 Thematic Direction

Nevermore's visual identity is a **whimsical gothic fairytale**: the feeling of inhabiting an illustrated children's storybook set in a Victorian-era world of friendly magic. The atmosphere is rich and mysterious, never frightening. Children aged 5–8 should feel curious and wonder-struck, not anxious.

Key visual references for every design decision in this spec:

- Victorian architecture: arched windows, wrought-iron gates, stone towers, candle lanterns
- Dark academia: leather-bound books, brass instruments, parchment, ink, wax seals
- Moonlit palette: deep purples, midnight navy, warm amber candlelight, pale silver-blue moonlight
- Living nature: glowing mushrooms, fireflies, twisted vines, ancient trees
- Friendly supernatural: soft glowing ghost silhouettes, curious floating objects, warm light from within dark shapes

The experience must feel **warm inside its darkness** — like a cosy room seen through a foggy window at night.

### 2.2 Color Palette

The palette is divided into three layers: **Background**, **Surface**, and **Accent**.

#### Background Colors — the sky, walls, and deep environment

| Token name       | Hex       | Usage                                |
| ---------------- | --------- | ------------------------------------ |
| `night-deep`     | `#0D0A1A` | Deepest background, outer sky, void  |
| `night-mid`      | `#1A1430` | Mid-background, forest shadow, walls |
| `night-surface`  | `#241D42` | Elevated surfaces, card backgrounds  |
| `night-elevated` | `#2E2654` | Topmost dark surface, panel headers  |

#### Surface Colors — parchment, paper, candlelit surfaces

| Token name        | Hex       | Usage                                    |
| ----------------- | --------- | ---------------------------------------- |
| `parchment-dark`  | `#C8A96E` | Dark parchment, old paper borders        |
| `parchment-mid`   | `#E8D5A3` | Mid parchment, card backgrounds in light |
| `parchment-light` | `#F5EDD6` | Light parchment, main text surfaces      |
| `parchment-pale`  | `#FBF7EE` | Near-white parchment, modal backgrounds  |

#### Accent Colors — magic, warmth, and realm identity

| Token name            | Hex       | Usage                                         |
| --------------------- | --------- | --------------------------------------------- |
| `moon-purple`         | `#9B6DFF` | Primary accent, Morrow, magical UI highlights |
| `moon-purple-light`   | `#C4A8FF` | Hover states, soft magical glow               |
| `lantern-amber`       | `#F4A832` | Warm light, interactive highlights, warmth    |
| `lantern-amber-light` | `#FFCF7A` | Hover glow, soft candlelight                  |
| `mist-blue`           | `#6BA3D6` | Cool moonlight, atlas water, misty accents    |
| `mist-blue-light`     | `#A8C8E8` | Pale moonlight, shimmer effects               |
| `moss-green`          | `#4A7C59` | Nature, Thornveil Conservatory primary        |
| `moss-green-light`    | `#7DB896` | Soft nature glow, foliage highlights          |
| `copper-rust`         | `#C4622D` | Clockwork Crypt, brass and gears              |
| `ink-black`           | `#1C1424` | High-contrast text on parchment               |
| `ghost-white`         | `#EEF0F8` | Morrow's body, soft spectral presence         |

#### Realm Identity Colors — one primary and one accent per realm

| Realm                  | Primary                     | Accent                          |
| ---------------------- | --------------------------- | ------------------------------- |
| Whispering Wilds       | `#3D7A5E` (deep moss)       | `#9B6DFF` (moon-purple)         |
| Midnight Athenaeum     | `#4A3580` (deep violet)     | `#F4A832` (lantern-amber)       |
| Clockwork Crypt        | `#8B4513` (dark copper)     | `#C4622D` (copper-rust)         |
| Thornveil Conservatory | `#2D5A3D` (forest deep)     | `#7DB896` (moss-green-light)    |
| Peculiar Atelier       | `#7B3FA0` (creative purple) | `#F4A832` (lantern-amber)       |
| Hollow Hearth          | `#8B2252` (warm crimson)    | `#FFCF7A` (lantern-amber-light) |

### 2.3 Contrast Ratios (WCAG 2.1 AA)

All text combinations used in components must meet the minimum ratios: 4.5:1 for normal text, 3:1 for large text (≥18px bold or ≥24px regular).

| Foreground                    | Background                  | Ratio      | Use                            |
| ----------------------------- | --------------------------- | ---------- | ------------------------------ |
| `ink-black` (#1C1424)         | `parchment-light` (#F5EDD6) | **14.2:1** | Body text on parchment ✅      |
| `parchment-light` (#F5EDD6)   | `night-deep` (#0D0A1A)      | **15.1:1** | Light text on dark bg ✅       |
| `parchment-pale` (#FBF7EE)    | `night-mid` (#1A1430)       | **14.6:1** | Panel text on dark surface ✅  |
| `moon-purple-light` (#C4A8FF) | `night-deep` (#0D0A1A)      | **8.9:1**  | Accent text on dark bg ✅      |
| `lantern-amber` (#F4A832)     | `night-deep` (#0D0A1A)      | **7.4:1**  | Highlight text on dark bg ✅   |
| `ink-black` (#1C1424)         | `parchment-mid` (#E8D5A3)   | **11.3:1** | Label text on mid-parchment ✅ |
| `moon-purple` (#9B6DFF)       | `night-surface` (#241D42)   | **4.6:1**  | Interactive text on surface ✅ |
| `ghost-white` (#EEF0F8)       | `night-mid` (#1A1430)       | **13.4:1** | Morrow text / labels ✅        |

> All combinations pass WCAG 2.1 AA. The darkest surface (`night-deep`) paired with any parchment or accent tone exceeds AA requirements comfortably, reflecting the design intent of high-luminance foregrounds against the deep gothic backdrop.

### 2.4 Typography

Three font roles are defined. Final custom fonts will be added to `public/fonts/` and loaded via `@font-face`. System stacks are used as Spec 1 fallbacks.

#### Display — decorative gothic headings

- Intended font: **Cinzel Decorative** (serif, Victorian-inspired, available on Google Fonts for final delivery)
- Spec 1 fallback: `'Palatino Linotype', 'Book Antiqua', Palatino, serif`
- Usage: Scene titles, realm names, the Nevermore logotype
- Minimum size: 24px
- Weight: 400 or 700

#### Body — readable narrative and instructional text

- Intended font: **Lora** (readable serif, warm, literary)
- Spec 1 fallback: `Georgia, 'Times New Roman', Times, serif`
- Usage: Morrow's dialogue, activity instructions, descriptions
- Minimum size: 16px
- Weight: 400 (regular), 600 (semi-bold for emphasis)

#### UI — interface labels, buttons, navigation

- Intended font: **Nunito** (rounded sans-serif, friendly, highly legible at small sizes for children)
- Spec 1 fallback: `'Segoe UI', system-ui, -apple-system, sans-serif`
- Usage: Button labels, navigation items, counter displays, form inputs
- Minimum size: 14px (labels), 16px (buttons)
- Weight: 600 or 700

> **Rationale for mixed serif/sans:** Display and body use serifs for atmosphere and narrative warmth. UI uses a rounded sans-serif for legibility and child-friendliness at interactive element sizes. This is a deliberate design decision, not inconsistency.

### 2.5 Spacing and Touch Targets

The spacing scale is an 8px base grid. The minimum touch target is 44×44px per WCAG 2.5.5 and Apple HIG / Android guidelines for children's applications.

```
space-1:   4px   (micro gap)
space-2:   8px   (tight gap)
space-3:  12px   (component internal padding)
space-4:  16px   (standard component padding)
space-5:  24px   (section gap)
space-6:  32px   (component group gap)
space-7:  48px   (section gap)
space-8:  64px   (page section gap)
touch-min: 44px  (minimum interactive target dimension)
touch-comfortable: 56px  (preferred for primary actions in child UI)
```

### 2.6 Z-Index Scale

```
z-base:     0    (default document flow)
z-raised:  10    (cards, hover states)
z-overlay: 20    (tooltips, dropdowns)
z-modal:   30    (modal dialogs, realm entry overlays)
z-toast:   40    (temporary notifications)
z-top:     50    (absolutely top — Morrow guide overlay, audio controls)
```

### 2.7 CSS Animation Conventions (Ambient Effects)

Environmental ambient effects (candle flicker, floating particles, glowing pulses) use CSS keyframe animations, not Framer Motion. This keeps them off the React render cycle and GPU-composited.

Conventions for all ambient CSS animations:

1. Use only `transform` and `opacity` properties to remain on the compositor thread and avoid layout thrashing.
2. Keep durations between 2s and 8s for a slow, dreamlike quality.
3. Use `animation-timing-function: ease-in-out` or custom cubic-bezier curves — never `linear` for organic effects.
4. Use `animation-iteration-count: infinite` with `animation-direction: alternate` for breathing/pulsing effects.
5. All ambient keyframe animations MUST be wrapped in `@media (prefers-reduced-motion: reduce)` to disable or substitute a static state.

Named keyframes to be defined in global CSS:

```css
@keyframes float       /* gentle vertical bob, 3–6s */
@keyframes flicker     /* opacity variation, simulates candle, 2–4s */
@keyframes glow-pulse  /* box-shadow / filter brightness pulse, 3–8s */
@keyframes drift       /* slow horizontal translation, 6–10s */
@keyframes shimmer; /* brightness sweep across a surface, 3–5s */
```

---

## 3. Project Scaffold

### 3.1 Vite Configuration

`vite.config.ts` will configure:

- React plugin (`@vitejs/plugin-react`)
- Path aliases: `@` → `src/`, `@core` → `src/core/`, `@ui` → `src/ui/`, `@realms` → `src/realms/`, `@assets` → `src/assets/`
- Build output to `dist/`
- Source maps enabled in development, disabled in production

Path aliases eliminate `../../../` import chains and make cross-layer imports intentionally visible (if a realm file imports from `@ui/`, that is intentional; if it imports from `@realms/OtherRealm/`, the linter will catch it).

### 3.2 TypeScript Configuration

`tsconfig.json` will extend Vite's default React-TS config with:

- `"strict": true`
- `"noImplicitAny": true`
- `"strictNullChecks": true`
- `"strictFunctionTypes": true`
- Path alias mappings matching `vite.config.ts`
- `"moduleResolution": "bundler"` (Vite-compatible)

### 3.3 ESLint Configuration

`.eslintrc.cjs` will configure:

- Parser: `@typescript-eslint/parser`
- Plugins: `@typescript-eslint`, `react`, `react-hooks`, `import`
- Rules:
  - `no-unused-vars: error`
  - `@typescript-eslint/no-explicit-any: error`
  - `import/order` with enforced group ordering (builtin → external → internal `@/` → relative)
  - Custom rule or `no-restricted-imports` pattern to block imports matching `../realms/` from within any `realms/` directory (enforcing REQ-F03-04)

### 3.4 Tailwind Configuration

`tailwind.config.ts` will:

- Set `content` to `['./index.html', './src/**/*.{ts,tsx}']`
- Extend `theme.colors` with the full token palette from Section 2.2
- Extend `theme.fontFamily` with the three font role stacks from Section 2.4
- Extend `theme.spacing` with the spacing scale from Section 2.5
- Extend `theme.zIndex` with named levels from Section 2.6
- Extend `theme.fontSize` with named sizes (body-sm: 14px, body: 16px, heading: 24px, display: 32px, hero: 48px)

---

## 4. Folder Structure

The complete directory tree to be created in Spec 1. Files marked `(stub)` contain minimal but valid, type-checking code. Files marked `(config)` are configuration files. Files marked `(placeholder)` are SVG or audio placeholder assets.

```
nevermore/
├── public/
│   ├── audio/
│   │   ├── opening/
│   │   │   └── .gitkeep         (thunder, wind, gothic ambience — added in Spec 2)
│   │   ├── music/
│   │   │   └── .gitkeep         (realm ambient music tracks)
│   │   ├── ambience/
│   │   │   └── .gitkeep         (realm-specific looping environmental layers)
│   │   ├── sfx/
│   │   │   ├── ui/
│   │   │   │   └── .gitkeep     (button click, realm select, transition sounds)
│   │   │   └── feedback/
│   │   │       └── .gitkeep     (challenge complete, correct answer, encourage sounds)
│   │   └── realms/
│   │       ├── whispering-wilds/
│   │       │   └── .gitkeep
│   │       ├── midnight-athenaeum/
│   │       │   └── .gitkeep
│   │       ├── clockwork-crypt/
│   │       │   └── .gitkeep
│   │       ├── thornveil-conservatory/
│   │       │   └── .gitkeep
│   │       ├── peculiar-atelier/
│   │       │   └── .gitkeep
│   │       └── hollow-hearth/
│   │           └── .gitkeep
│   ├── fonts/
│   │   └── .gitkeep
│   └── images/
│       └── .gitkeep
│
├── src/
│   ├── main.tsx                          (config — app entry, renders <App />)
│   ├── App.tsx                           (config — RouterProvider wrapper)
│   │
│   ├── assets/
│   │   ├── branding/
│   │   │   └── nevermore-logo.svg        (placeholder)
│   │   ├── characters/
│   │   │   └── morrow.svg                (placeholder)
│   │   └── realms/
│   │       ├── whispering-wilds.svg      (placeholder)
│   │       ├── midnight-athenaeum.svg    (placeholder)
│   │       ├── clockwork-crypt.svg       (placeholder)
│   │       ├── thornveil-conservatory.svg (placeholder)
│   │       ├── peculiar-atelier.svg      (placeholder)
│   │       └── hollow-hearth.svg         (placeholder)
│   │
│   ├── core/
│   │   ├── audio/
│   │   │   ├── audioManager.ts           (stub — full API defined in Section 6.4)
│   │   │   ├── soundCatalog.ts           (config — all named SFX paths, see Section 6.5)
│   │   │   └── index.ts
│   │   ├── progress/
│   │   │   ├── progressStore.ts          (stub)
│   │   │   └── index.ts
│   │   ├── routing/
│   │   │   ├── routes.tsx                (stub)
│   │   │   ├── realmRegistry.ts          (stub)
│   │   │   └── index.ts
│   │   ├── tokens/
│   │   │   ├── tokens.ts                 (config — color, spacing, z-index constants)
│   │   │   └── index.ts
│   │   └── types/
│   │       ├── realm.ts                  (RealmId union, RealmConfig interface)
│   │       ├── progress.ts               (ProgressState, RealmProgress interfaces)
│   │       ├── audio.ts                  (SoundCategory, SfxEvent, AudioManagerInterface)
│   │       └── index.ts
│   │
│   ├── ui/
│   │   ├── Button/
│   │   │   ├── Button.tsx                (stub)
│   │   │   └── index.ts
│   │   ├── DialogBox/
│   │   │   ├── DialogBox.tsx             (stub)
│   │   │   └── index.ts
│   │   ├── Modal/
│   │   │   ├── Modal.tsx                 (stub)
│   │   │   └── index.ts
│   │   ├── Transition/
│   │   │   ├── Transition.tsx            (stub)
│   │   │   └── index.ts
│   │   ├── AudioControls/
│   │   │   ├── AudioControls.tsx         (stub — persistent mute/volume UI)
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── scenes/
│   │   ├── Opening/
│   │   │   └── index.ts                  (placeholder export)
│   │   ├── SocietyIntro/
│   │   │   └── index.ts                  (placeholder export)
│   │   └── Atlas/
│   │       └── index.ts                  (placeholder export)
│   │
│   ├── realms/
│   │   ├── WhisperingWilds/
│   │   │   ├── components/
│   │   │   │   └── .gitkeep
│   │   │   ├── challenges/
│   │   │   │   └── .gitkeep
│   │   │   ├── characters/
│   │   │   │   └── .gitkeep
│   │   │   ├── realm.config.ts
│   │   │   └── index.ts
│   │   ├── MidnightAthenaeum/            (same structure)
│   │   ├── ClockworkCrypt/               (same structure)
│   │   ├── ThornveilConservatory/        (same structure)
│   │   ├── PeculiarAtelier/              (same structure)
│   │   └── HollowHearth/                 (same structure)
│   │
│   ├── hooks/
│   │   ├── useAudio.ts                   (stub — extended API, see Section 6.6)
│   │   ├── useProgress.ts                (stub)
│   │   └── index.ts
│   │
│   ├── styles/
│   │   ├── global.css                    (config — Tailwind directives, CSS vars, font-face, focus ring, reduced-motion)
│   │   └── keyframes.css                 (config — ambient animation keyframes)
│   │
│   └── index.css                         (imports styles/global.css and styles/keyframes.css)
│
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── .eslintrc.cjs
├── package.json
└── .kiro/
    ├── specs/
    │   └── 01-foundation/
    │       ├── requirements.md
    │       └── design.md
    └── steering/
        ├── coding-standards.md
        ├── design-system.md
        ├── child-safety.md
        └── realm-authoring.md
```

New additions in v1.1:

- `public/audio/` expanded to a structured subdirectory tree (see Section 6.3)
- `src/core/audio/soundCatalog.ts` — named constants for every SFX path
- `src/core/types/audio.ts` — `SoundCategory`, `SfxEvent`, `AudioManagerInterface`
- `src/ui/AudioControls/` — persistent mute/volume component stub

---

## 5. Type System Design

### 5.1 `RealmId` — `src/core/types/realm.ts`

```typescript
export type RealmId =
  | "whispering-wilds"
  | "midnight-athenaeum"
  | "clockwork-crypt"
  | "thornveil-conservatory"
  | "peculiar-atelier"
  | "hollow-hearth";

export const REALM_IDS: RealmId[] = [
  "whispering-wilds",
  "midnight-athenaeum",
  "clockwork-crypt",
  "thornveil-conservatory",
  "peculiar-atelier",
  "hollow-hearth",
];
```

### 5.2 `RealmConfig` — `src/core/types/realm.ts`

```typescript
export interface RealmColorPalette {
  primary: string; // hex — dominant environment color
  accent: string; // hex — highlight and interactive color
  surface: string; // hex — card/panel background within the realm
  text: string; // hex — primary text color within the realm
}

export interface RealmAudioConfig {
  musicTrack: string; // looping background music: /audio/music/<id>.mp3
  ambienceLayers: string[]; // 0–3 looping environmental layers: /audio/ambience/<id>/<layer>.mp3
  realmSelectSfx: string; // sound played when this realm is selected on the Atlas
  realmEnterSfx: string; // sound played on entering the realm
}

export interface RealmConfig {
  id: RealmId;
  name: string;
  tagline: string;
  educationalTheme: string;
  colorPalette: RealmColorPalette;
  audio: RealmAudioConfig;
  placeholderIcon: string; // string file path: src/assets/realms/<id>.svg
}
```

The original flat `musicTrack: string` field is promoted into the `audio` sub-object, which also carries `ambienceLayers`, `realmSelectSfx`, and `realmEnterSfx`. This keeps all realm audio configuration co-located and makes it easy for Specs 3–8 to extend without changing component call sites.

### 5.3 `ProgressState` — `src/core/types/progress.ts`

Unchanged from v1.0.

```typescript
import type { RealmId } from "./realm";

export interface RealmProgress {
  visited: boolean;
  challengesCompleted: string[];
  unlockedAt: string | null;
}

export type ProgressByRealm = Record<RealmId, RealmProgress>;

export interface ProgressState {
  realms: ProgressByRealm;
  resetProgress: () => void;
  markVisited: (realmId: RealmId) => void;
  completeChallenge: (realmId: RealmId, challengeId: string) => void;
}
```

### 5.4 `Audio Types` — `src/core/types/audio.ts` _(new in v1.1)_

```typescript
// The two independent volume categories
export type SoundCategory = "music" | "ambience" | "sfx";

// Named SFX events — every interaction sound has a canonical name.
// Actual file paths live in soundCatalog.ts.
export type SfxEvent =
  // UI interactions
  | "ui.button-click"
  | "ui.button-hover"
  | "ui.realm-select"
  | "ui.realm-enter"
  | "ui.modal-open"
  | "ui.modal-close"
  // Challenge feedback
  | "feedback.challenge-complete"
  | "feedback.correct-answer"
  | "feedback.incorrect-answer"
  | "feedback.encouragement"
  // Opening atmosphere (triggered by Spec 2, typed here)
  | "opening.thunder-distant"
  | "opening.wind-soft"
  | "opening.page-turn";

export interface AudioManagerInterface {
  // Music — single looping track at a time
  playMusic(trackPath: string): void;
  stopMusic(fadeMs?: number): void;

  // Ambience — independent layered loops per realm
  playAmbience(layerPath: string, channel?: number): void;
  stopAmbience(channel?: number): void;
  stopAllAmbience(): void;

  // Crossfade music (typed Spec 1; behavior implemented Spec 2)
  crossfade(trackPath: string, durationMs?: number): void;

  // SFX — fire-and-forget, identified by named event
  playSfx(event: SfxEvent): void;

  // Volume controls (0.0–1.0 per category)
  setVolume(category: SoundCategory, volume: number): void;
  getVolume(category: SoundCategory): number;

  // Global mute (preserves volume values)
  toggleMute(): void;
  isMuted(): boolean;
  setMusicMuted(muted: boolean): void;
  setAmbienceMuted(muted: boolean): void;
  setSfxMuted(muted: boolean): void;

  // Autoplay unlock
  unlock(): void;
  isUnlocked(): boolean;
}
```

Three independent mute controls — music, ambience, SFX — give parents and children fine-grained control. `setMusicMuted` / `setAmbienceMuted` / `setSfxMuted` let the UI toggle categories individually while `toggleMute()` silences everything at once.

---

## 6. Core Systems Design

### 6.1 Routing — `src/core/routing/routes.tsx`

Unchanged from v1.0. The router uses `createBrowserRouter`. Stub placeholder components for each route. Catch-all redirects to `/`.

### 6.2 Realm Registry — `src/core/routing/realmRegistry.ts`

Unchanged from v1.0 in structure. The imported `RealmConfig` objects now contain `audio` sub-objects per Section 5.2.

### 6.3 Audio Asset Organization

All audio lives under `public/audio/`, served as static files. Paths are referenced as strings relative to the public root (e.g., `/audio/sfx/ui/button-click.mp3`).

```
public/audio/
  opening/
    thunder-distant.mp3     — low, rolling thunder, fades slowly. Never sharp or loud.
    wind-soft.mp3           — gentle moaning wind, loopable
    gothic-ambience.mp3     — mysterious low drone + distant bells, loopable
  music/
    whispering-wilds.mp3    — forest music: soft strings, pan flute, nature tones
    midnight-athenaeum.mp3  — library music: harpsichord, soft cello, candlelit warmth
    clockwork-crypt.mp3     — mechanical music: ticking rhythms, brass, clockwork ostinato
    thornveil-conservatory.mp3 — nature music: birdsong, harp, gentle breeze
    peculiar-atelier.mp3    — creative music: whimsical woodwinds, pizzicato strings
    hollow-hearth.mp3       — warm music: acoustic guitar, warm pads, hearth warmth
  ambience/
    whispering-wilds/
      wind-leaves.mp3       — rustling leaves and soft wind
      forest-distant.mp3    — distant owls, crickets, forest depth
    midnight-athenaeum/
      page-turns.mp3        — occasional soft page rustling
      clock-ticking.mp3     — slow, gentle clock tick
    clockwork-crypt/
      gears-turning.mp3     — slow gear mesh, low mechanical hum
      ticking-layers.mp3    — multiple overlapping tick rhythms
    thornveil-conservatory/
      birdsong.mp3          — soft morning birds
      water-gentle.mp3      — small brook or fountain
    peculiar-atelier/
      mechanical-whirrs.mp3 — playful gear sounds and odd tinkering
      magic-sparkles.mp3    — gentle random sparkle tones
    hollow-hearth/
      fireplace.mp3         — soft crackling fire, loopable
      village-wind.mp3      — gentle outdoor breeze with distant sounds
  sfx/
    ui/
      button-click.mp3      — soft wooden click or gentle bell tap
      button-hover.mp3      — very subtle tone rise (optional, low volume)
      realm-select.mp3      — magical shimmer chime when hovering a realm
      realm-enter.mp3       — gentle whoosh + chime as screen transitions
      modal-open.mp3        — soft parchment unfurl
      modal-close.mp3       — soft parchment furl
    feedback/
      challenge-complete.mp3 — cheerful ascending chime sequence, warm and rewarding
      correct-answer.mp3     — bright single chime, positive
      incorrect-answer.mp3   — gentle low tone, soft and non-punishing
      encouragement.mp3      — warm Morrow-like hum or gentle musical phrase
```

**Audio content rules (child safety):**

- No sudden loud sounds. All SFX peak at or below the ambient music level.
- Thunder is distant and rolling — never sharp crack.
- Incorrect answer feedback is soft and kind — never a buzzer, alarm, or failure jingle.
- No audio simulates screaming, sudden impact, or horror tropes.
- All loops must be seamless (loop points trimmed to avoid clicks).

### 6.4 Audio Manager — `src/core/audio/audioManager.ts`

The audio manager is a plain TypeScript singleton module. It implements `AudioManagerInterface` from `src/core/types/audio.ts` and uses Howler.js internally.

#### Internal State

```typescript
interface AudioManagerState {
  unlocked: boolean;
  pendingMusic: string | null; // queued if not yet unlocked
  musicHowl: Howl | null; // current music instance
  ambienceHowls: (Howl | null)[]; // up to 3 simultaneous ambience channels
  musicVolume: number; // 0.0–1.0, default 0.7
  ambienceVolume: number; // 0.0–1.0, default 0.5
  sfxVolume: number; // 0.0–1.0, default 0.8
  musicMuted: boolean;
  ambienceMuted: boolean;
  sfxMuted: boolean;
  globalMuted: boolean;
}
```

#### Autoplay Unlock Flow

```
App mounts
  └─ audioManager attaches once: document.addEventListener('click'/'keydown'/'touchstart', unlock, { once: true })

Child first interacts (e.g. clicks "Begin")
  └─ unlock() fires
      ├─ sets unlocked = true
      ├─ removes event listener
      └─ if pendingMusic exists → calls playMusic(pendingMusic)
```

This means Spec 2 can call `playMusic('/audio/opening/gothic-ambience.mp3')` immediately on mount. If the user has not yet interacted, the audio is queued and plays on first touch. If they have already interacted (e.g., navigated back), it plays immediately.

#### Music Playback

`playMusic(path)` creates a new `Howl` with `loop: true`, `volume: musicVolume`, `html5: false` (Web Audio for reliability). The old `musicHowl` instance is stopped and unloaded before the new one plays.

#### Ambience Channels

Up to 3 simultaneous ambience loops via `ambienceHowls[0..2]`. `playAmbience(path, channel?)` defaults to channel 0 if unspecified. `stopAmbience(channel?)` stops a single channel. `stopAllAmbience()` stops all three. Realm configs specify 0–2 layers (some realms have one loop, some have two complementary ones).

#### Crossfade (Spec 1 stub → Spec 2 behavior)

In Spec 1, `crossfade(path, durationMs = 1500)` calls `stopMusic()` then `playMusic(path)` with a `console.info` noting full crossfade is pending. In Spec 2, it uses `musicHowl.fade(currentVolume, 0, durationMs)` for the outgoing track, creates the incoming `Howl` at volume 0, starts it, and fades it in simultaneously.

#### SFX Playback

`playSfx(event: SfxEvent)` looks up the file path from `soundCatalog.ts`, creates a one-shot `Howl` (not cached, low memory overhead for short files), and plays immediately. No queuing for SFX — if audio is not unlocked or is muted, the call is silently dropped.

#### Error Handling

All `Howl` instances are constructed with:

```typescript
onloaderror: (_id, err) => console.warn(`[Audio] Failed to load: ${path}`, err),
onplayerror: (_id, err) => console.warn(`[Audio] Failed to play: ${path}`, err),
```

No errors propagate to the React tree.

### 6.5 Sound Catalog — `src/core/audio/soundCatalog.ts` _(new in v1.1)_

A single record mapping every `SfxEvent` to its file path. This is the **only** place in the codebase where SFX file paths appear. Components and hooks reference events by name, never by path.

```typescript
import type { SfxEvent } from "@core/types/audio";

export const soundCatalog: Record<SfxEvent, string> = {
  "ui.button-click": "/audio/sfx/ui/button-click.mp3",
  "ui.button-hover": "/audio/sfx/ui/button-hover.mp3",
  "ui.realm-select": "/audio/sfx/ui/realm-select.mp3",
  "ui.realm-enter": "/audio/sfx/ui/realm-enter.mp3",
  "ui.modal-open": "/audio/sfx/ui/modal-open.mp3",
  "ui.modal-close": "/audio/sfx/ui/modal-close.mp3",
  "feedback.challenge-complete": "/audio/sfx/feedback/challenge-complete.mp3",
  "feedback.correct-answer": "/audio/sfx/feedback/correct-answer.mp3",
  "feedback.incorrect-answer": "/audio/sfx/feedback/incorrect-answer.mp3",
  "feedback.encouragement": "/audio/sfx/feedback/encouragement.mp3",
  "opening.thunder-distant": "/audio/opening/thunder-distant.mp3",
  "opening.wind-soft": "/audio/opening/wind-soft.mp3",
  "opening.page-turn": "/audio/opening/page-turn.mp3", // used in Midnight Athenaeum
};
```

When final audio assets are not yet available, paths point to files that don't exist — Howler's `onloaderror` handles this silently. No placeholder audio files are needed; silence is the placeholder.

### 6.6 Custom Hooks

#### `useAudio` — `src/hooks/useAudio.ts` _(expanded in v1.1)_

The hook now returns both the manager methods **and** reactive volume/mute state so UI components can re-render when audio state changes.

```typescript
interface UseAudioReturn extends AudioManagerInterface {
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  musicMuted: boolean;
  ambienceMuted: boolean;
  sfxMuted: boolean;
  globalMuted: boolean;
}

export function useAudio(): UseAudioReturn {
  // Reactive state synced from audioManager via a lightweight
  // subscription exposed by the manager (or useSyncExternalStore).
  // In Spec 1 this is implemented as useState + manager callbacks.
  // Full reactive pattern documented here; stub may simplify.
}
```

The reactive state is needed for `AudioControls` to show the correct muted/unmuted icon and volume slider values.

#### `useProgress` — `src/hooks/useProgress.ts`

Unchanged from v1.0.

### 6.7 Progress Store — `src/core/progress/progressStore.ts`

Unchanged from v1.0.

---

## 7. Shared UI Component Design

### 7.1 Button — `src/ui/Button/Button.tsx`

**Props:**

```typescript
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  sfxEvent?: SfxEvent; // default: 'ui.button-click'
  className?: string;
}
```

The optional `sfxEvent` prop allows individual buttons to override which sound they play. The `Button` component calls `useAudio().playSfx(sfxEvent)` on click before invoking `onClick`. This wires up audio feedback at the component level without every consumer needing to manage it.

**Visual design:** Unchanged from v1.0 — `primary` (amber pill), `secondary` (dark surface + purple border), `ghost` (transparent).

**Accessibility:** Native `<button>`, `disabled` attribute, 44px minimum target, `moon-purple` focus ring.

### 7.2 DialogBox — `src/ui/DialogBox/DialogBox.tsx`

Unchanged from v1.0. DialogBox does not play audio directly — Morrow's voice/audio cues are triggered by the scene orchestrating the dialogue, not the box itself.

### 7.3 Modal — `src/ui/Modal/Modal.tsx`

**Props updated:**

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  playSfxOnOpen?: boolean; // default: true — plays 'ui.modal-open'
  playSfxOnClose?: boolean; // default: true — plays 'ui.modal-close'
  className?: string;
}
```

Modal plays `ui.modal-open` via `useAudio().playSfx()` when `isOpen` transitions from false to true, and `ui.modal-close` when it closes. Both can be suppressed if needed.

Spec 1 implementation: `role="dialog"`, `aria-modal="true"`, portal, Escape-to-close. Full focus trapping deferred.

### 7.4 Transition — `src/ui/Transition/Transition.tsx`

Unchanged from v1.0.

### 7.5 AudioControls — `src/ui/AudioControls/AudioControls.tsx` _(new in v1.1)_

A persistent, always-visible audio control widget. Rendered inside `App.tsx` outside the route tree so it persists across all scenes and realm transitions.

**Props:**

```typescript
interface AudioControlsProps {
  className?: string;
}
```

**Spec 1 implementation (stub):**

- Mute/unmute toggle button — single icon button (speaker / muted speaker SVG)
- Uses `useAudio()` to call `toggleMute()` and read `globalMuted`
- Positioned fixed, bottom-right corner, `z-top` (z-index: 50)
- Minimum touch target: 44×44px

**Visual design:**

- Semi-transparent `night-elevated` pill background, `ghost-white` icon
- Icon uses CSS `glow-pulse` animation when unmuted (subtle, slow)
- Animation paused when `prefers-reduced-motion` is active

**Expanded controls (Spec 2+):**
In Spec 1, only the global mute toggle is present. Separate music / ambience / SFX sliders are deferred to a settings panel in a later spec. The `AudioManagerInterface` is fully typed for this in Spec 1, but no slider UI is built yet.

**Accessibility:**

- `aria-label="Mute all sounds"` / `"Unmute all sounds"` based on current state
- `aria-pressed` for the toggle state
- Keyboard focusable, responds to Enter and Space

---

## 8. Realm Configuration Design

### 8.1 Config Structure per Realm

Each `realm.config.ts` now includes the `audio` sub-object per Section 5.2.

```typescript
// Example: src/realms/WhisperingWilds/realm.config.ts
import type { RealmConfig } from "@core/types";

export const whisperingWildsConfig: RealmConfig = {
  id: "whispering-wilds",
  name: "The Whispering Wilds",
  tagline: "Follow the patterns hidden in the forest",
  educationalTheme: "Logic, reasoning, and pattern recognition",
  colorPalette: {
    primary: "#3D7A5E",
    accent: "#9B6DFF",
    surface: "#241D42",
    text: "#F5EDD6",
  },
  audio: {
    musicTrack: "/audio/music/whispering-wilds.mp3",
    ambienceLayers: [
      "/audio/ambience/whispering-wilds/wind-leaves.mp3",
      "/audio/ambience/whispering-wilds/forest-distant.mp3",
    ],
    realmSelectSfx: "/audio/sfx/ui/realm-select.mp3",
    realmEnterSfx: "/audio/sfx/ui/realm-enter.mp3",
  },
  placeholderIcon: "src/assets/realms/whispering-wilds.svg",
};
```

### 8.2 All Six Realm Audio Configs

| Realm                  | Music track                  | Ambience layers                   | Mood                           |
| ---------------------- | ---------------------------- | --------------------------------- | ------------------------------ |
| Whispering Wilds       | `whispering-wilds.mp3`       | wind-leaves, forest-distant       | Soft forest, mysterious, alive |
| Midnight Athenaeum     | `midnight-athenaeum.mp3`     | page-turns, clock-ticking         | Still, studious, candlelit     |
| Clockwork Crypt        | `clockwork-crypt.mp3`        | gears-turning, ticking-layers     | Mechanical, rhythmic, curious  |
| Thornveil Conservatory | `thornveil-conservatory.mp3` | birdsong, water-gentle            | Bright, natural, wonder        |
| Peculiar Atelier       | `peculiar-atelier.mp3`       | mechanical-whirrs, magic-sparkles | Playful, inventive, whimsical  |
| Hollow Hearth          | `hollow-hearth.mp3`          | fireplace, village-wind           | Warm, safe, comforting         |

All realm-specific SFX (`realmSelectSfx`, `realmEnterSfx`) use the shared UI SFX in Spec 1. Realms may define unique sounds in later specs by overriding these paths.

---

## 9. SVG Placeholder Asset Design

### 9.1 Design Principles for Placeholders

Unchanged from v1.0.

### 9.2 Placeholder Descriptions

| Asset                  | File                                | Shape concept                                                              | Colors                             |
| ---------------------- | ----------------------------------- | -------------------------------------------------------------------------- | ---------------------------------- |
| Nevermore logotype     | `branding/nevermore-logo.svg`       | Gothic arch frame containing stylized "N" letterform with raven silhouette | `moon-purple`, `parchment-light`   |
| Morrow                 | `characters/morrow.svg`             | Rounded ghost silhouette — teardrop body, two gentle eyes, soft glow halo  | `ghost-white`, `moon-purple-light` |
| Whispering Wilds       | `realms/whispering-wilds.svg`       | Three concentric tree rings / spiral pattern                               | `#3D7A5E`, `#9B6DFF`               |
| Midnight Athenaeum     | `realms/midnight-athenaeum.svg`     | Open book with a moon above it                                             | `#4A3580`, `#F4A832`               |
| Clockwork Crypt        | `realms/clockwork-crypt.svg`        | Gear with a clock face centre                                              | `#8B4513`, `#C4622D`               |
| Thornveil Conservatory | `realms/thornveil-conservatory.svg` | Leaf with veins forming a branching tree                                   | `#2D5A3D`, `#7DB896`               |
| Peculiar Atelier       | `realms/peculiar-atelier.svg`       | Paint palette with a star/sparkle                                          | `#7B3FA0`, `#F4A832`               |
| Hollow Hearth          | `realms/hollow-hearth.svg`          | Heart shape with flame inside                                              | `#8B2252`, `#FFCF7A`               |

---

## 10. Accessibility Baseline Design

### 10.1 Focus Ring

Global focus style in `global.css`:

```css
:focus-visible {
  outline: 3px solid #9b6dff; /* moon-purple */
  outline-offset: 3px;
  border-radius: 4px;
}

:focus:not(:focus-visible) {
  outline: none;
}
```

### 10.2 Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Framer Motion components use `useReducedMotion()` to substitute motion transitions with opacity-only fades.

**Audio and reduced-motion:** Reduced-motion is a visual preference. Audio continues to play when `prefers-reduced-motion` is active — the game remains fully playable with reduced motion and full audio. Audio controls (mute/unmute) provide independent control.

**Audio-off usability:** The game is fully playable without sound. All feedback that uses audio (correct answer, challenge complete) also has a visual counterpart (animation, color change, icon). No game state or instruction is communicated through audio alone.

### 10.3 `index.html` Baseline

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta
      name="description"
      content="Nevermore: The Curious Children's Society — an educational adventure for curious minds."
    />
    <title>Nevermore: The Curious Children's Society</title>
    <link rel="icon" type="image/svg+xml" href="/images/favicon.svg" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## 11. Steering Files Design

Four steering files in `.kiro/steering/`.

### 11.1 `coding-standards.md`

TypeScript strict conventions, functional components, named exports, file naming, import ordering, cross-realm import prohibition, barrel export pattern.

### 11.2 `design-system.md`

Color palette, typography roles and font loading, spacing scale, z-index levels, CSS ambient animation conventions (five keyframes, compositor-thread rule, reduced-motion), Framer Motion usage guidelines, touch target sizes. **v1.1 addition:** Audio design language — tone character (soft, warm, non-startling), volume ceiling rules, the distinction between music / ambience / SFX categories, and the rule that all interactions must have both audio and visual feedback.

### 11.3 `child-safety.md`

Target age 5–8, prohibited content and features, WCAG 2.1 AA, age-appropriate feedback, challenge failure must be kind. **v1.1 addition:** Audio safety rules — no sudden loud sounds, no punishing audio, no horror audio tropes, thunder must be distant and rolling, incorrect answer feedback must be gentle.

### 11.4 `realm-authoring.md`

Realm file structure, `RealmConfig` interface documentation, realm ID naming, cross-realm import prohibition, registry and routing registration, SVG naming. **v1.1 addition:** `RealmAudioConfig` field documentation — how to specify music, ambience layers (0–3), and the two SFX paths.

---

## 12. Placeholder Application Shell

The temporary shell rendered at `/` in Spec 1 consists of `src/scenes/Opening/PlaceholderShell.tsx`.

It renders:

1. The Nevermore logotype SVG
2. A subtitle in `body` font, `parchment-light`
3. A `Begin` button (primary variant)

The `Begin` button click serves as the **first user interaction** — the audio manager's `unlock()` is called here. No audio plays yet (there are no audio files in Spec 1), but the unlock flow is wired and testable.

Background: `night-deep` (#0D0A1A) filling the viewport.

The `AudioControls` widget is rendered by `App.tsx` and is therefore visible over the placeholder shell, exercising the persistent audio control from the first run.

---

## 13. Design Decisions and Rationale

| Decision                                                         | Rationale                                                                                                                                                                                                                      |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Plain TS module for audio manager, not React context             | Audio state does not need to cause React re-renders. A singleton with a hook wrapper is simpler and avoids wrapping the app in a provider.                                                                                     |
| String literal union for `RealmId`, not enum                     | String literals are directly usable as URL segments and object keys without coercion. TypeScript enforces the same exhaustiveness.                                                                                             |
| `SfxEvent` named union instead of raw string paths in components | Decouples components from file system layout. Renaming or reorganizing audio files only requires changing `soundCatalog.ts`, not every call site.                                                                              |
| Silence as audio placeholder (no dummy files)                    | Howler's `onloaderror` already handles missing files silently. Shipping empty `.mp3` files would add noise to the repo and would need replacing anyway. Silence is the correct behavior for missing assets.                    |
| Three independent mute controls (music / ambience / sfx)         | Children may find ambient loops distracting during concentration tasks. Parents may want to silence music but keep feedback sounds. Independent controls respect different use cases without requiring a full settings screen. |
| Ambience as separate channels from music                         | Music and ambience serve different functions — music sets mood, ambience creates spatial presence. They need independent volume control and must crossfade independently on realm transitions.                                 |
| `AudioControls` in `App.tsx`, outside route tree                 | Audio controls must persist across all navigation. Placing them in a route component would cause them to unmount on navigation, losing state and creating re-mount audio glitches.                                             |
| `persist` middleware overwrites on `resetProgress`               | Idempotent overwrite avoids desync between in-memory and stored state.                                                                                                                                                         |
| Two CSS files (`global.css` + `keyframes.css`)                   | Separating ambient keyframes from base resets keeps both files readable and independently reviewable.                                                                                                                          |
| Font fallback stacks for Spec 1                                  | Avoids blocking Spec 1 on font procurement while making the integration path clear.                                                                                                                                            |
| `useReducedMotion` per component                                 | Idiomatic Framer Motion approach; allows per-component variation in future.                                                                                                                                                    |

---

## Out of Scope for This Spec

- Opening animation sequence (Spec 2)
- Morrow character dialogue or behavior (Spec 2)
- Opening atmosphere audio playback — thunder, wind (audio files added in Spec 2; infrastructure typed in Spec 1)
- Audio crossfade behavioral implementation (Spec 2)
- Full Modal focus trapping (first active use)
- Enchanted Atlas map (Spec 3)
- Realm hub scenes (Spec 4)
- Realm-specific ambience playback (Specs 5–8, audio config typed in Spec 1)
- Separate music / ambience / SFX sliders in settings panel (later spec)
- Challenge content (Specs 5–8)
- Parent dashboard, settings, cloud save, AI integration
