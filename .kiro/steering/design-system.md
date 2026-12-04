# Nevermore — Design System

This document defines the visual language, component design conventions, and animation principles for Nevermore. All UI work must follow these guidelines.

---

## Visual Identity

Nevermore is a **whimsical gothic fairytale**: a Victorian-era world of friendly magic, illustrated storybook warmth, and mysterious wonder. The atmosphere must feel **warm inside its darkness** — like a cosy room seen through a foggy window at night. Never frightening.

---

## Color Palette

All token names map directly to Tailwind utility classes (e.g., `bg-night-deep`, `text-parchment-light`). They are also available as CSS custom properties (`--color-night-deep`).

### Background

| Token            | Hex       | Usage                            |
| ---------------- | --------- | -------------------------------- |
| `night-deep`     | `#0D0A1A` | Deepest background, outer sky    |
| `night-mid`      | `#1A1430` | Forest shadow, walls             |
| `night-surface`  | `#241D42` | Card backgrounds                 |
| `night-elevated` | `#2E2654` | Panel headers, elevated surfaces |

### Surface

| Token             | Hex       | Usage                     |
| ----------------- | --------- | ------------------------- |
| `parchment-dark`  | `#C8A96E` | Old paper borders         |
| `parchment-mid`   | `#E8D5A3` | Card backgrounds in light |
| `parchment-light` | `#F5EDD6` | Main text surfaces        |
| `parchment-pale`  | `#FBF7EE` | Modal backgrounds         |

### Accent

| Token                 | Hex       | Usage                               |
| --------------------- | --------- | ----------------------------------- |
| `moon-purple`         | `#9B6DFF` | Primary accent, Morrow, focus rings |
| `moon-purple-light`   | `#C4A8FF` | Hover states, magical glow          |
| `lantern-amber`       | `#F4A832` | Primary button, warmth, highlights  |
| `lantern-amber-light` | `#FFCF7A` | Button hover, candlelight           |
| `mist-blue`           | `#6BA3D6` | Atlas water, moonlight              |
| `ghost-white`         | `#EEF0F8` | Morrow's body, spectral presence    |
| `ink-black`           | `#1C1424` | High-contrast text on parchment     |

**Realm accents (Spec 03).** A realm's `colorPalette` (from its `realm.config.ts`) may colour decoration such as coast glow, panel borders and marker rings. It must never be the only way to show meaning (WCAG 1.4.1), and it must not carry text.

---

## Typography

Three font roles. Use the correct role for the correct context — mixing roles within a component is a design error.

| Role      | Tailwind class | Intended font     | Fallback          | Min size | Usage                                       |
| --------- | -------------- | ----------------- | ----------------- | -------- | ------------------------------------------- |
| `display` | `font-display` | Cinzel Decorative | Palatino Linotype | 24px     | Scene titles, realm names, logotype         |
| `body`    | `font-body`    | Lora              | Georgia           | 16px     | Morrow dialogue, instructions, descriptions |
| `ui`      | `font-ui`      | Nunito            | Segoe UI          | 14px     | Button labels, navigation, counters         |

Font files go in `public/fonts/` and are loaded via `@font-face` in `src/styles/global.css`. System fallback stacks are active until final fonts are added.

---

## Spacing Scale

All spacing values map to Tailwind utilities (`p-space-4`, `gap-space-5`, etc.) and CSS variables.

| Token               | Value | Usage                                       |
| ------------------- | ----- | ------------------------------------------- |
| `space-1`           | 4px   | Micro gap                                   |
| `space-2`           | 8px   | Tight internal gap                          |
| `space-3`           | 12px  | Component internal padding                  |
| `space-4`           | 16px  | Standard padding                            |
| `space-5`           | 24px  | Section gap                                 |
| `space-6`           | 32px  | Component group gap                         |
| `space-7`           | 48px  | Section gap                                 |
| `space-8`           | 64px  | Page section gap                            |
| `touch-min`         | 44px  | **Minimum interactive target** (WCAG 2.5.5) |
| `touch-comfortable` | 56px  | Preferred for primary actions               |

Every interactive element must meet `touch-min` in both width and height. No exceptions.

---

## Z-Index Scale

Use only named levels. Never use arbitrary z-index numbers.

| Level       | Value | Usage                         |
| ----------- | ----- | ----------------------------- |
| `z-base`    | 0     | Default flow                  |
| `z-raised`  | 10    | Cards, hover states           |
| `z-overlay` | 20    | Tooltips, dropdowns           |
| `z-modal`   | 30    | Modal dialogs                 |
| `z-toast`   | 40    | Temporary notifications       |
| `z-top`     | 50    | Morrow overlay, AudioControls |

_Spec 03 usage, no new levels:_ the Atlas map art sits at `z-base`. Kingdom markers and map tools sit at `z-raised`. The dock and info panel sit at `z-overlay`. The "enter a kingdom" fade sits at `z-modal`. `AudioControls` stays at `z-top`.

---

## CSS Ambient Animation Conventions

Ambient environmental effects (candle flicker, floating particles, glowing pulses, drifting mist) use **CSS keyframe animations**, not Framer Motion.

**Rules:**

1. Use only `transform` and `opacity` — compositor thread only, never trigger layout
2. Duration range: 2s–8s for slow, dreamlike quality
3. Timing: `ease-in-out` or custom cubic-bezier — never `linear` for organic motion
4. Infinite loops: use `animation-direction: alternate` for breathing effects
5. All ambient animations **must** be wrapped in `@media (prefers-reduced-motion: reduce)` to disable

**Approved exceptions (Spec 02, design §12):**

- **Fog and cloud drift** may loop over **35–70 s**. _Adjusts rule 2 (2s–8s):_ fast-moving fog reads as wind-driven and restless; slow drift stays calm.
- **Falling rain** uses **linear** timing. _Adjusts rule 3 (never `linear`):_ rain falls at a constant speed, so easing would look wrong.

**Approved exceptions (Spec 03, design §8):**

- **Large, slow environmental objects** (ships, kingdom mist, the CSS sea shimmer) may loop over **35–120 s**, like fog. _Adjusts rule 2 (2s–8s):_ big things crossing a scene read as calm only when they move slowly.
- **Slow gear turns** may loop over **60–90 s**. _Adjusts rule 2 (2s–8s):_ the same reasoning.
- Small motions (bobbing, swaying, steam, floating) stay within 2s–8s. Everything still uses only `transform` and `opacity`.

_Approved in Spec 04 (A1):_ `linear` timing is allowed only for constant-rate mechanical rotation (continuously turning gears, wheels, propellers), never as a general default, with hub turns looping over 60–90 s and running machines turning once every 8 s or slower.

**Available keyframe classes** (defined in `src/styles/keyframes.css`):

- `.animate-float` — gentle vertical bob (4s)
- `.animate-flicker` — candlelight opacity variation (3s)
- `.animate-glow-pulse` — brightness pulse for glowing elements (4s)
- `.animate-drift` — slow horizontal translation for mist (7s)
- `.animate-shimmer` — brightness sweep across surfaces (4s)

_Added in Spec 03:_ `ship-sail`, `ship-bob`, `sea-shimmer-a`, `sea-shimmer-b`, `steam-rise`, `gear-turn` and `sway` (defined in `src/styles/keyframes.css`).

---

## Framer Motion Guidelines

Framer Motion is for **page-level transitions and UI enter/exit animations only**. Do not use it for ambient loops (use CSS keyframes instead).

- Wrap every route-level component in `<Transition>` from `@ui/Transition`
- Use `useReducedMotion()` in every animated component; substitute opacity-only fades when true
- Default transition duration: 0.4s, easeOut entry / easeIn exit
- Entry: `opacity 0→1`, `y 12px→0` | Exit: `opacity 1→0`, `y 0→-8px`

**Approved exception (Spec 02, design §12):** Framer Motion may also drive **one-off story beats inside a scene** (camera drift, reveals, character reactions). _Adjusts "page-level transitions and UI enter/exit animations only":_ looping ambience still stays in CSS keyframes.

**Approved exception (Spec 03, design §8):** Framer Motion's imperative `animate()` may tween camera values (zoom and pan) that are written to CSS variables, for one-off moves such as a settle on arrival, focusing on a kingdom, or travelling into one. _Adjusts nothing:_ it is still a one-off story beat. Looping ambience stays in CSS or in the approved WebGL layer below.

---

## Scene Artboards

_Added in Spec 02 (design §12). Adds a new rule; adjusts no existing rule._

- Every full-scene layer is an SVG on a shared **1600×900** artboard with `preserveAspectRatio="xMidYMid slice"`, shown full-bleed with `object-fit: cover`, so all layers line up at any screen shape.
- Key art (castle, doors, path) stays in the **central safe area: x 500–1100, y 150–750**. Portrait screens then crop only sky and edges.
- Final artwork replacing a placeholder layer must keep the same artboard size, crop and safe area.
- **Atlas world artboard (Spec 03).** _Adds a new rule; adjusts no existing rule._ The Enchanted Atlas uses a **2200×2200 world artboard** instead of 1600×900. The whole world is scaled to fit the map area (`contain`), and a full-viewport sea fills the rest, so no screen shape crops a kingdom. Key art stays inside the central circle of radius 1000 units, which leaves at least 100 units of sea around the outermost land. Every kingdom and the castle is placed by data in `src/scenes/Atlas/atlasLayout.ts`. The 1600×900 artboard and safe area above still apply to the Opening and Society scenes.
- **Raster art budget (Spec 03).** Raster scene art is authored at 1.5 px per world unit and placed in per-item boxes (for example a 640×640-unit tile per kingdom), never in a full-world transparent canvas. A scene's decoded images total at most 40 MB, and its transfer is at most 3.5 MB.

---

## WebGL Ambience

_Added in Spec 03 (design §1.3). Adds a new rule; adjusts no existing rule._

A single dependency-free WebGL canvas may draw a large ambient surface (currently the Atlas sea). Rules:

1. It is decoration only. It never carries information, never receives input, and nothing depends on it.
2. A complete CSS version of the same surface must exist. It takes over, with no visible gap or error, when WebGL is unavailable, software-rendered, lost or too slow, and when the device is judged low-powered.
3. Under `prefers-reduced-motion: reduce` it draws one still frame.
4. It renders at reduced resolution (at most 1 million pixels) and at a capped frame rate, pauses when the page is hidden, and releases its context when the scene unmounts.
5. It uses only palette tokens, and stays within the limits in `child-safety.md`: no flashes, and no change faster than about 0.3 Hz.
6. Only one WebGL context may exist at a time.

One further temporary WebGL canvas, drawn with Three.js in a dedicated lazy chunk, is allowed for the Clockwork Crypt's first-entry cinematic only. It follows rules 1 to 6 above (CSS fallback, reduced-motion fallback with no canvas at all, capped resolution and frame rate, released on end, one context at a time), is skippable at once, and uses the realm's palette colours.

---

## Audio Design Language

The sonic world of Nevermore must feel **soft, warm, and mysterious** — never startling, jarring, or frightening.

- All sounds are soft and low-volume relative to ambient music
- Music sets emotional tone; ambience creates spatial presence; SFX confirms interactions
- Every interaction that uses audio must also have a **visual counterpart** — no information is audio-only
- Independent volume controls: music / ambience / SFX can each be adjusted or muted separately
- The game is fully playable with all audio off
