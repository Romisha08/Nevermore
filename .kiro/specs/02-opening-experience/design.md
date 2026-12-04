# Spec 02 — Opening Experience: Design

## Nevermore: The Curious Children's Society

**Version:** 1.1
**Status:** Approved
**Implements:** `requirements.md` v1.1 (approved)

**Revision 1.2 (Group F):** §15 records the approved Group E additions (wisps, fireflies, lantern-tap gathering) as implemented. No earlier section changed.

**Revision 1.1:** Morrow's final line now ends "That's our explorer's motto!". Under reduced motion, each thunder now has a static, non-animated visual cue (section 6.5).
**Stack:** frozen Spec 01 stack. No dependency changes.

---

## 1. Overview

The opening is two scenes, each a route component that runs a small, timer-driven sequence of story beats:

| Route    | Scene               | Story                                                                 |
| -------- | ------------------- | --------------------------------------------------------------------- |
| `/`      | `OpeningScene`      | A stormy night, a castle on a hill, the doors open, the title appears |
| `/intro` | `SocietyIntroScene` | A candlelit hall, Morrow floats in and greets the child               |

Three design rules shape every decision below:

1. **The story is data, the scene is presentation.** Beat timings, dialogue lines and audio paths live in plain data files. Components read them. Tuning the pacing or replacing a sound never touches component logic.
2. **Every beat works three ways:** with sound, muted, and with reduced motion. Each beat has a visual cue, a sound cue, and a reduced-motion form (section 8).
3. **Atmosphere is layered and cheap.** Scenes are stacks of SVG image layers. Looping effects use CSS keyframes on `transform` and `opacity` only. Framer Motion handles the one-off story beats (the approach, the door glow, the title).

---

## 2. Storyboard

### 2.1 The Storm (`/`)

Times are measured from the entry tap (t = 0).

| Phase      | Starts     | What the child sees                                                                                                                                           | What the child hears                                        |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `entry`    | before tap | Night sky, moon behind slow clouds, castle on a hill with flickering amber windows, rain, fog. A glowing lantern near the bottom: "Tap the lantern to enter". | Nothing yet (audio is locked)                               |
| `storm`    | 0.0 s      | The lantern flares and fades. The scene brightens slightly as if the child stepped closer.                                                                    | Gothic ambience bed and rain fade in over 2.5 s             |
| `approach` | 2.5 s      | The view drifts toward the castle over 4 s. Near layers move more than far layers (parallax). First soft lightning glow behind the clouds.                    | Wind joins. First distant thunder about 1 s after the glow. |
| `doors`    | 6.5 s      | The castle doors glow warm gold and light spills down the path.                                                                                               | Soft "door opening" whoosh and low chime                    |
| `title`    | 8.5 s      | A dark vignette settles at the top. "NEVERMORE" rises and fades in, then "The Curious Children's Society".                                                    | Soft rising chime                                           |
| `ready`    | 10.5 s     | The "Enter the Society" button fades in and receives focus. The storm continues gently.                                                                       | Ambience continues; thunder at most every 9–14 s            |

The "Skip" button fades in at t = 2 s (REQ-O07-01). Skipping jumps to `ready` with the title, door glow and approach already at their end states, and makes sure the storm soundscape is playing.

`ready` is reached at 10.5 s, inside the 12 s limit (REQ-O03-02).

### 2.2 Returning visitors (`/`, `entry` phase)

When `hasSeenOpening` is `true`, the entry screen shows two choices:

- **The lantern**, labelled "Tap the lantern to watch the story again". It plays the full opening on `/` and `/intro`, including all of Morrow's lines (REQ-O07-05).
- **"Continue to the Atlas"**, a secondary `Button` below it, which goes straight to `/atlas` (REQ-O07-03).

The lantern stays the first focusable element (REQ-O01-04).

### 2.3 Meet Morrow (`/intro`)

| Phase      | Starts               | What the child sees                                                                              | What the child hears                                                      |
| ---------- | -------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `arrive`   | 0.0 s                | The candlelit hall fades in. Rain streaks the tall arched window, so the storm is still outside. | Storm crossfades to the warm hall music and a soft hearth crackle (1.5 s) |
| `morrow`   | 0.8 s                | Morrow floats in from the right with a gentle swirl and settles, bobbing softly.                 | Morrow's chime                                                            |
| `dialogue` | 2.0 s                | The first line appears in the `DialogBox`. A "Next" button sits under it.                        | Morrow's chime on every new line                                          |
| `ready`    | after the last line  | The "Next" button becomes "Begin Adventure" and receives focus.                                  | —                                                                         |
| `leaving`  | on "Begin Adventure" | Morrow does a happy twirl, the hall fades to night (0.8 s), then navigation to `/atlas`.         | A gentle sparkle flourish; the hall soundscape fades out                  |

Lines never advance on a timer (REQ-O05-04). "Skip" (top right) jumps to the last line and `ready` (REQ-O07-02).

---

## 3. Morrow

### 3.1 Character

Morrow is a small ghost who has lived in the castle for a very long time and loves secrets, riddles and visitors. Morrow is curious, warm and a little mischievous, never spooky. Morrow treats the child as a fellow explorer, not a pupil.

**Look (updated `src/assets/characters/morrow.svg`, same path, same 80×160 viewBox):**

- Body: soft lavender-purple teardrop (`#B79CFF` fading to `#9B6DFF` at the hem), with a white highlight on the upper left of the head (`#EEF0F8`).
- Eyes: large, dark (`#1C1424`), each with two white sparkles.
- Rosy cheeks in pale pink-purple, and a small curved smile.
- A wispy, curled tail, and a faint moon-purple glow around the whole body.
- Tiny stubby "arms" so Morrow can wave.

### 3.2 Dialogue

Speaker name: **Morrow**. Every line is 15 words or fewer (REQ-O05-03).

| #   | Line                                                                        | Words |
| --- | --------------------------------------------------------------------------- | ----- |
| 1   | "Oh! A visitor! Hello there. I'm Morrow, keeper of the castle's secrets."   | 12    |
| 2   | "Welcome to the Curious Children's Society, where every question is a key." | 12    |
| 3   | "Beyond these walls are six secret lands, full of puzzles and wonders."     | 12    |
| 4   | "I can't open them alone… but I have a feeling you can."                    | 12    |
| 5   | "Shall we go exploring? Stay curious. That's our explorer's motto!"         | 10    |

What each line does:

- Line 1 sets up the mystery (a castle with secrets) and Morrow's playful surprise.
- Line 2 names the Society and gives it a memorable idea: questions are keys.
- Line 3 previews the six realms with words a 5-year-old knows ("secret lands").
- Line 4 gives the child a role: Morrow needs their help.
- Line 5 gives the Society its motto, "Stay curious", which later specs can reuse.

The lines live in `src/scenes/SocietyIntro/morrowDialogue.ts` as data, so wording can change without touching the scene.

---

## 4. Architecture

### 4.1 New and changed files

```
scripts/
  generate-placeholder-audio.mjs        NEW   dependency-free WAV generator

public/audio/
  opening/                              NEW files (generated)
    gothic-ambience.wav  storm-rain.wav  wind-soft.wav
    thunder-distant.wav  door-open.wav   title-reveal.wav
  intro/                                NEW folder (generated)
    society-hall.wav     hearth-crackle.wav
  sfx/ui/                               NEW files (generated)
    button-click.wav     begin-adventure.wav
  sfx/characters/                       NEW folder (generated)
    morrow-chime.wav

src/assets/
  characters/morrow.svg                 CHANGED  purple Morrow
  scenes/opening/                       NEW  layer SVGs (section 6.1)
  scenes/intro/                         NEW  layer SVGs (section 7.1)

src/core/
  types/audio.ts                        CHANGED  new SfxEvents, Soundscape type,
                                                 fade parameters
  audio/audioManager.ts                 CHANGED  real crossfade, ambience fades,
                                                 SFX cache, stopMusic race fix
  audio/soundscape.ts                   NEW      scene soundscape switching
  audio/soundCatalog.ts                 CHANGED  new events, .wav paths
  types/progress.ts                     CHANGED  hasSeenOpening, markOpeningSeen
  progress/progressStore.ts             CHANGED  same
  routing/routes.tsx                    CHANGED  real scenes at / and /intro
  routing/RouteStubs.tsx                CHANGED  IntroStub removed

src/hooks/
  useAudio.ts                           CHANGED  exposes new manager API
  useProgress.ts                        CHANGED  exposes new progress fields
  useSceneSequence.ts                   NEW      shared timed-beat state machine
  useSoundscape.ts                      NEW      claim/release a soundscape

src/ui/
  Button/Button.tsx                     CHANGED  accepts a ref (for focus)
  Morrow/Morrow.tsx                     NEW      reusable Morrow character

src/scenes/Opening/
  OpeningScene.tsx                      NEW      route component for /
  openingSequence.ts                    NEW      beat timings (data)
  opening.audio.ts                      NEW      soundscape + thunder config (data)
  useThunder.ts                         NEW      lightning/thunder scheduler
  components/StormBackdrop.tsx          NEW      sky, moon, clouds, castle layers
  components/Rain.tsx                   NEW
  components/Fog.tsx                    NEW
  components/Lightning.tsx              NEW
  components/EntryLantern.tsx           NEW
  components/TitleReveal.tsx            NEW
  PlaceholderShell.tsx                  DELETED (REQ-O12-01)

src/scenes/SocietyIntro/
  SocietyIntroScene.tsx                 NEW      route component for /intro
  introSequence.ts                      NEW      beat timings (data)
  intro.audio.ts                        NEW      soundscape config (data)
  morrowDialogue.ts                     NEW      Morrow's lines (data)
  components/SocietyHall.tsx            NEW      hall layers

src/styles/keyframes.css                CHANGED  rain-fall, fog-drift, dust-float

package.json                            CHANGED  adds one npm script only:
                                                 "audio:placeholders"
```

`package.json` gains a script entry only. No dependency, version or override changes.

### 4.2 Data flow

```
openingSequence.ts ──► useSceneSequence ──► phase ──► OpeningScene ──► layers + controls
opening.audio.ts   ──► useSoundscape     ──► soundscape.ts ──► audioManager ──► Howler
                   ──► useThunder        ──► lightning state + playSfx('opening.thunder-distant')
useProgress        ──► hasSeenOpening    ──► entry screen choices
```

The intro scene follows the same pattern, with `introSequence.ts`, `intro.audio.ts` and `morrowDialogue.ts`.

---

## 5. Shared Systems

### 5.1 `useSceneSequence` — timed story beats

A small generic hook that both scenes use.

```ts
interface Beat<P extends string> {
  phase: P;
  at: number; // ms after start()
}

interface SceneSequence<P extends string> {
  phase: P; // current phase
  elapsedPhases: Set<P>; // phases already reached (for "end state" rendering)
  started: boolean;
  start: () => void; // begin the timeline from beat 0
  skipTo: (phase: P) => void; // jump; marks all earlier phases as reached
  goTo: (phase: P) => void; // manual advance (used for dialogue/leaving)
}

function useSceneSequence<P extends string>(
  initial: P,
  beats: readonly Beat<P>[],
): SceneSequence<P>;
```

- `start()` schedules one `setTimeout` per beat. All timers are cleared on `skipTo`, `goTo` and unmount, so there are no stray state updates.
- `skipTo` sets the phase directly and marks every earlier phase as reached, so components render their end states (doors already glowing, title already shown) with no animation replay.
- The hook holds no audio or DOM logic, which keeps it easy to test with fake timers.

### 5.2 Opening beat data — `openingSequence.ts`

```ts
export type OpeningPhase =
  | "entry"
  | "storm"
  | "approach"
  | "doors"
  | "title"
  | "ready";

export const OPENING_BEATS = [
  { phase: "storm", at: 0 },
  { phase: "approach", at: 2500 },
  { phase: "doors", at: 6500 },
  { phase: "title", at: 8500 },
  { phase: "ready", at: 10500 },
] as const;

export const SKIP_AVAILABLE_AT_MS = 2000;
```

The same timings are used with reduced motion; only the visual treatment changes (section 8). A unit test asserts `ready` is at or under 12 000 ms.

### 5.3 Soundscapes — `src/core/audio/soundscape.ts`

A **soundscape** is the music bed plus up to three ambience loops for a scene.

```ts
// src/core/types/audio.ts
export interface Soundscape {
  id: string;
  music: string | null; // looping music path
  ambience: readonly string[]; // 0–3 looping ambience paths
}
```

```ts
setSoundscape(next: Soundscape, fadeMs?: number): number   // returns a claim token
releaseSoundscape(token: number, fadeMs?: number): void
```

**`setSoundscape`**

- Crossfades the music channel to `next.music`. If that track is already playing, it is left alone, so remounting a scene never restarts its music.
- For each ambience channel: if the path is unchanged it is left playing; otherwise the old loop fades out and the new one fades in.
- If audio is still locked, the soundscape is stored as pending and applied the moment `unlock()` runs.
- Increments an internal generation counter and returns it as the claim token.

**`releaseSoundscape(token)`**

- Defers its check with `setTimeout(0)`. If no other scene has claimed a soundscape since `token` was issued, it fades everything to silence.

Why deferred release: when React Router swaps routes, the old scene's cleanup runs before the new scene's effects in the same commit. By the time the deferred check runs, the new scene has already claimed its soundscape, so the release does nothing and the crossfade is seamless. When the next route has no soundscape (today's `/atlas` stub), the release fades the storm out, which satisfies REQ-O04-07. The token also makes React StrictMode's dev-only mount → unmount → mount harmless: the second mount issues a newer token, so the first release is ignored.

`useSoundscape(soundscape, { active })` wraps this in an effect: claim on mount (or when `active` turns true), release on unmount.

### 5.4 Audio manager changes

All changes are inside `audioManager.ts` and its interface. Howler stays the only audio library.

| Change                                             | Detail                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Real `crossfade(path, ms = 1500)`** (REQ-O04-04) | Captures the current music `Howl`, fades it from its current volume to 0 over `ms`, then stops and unloads that captured instance. Creates the new `Howl` at volume 0, plays it, and fades it to the effective music volume over `ms`. With no current track this is a plain fade-in. While locked, the path is stored as pending. |
| **Ambience fades**                                 | `playAmbience(path, channel?, fadeInMs = 0)` and `stopAmbience(channel?, fadeOutMs = 0)`. The defaults keep Spec 01 behavior. Soundscapes use 1500 ms.                                                                                                                                                                             |
| **`stopMusic` race fix**                           | The Spec 01 `stopMusic(fadeMs)` timeout reads `state.musicHowl` when it fires, so it could stop a track that started during the fade. It now captures the instance it is fading.                                                                                                                                                   |
| **SFX cache**                                      | `playSfx` keeps one `Howl` per path instead of creating a new one on every call. This removes decode delay, so the door sound lines up with the door glow. Overlapping plays of the same sound are allowed (for example fast button taps).                                                                                         |
| **Mute during fades**                              | `toggleMute` and the per-category mutes set the target volume on all live instances. A fade that is in progress ends at the muted level.                                                                                                                                                                                           |

`useAudio` exposes the new parameters. Its return shape is unchanged apart from the added optional arguments, so Spec 01 callers keep working.

### 5.5 New sound events

Added to `SfxEvent` and `soundCatalog.ts` (REQ-O04-06):

| Event                                | File                                     | Used for             |
| ------------------------------------ | ---------------------------------------- | -------------------- |
| `opening.thunder-distant` (existing) | `/audio/opening/thunder-distant.wav`     | Distant thunder      |
| `opening.door-open`                  | `/audio/opening/door-open.wav`           | Castle doors opening |
| `opening.title-reveal`               | `/audio/opening/title-reveal.wav`        | Title appearing      |
| `character.morrow-speak`             | `/audio/sfx/characters/morrow-chime.wav` | Each Morrow line     |
| `ui.button-click` (existing)         | `/audio/sfx/ui/button-click.wav`         | All buttons          |
| `ui.begin-adventure`                 | `/audio/sfx/ui/begin-adventure.wav`      | "Begin Adventure"    |

The loop paths (ambience bed, rain, wind, hall music, hearth) aren't sound events. They live in the scene audio configs (`opening.audio.ts`, `intro.audio.ts`).

Spec 01 events this spec doesn't use (`ui.realm-select`, `feedback.*` and others) keep their `.mp3` paths and stay silent until a later spec provides sounds. `opening.wind-soft` and `opening.page-turn` stay in the catalog unused; wind plays as an ambience loop instead.

### 5.6 Progress store

```ts
interface ProgressState {
  // ...Spec 01 fields
  hasSeenOpening: boolean; // default false
  markOpeningSeen: () => void;
}
```

- `resetProgress()` sets `hasSeenOpening` back to `false`.
- Zustand's `persist` merges stored data over the defaults, so a save from Spec 01 without this field loads with `hasSeenOpening: false`. No migration is needed.

### 5.7 `Button` ref

React 19 passes `ref` to function components as a normal prop. `Button` gains an optional `ref?: Ref<HTMLButtonElement>` and forwards it to its `<button>`. Scenes use it to move focus to "Enter the Society" and "Begin Adventure" (REQ-O03-04, REQ-O06-01). Existing callers are unaffected.

---

## 6. The Storm Scene (`/`)

### 6.1 Layers

Every layer is an SVG on the same **1600×900 artboard** with `preserveAspectRatio="xMidYMid slice"`, shown as a full-bleed `<img>` with `object-fit: cover`. Because every layer shares the artboard and the crop, they always line up, at any screen shape. Key art (castle, doors, path) stays in the central safe area (x 500–1100, y 150–750), so portrait phones crop only sky and hillside (REQ-O02-05).

Back to front:

| #   | Layer                                   | File (`src/assets/scenes/opening/`)    | Ambient effect         | Approach scale |
| --- | --------------------------------------- | -------------------------------------- | ---------------------- | -------------- |
| 1   | Sky gradient and faint stars            | `sky.svg`                              | —                      | 1.03           |
| 2   | Moon with halo                          | `moon.svg`                             | `glow-pulse` 6 s       | 1.05           |
| 3   | Lightning glow                          | (CSS radial gradient, `Lightning.tsx`) | on cue                 | 1.05           |
| 4   | Far clouds                              | `clouds-back.svg`                      | `fog-drift` 70 s       | 1.08           |
| 5   | Hill and path                           | `hill.svg`                             | —                      | 1.18           |
| 6   | Castle silhouette                       | `castle.svg`                           | —                      | 1.25           |
| 7   | Castle windows                          | `castle-windows.svg`                   | `flicker` 3–4 s        | 1.25           |
| 8   | Door glow and light spill               | `castle-door-glow.svg`                 | on `doors` beat        | 1.25           |
| 9   | Near clouds                             | `clouds-front.svg`                     | `fog-drift` 50 s       | 1.12           |
| 10  | Fog bands (3)                           | `fog.svg`                              | `fog-drift` 35/45/60 s | 1.35           |
| 11  | Rain                                    | (CSS streaks, `Rain.tsx`)              | `rain-fall`            | —              |
| 12  | Vignette                                | (CSS radial gradient)                  | —                      | —              |
| 13  | Controls (lantern, Skip, title, button) | HTML                                   | —                      | —              |

**Palette (from Spec 01 tokens):**

- Sky `night-deep` → `night-mid` → `night-surface` near the horizon.
- Castle `#120E22` with `night-elevated` edge highlights.
- Windows `lantern-amber` / `lantern-amber-light`.
- Moon `parchment-pale` with a `moon-purple-light` halo.
- Fog and rain `mist-blue-light` at low opacity.
- Door glow `lantern-amber-light` fading to transparent.

**Castle silhouette:** a friendly storybook castle, not a fortress. It has a tall central tower with a pointed roof and a small flag, two shorter turrets, arched windows, and a big arched double door at the top of a winding path. The roofs are slightly crooked and whimsical.

### 6.2 The approach (camera drift)

Layers 1–10 sit inside one "world" container. During `approach`, each layer animates from scale 1 to its approach scale over 4 s with `easeInOut`, with `transform-origin` at the castle doors (50%, 62%). Different scales per layer give depth without any real 3D.

This is a one-off story beat, so it uses Framer Motion. The looping effects stay in CSS. After a skip, the layers render at their end scale with no transition.

### 6.3 Rain

- 48 streaks (the cap is 60, REQ-O10-02). Each is an absolutely positioned 1 px wide `div`, 40–80 px tall, with a `mist-blue-light` gradient at 25–45% opacity, tilted 12°.
- Positions, lengths, durations (0.9–1.6 s) and delays come from a fixed seed, so the rain looks the same on every render and the tests are stable.
- New keyframe `rain-fall`: `translateY(-10vh)` → `translateY(110vh)`, linear (falling rain is the one place linear timing is right).
- A second `Rain` instance with 12 streaks renders behind the hall's arched window in `/intro`.

### 6.4 Fog

Three `fog.svg` bands at different heights, opacities (0.25–0.45) and speeds. The new keyframe `fog-drift` uses `translateX(-6%)` → `translateX(6%)`, `ease-in-out`, alternate.

The Spec 01 design system suggests 2–8 s for ambient loops, which suits flickers and pulses. Fog and clouds use 35–70 s, because fast-moving fog reads as wind-driven and restless rather than calm. This exception will be noted in `design-system.md` when implemented.

### 6.5 Lightning and thunder — `useThunder`

- Active from `storm` onward while the scene is mounted.
- Picks the next strike 9–14 s after the previous one (seeded random). The first strike is fixed at 3.5 s, during the approach.
- **Visual:** the lightning layer (behind the clouds and castle, so they show as silhouettes) animates opacity 0 → 0.35 → 0.12 → 0 over 700 ms. It is never pure white: it brightens `mist-blue-light`. That is one soft pulse per 9 s or more, far under the 3 flashes per second limit (REQ-O02-04).
- **Sound:** `opening.thunder-distant` plays 0.8–1.6 s after the glow, like real distant thunder.
- **Reduced motion:** thunder still plays (sound isn't motion), and the animated glow is replaced by a static cue. When each thunder plays, the sky behind the clouds switches to a slightly brighter "storm glow" tint (a fixed `mist-blue-light` overlay at 15% opacity) for 1.5 s, then switches back. There is no tween, scaling or movement, only two fixed states. The change is low-contrast and happens at most once every 9 s, so it stays far inside the WCAG 2.3.1 flash limit.
- **Muted:** the cue still happens on schedule. The animated glow appears in normal motion, and the static storm-glow tint under reduced motion.

### 6.6 Entry lantern — `EntryLantern.tsx`

- A native `<button>`, 96×96 px (REQ-O01-02 asks for at least 56), with `aria-label` "Enter Nevermore" (or "Watch the story again" for returning visitors).
- Shows a lantern illustration (`src/assets/scenes/opening/lantern.svg`) with `float` and `glow-pulse`, plus a warm halo.
- The visible caption "Tap the lantern to enter" sits below in the `ui` font, `parchment-light`, on a soft dark backing for contrast.
- On activation it calls `audioManager.unlock()`, then `sequence.start()` (REQ-O01-03). The lantern flares (scale 1.15, brighter) and fades out over 600 ms.
- It is the first element in DOM order inside `<main>` (REQ-O01-04). `AudioControls` is rendered after the router in `App.tsx`, so it comes later in the tab order.

### 6.7 Title reveal — `TitleReveal.tsx`

- A dark vignette (`night-deep` at 60% opacity, radial) fades in behind the title area, so text contrast holds even during a lightning pulse (REQ-O08-03).
- `<h1>`: "NEVERMORE", in the `display` font at 48–72 px (clamped to the viewport), `parchment-light`, letter-spacing 0.2em, with a soft `moon-purple` text glow. It rises 12 px and fades in over 1.2 s.
- `<p>`: "The Curious Children's Society", in the `body` font at 18–24 px, `moon-purple-light`, fading in 0.6 s after the heading.
- A small decorative raven-and-moon crest above the heading (`aria-hidden`).
- This is real HTML text, so screen readers read it (REQ-O03-03).
- "Enter the Society" (primary `Button`, 56 px tall) appears in `ready` and receives focus (REQ-O03-04).

### 6.8 Screen reader experience

- The world container has `role="img"` and the label "A friendly castle on a hill on a stormy night, with glowing windows."
- Each layer `<img>` has `alt=""` and `aria-hidden`.
- A visually hidden live region (`aria-live="polite"`) announces two beats: "The castle doors are opening." and the title text.

---

## 7. The Society Hall Scene (`/intro`)

### 7.1 Layers

Same 1600×900 artboard approach, files in `src/assets/scenes/intro/`:

| #   | Layer                                                           | File                                        | Ambient effect                     |
| --- | --------------------------------------------------------------- | ------------------------------------------- | ---------------------------------- |
| 1   | Stone walls, arches, a tall arched window with the moon outside | `hall-back.svg`                             | —                                  |
| 2   | Rain behind the window glass                                    | (`Rain`, 12 streaks, clipped to the window) | `rain-fall`                        |
| 3   | Bookshelves, globe, brass telescope, portraits                  | `hall-shelves.svg`                          | —                                  |
| 4   | Candles and wall lanterns                                       | `hall-candles.svg`                          | `flicker` 2.5–4 s                  |
| 5   | Warm light pools                                                | (CSS radial gradients)                      | `glow-pulse` 6 s                   |
| 6   | Dust motes (12 dots)                                            | (CSS)                                       | `dust-float` (new keyframe, 6–9 s) |
| 7   | Morrow, the dialogue box, controls                              | React and HTML                              | —                                  |

The palette is warmer than the storm: `night-surface` walls, `parchment-dark` wood, `lantern-amber` light. The window keeps the cool storm blue, which ties the two scenes together.

### 7.2 Layout

- **Landscape:** Morrow on the left third, at about 30% of the viewport height. The `DialogBox` (max 560 px wide) on the right, with "Next" below it.
- **Portrait:** Morrow at the top center, the `DialogBox` below, "Next" below that.
- "Skip" sits top right. `AudioControls` stays bottom right.

### 7.3 Morrow component — `src/ui/Morrow/Morrow.tsx`

This component lives in `src/ui/` because Morrow appears again in later specs (the Atlas guide).

```ts
interface MorrowProps {
  mood?: "idle" | "speaking" | "happy";
  size?: number; // px height, default 180
  className?: string;
}
```

- Renders `morrow.svg` as an `<img>` with `alt=""`. The scene provides the accessible context.
- `idle`: `float` (4 s) plus a soft glow pulse.
- `speaking`: a single 300 ms bob (scale 1 → 1.06 → 1) through Framer Motion each time the line changes.
- `happy`: a 600 ms twirl (rotate −8° → 8° → 0, slight lift), used on "Begin Adventure".
- Reduced motion: no float, bob or twirl; a brief opacity pulse marks speaking.

### 7.4 Dialogue flow

- The shared `DialogBox` shows the current line with `speakerName="Morrow"`. Its existing `role="status"` and `aria-live="polite"` announce each new line (REQ-O05-05).
- Below it, a primary `Button` reads "Next" with a "→" arrow, and then "Begin Adventure" on the last line.
- Each line change plays `character.morrow-speak` and sets Morrow to `speaking` (REQ-O05-06).
- Text appears all at once, with a 250 ms fade. A typewriter effect was considered and rejected: it slows down children who can read, and it fights screen readers.

### 7.5 Begin Adventure

1. Play `ui.begin-adventure` and set Morrow to `happy`.
2. Call `markOpeningSeen()` (REQ-O06-02).
3. Fade the scene to `night-deep` over 800 ms (opacity only, so reduced motion needs no change).
4. Navigate to `/atlas`. The hall soundscape release (section 5.3) fades the sound out, because the `/atlas` stub claims none.

---

## 8. Muted and Reduced-Motion Behavior

| Beat            | Sound            | Visual cue (works muted)               | Reduced motion                                                            |
| --------------- | ---------------- | -------------------------------------- | ------------------------------------------------------------------------- |
| Entry           | none             | Lantern glow and pulse                 | Static lantern glow                                                       |
| Storm begins    | ambience fade-in | Lantern flare, scene brightens         | Lantern fades; scene brightens by opacity                                 |
| Approach        | wind             | Parallax drift toward the castle       | No scaling; castle layers fade from 85% to 100% brightness                |
| Lightning       | thunder (later)  | Soft glow behind the clouds            | Thunder still plays; static storm-glow tint for 1.5 s, no animation (6.5) |
| Doors open      | door sound       | Doors glow, light spills down the path | Same glow, fade only                                                      |
| Title           | reveal chime     | Heading rises and fades in             | Fade only                                                                 |
| Rain and fog    | rain loop        | Falling streaks, drifting fog          | Rain hidden; a static faint rain-haze layer; fog static                   |
| Morrow arrives  | hall crossfade   | Morrow swirls in                       | Morrow fades in                                                           |
| Morrow speaks   | chime            | Morrow bobs, text fades in             | Opacity pulse, text appears                                               |
| Begin Adventure | flourish         | Morrow twirls, scene fades             | Scene fades                                                               |

- Reduced motion keeps the same order and the same timings (REQ-O08-01).
- Detection uses Framer Motion's `useReducedMotion()` in components, plus the Spec 01 global CSS rule for keyframes.
- Rain is explicitly unmounted under reduced motion. Otherwise the global rule would freeze streaks at random positions.
- Nothing in the opening needs sound to make sense (REQ-O09-01). The sequence completes muted or with audio blocked (REQ-O09-02).

---

## 9. Placeholder Audio Generator

### 9.1 Script — `scripts/generate-placeholder-audio.mjs`

- Uses only Node built-ins (`node:fs`, `node:path`). Run with `npm run audio:placeholders`.
- **Deterministic:** a seeded PRNG (mulberry32) drives all noise, so every run writes byte-identical files (REQ-O11-02).
- **Format:** WAV, PCM 16-bit, mono, 22 050 Hz. That is plenty for soft ambience and keeps files small. Howler's Web Audio mode loops WAV seamlessly; MP3 can leave small gaps at loop points.

**Building blocks (each a few lines of plain math):**

| Block                                   | Purpose                                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| White noise                             | Seeded random samples                                                                                         |
| One-pole low-pass and high-pass filters | Shape noise into rain, wind or rumble                                                                         |
| Sine partials with exponential decay    | Chimes, bells, warm pads                                                                                      |
| Slow LFO                                | Wind gusts, gentle tremolo                                                                                    |
| Attack/release envelope                 | At least 10 ms attack on every one-shot, so nothing clicks                                                    |
| Loop crossfade                          | The last 1.5 s is blended into the first 1.5 s with an equal-power curve, then trimmed, so loops have no seam |
| Peak normalization                      | Each file is scaled to a target peak (below)                                                                  |

### 9.2 Files

| File                              | Kind          | Length | Recipe                                                                       | Target peak |
| --------------------------------- | ------------- | ------ | ---------------------------------------------------------------------------- | ----------- |
| `opening/gothic-ambience.wav`     | music loop    | 16 s   | Soft open-fifth drone (D2 + A2), slow tremolo, a distant soft bell every 8 s | 0.30        |
| `opening/storm-rain.wav`          | ambience loop | 10 s   | Low-passed noise (cutoff about 3 kHz) with a slight random shimmer           | 0.25        |
| `opening/wind-soft.wav`           | ambience loop | 12 s   | Band-limited noise with a slow gust LFO                                      | 0.20        |
| `opening/thunder-distant.wav`     | SFX           | 5 s    | Brown noise low-passed at about 250 Hz, 400 ms attack, 4 s decay, no crack   | 0.18        |
| `opening/door-open.wav`           | SFX           | 2 s    | Soft airy whoosh plus one low chime (D4)                                     | 0.20        |
| `opening/title-reveal.wav`        | SFX           | 2.5 s  | Rising arpeggio D4–F♯4–A4–D5 on soft bell tones                              | 0.22        |
| `intro/society-hall.wav`          | music loop    | 16 s   | Warm major pad (D–F♯–A) with a slow swell                                    | 0.28        |
| `intro/hearth-crackle.wav`        | ambience loop | 10 s   | Low warm noise plus sparse, very soft, filtered crackles                     | 0.18        |
| `sfx/characters/morrow-chime.wav` | SFX           | 0.6 s  | Two-note "hm-mm" (A4 → D5) on a hollow, breathy tone                         | 0.20        |
| `sfx/ui/button-click.wav`         | SFX           | 0.12 s | Soft wooden tick (filtered noise burst, 5 ms attack)                         | 0.15        |
| `sfx/ui/begin-adventure.wav`      | SFX           | 1.5 s  | Sparkle flourish of quick, soft high bell tones                              | 0.22        |

**Loudness rule (REQ-O04-02):** the thunder must never be louder than the ambience bed. Playback volume is the file peak times the channel volume (music 0.7, ambience 0.5, SFX 0.8 by default):

- Music bed: 0.30 × 0.7 = **0.21**
- Rain: 0.25 × 0.5 = 0.125
- Thunder: 0.18 × 0.8 = **0.144**, below the bed.

All one-shots stay at or under the bed level.

Total size is about 4 MB: 22 050 samples per second at 2 bytes is about 44 KB per second, times roughly 90 s of audio.

### 9.3 Replacing placeholders later

- **Same path, same format:** drop the final file over the placeholder. No code change (REQ-O11-04).
- **Different format** (for example final `.mp3` or `.ogg`): update the path in `soundCatalog.ts` or the scene audio config. These are data files; no scene or audio-manager logic changes.
- The generator never overwrites a file unless asked: `npm run audio:placeholders` writes only missing files, and `-- --force` regenerates all of them. Final assets can't be overwritten by accident.

---

## 10. Testing

Tests use Vitest and React Testing Library, as in Spec 01. Framer Motion and Howler are mocked as before. Scenes render inside a `createMemoryRouter`, so navigation can be asserted.

| Test file                          | Covers                                                                                                                                                                                                                                                                                                               |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openingSequence.test.ts`          | Beats are in order; `ready` ≤ 12 000 ms; Skip appears at 2 000 ms                                                                                                                                                                                                                                                    |
| `useThunder.test.ts`               | Fake timers: first strike at 3.5 s; strikes at least 9 s apart; thunder plays 0.8–1.6 s after the glow; under reduced motion the static storm-glow cue turns on with the thunder and off 1.5 s later, with no animated glow                                                                                          |
| `useSceneSequence.test.ts`         | Fake timers: phases advance on time; `skipTo` marks earlier phases reached and cancels timers; unmount clears timers                                                                                                                                                                                                 |
| `soundscape.test.ts`               | Same music is not restarted; a deferred release is ignored when another scene claims a soundscape; a StrictMode double mount keeps sound playing; release with no successor fades to silence; a pending soundscape applies on unlock                                                                                 |
| `audioManager.test.ts` (extended)  | `crossfade` fades the old track to 0 and the new one from 0 to the music volume; the old instance unloads after the fade; `stopMusic` fade doesn't stop a newer track; SFX instances are cached                                                                                                                      |
| `OpeningScene.test.tsx`            | The lantern is the first focusable element; activating it calls `unlock`; Skip is absent before 2 s and present after; Skip shows the title and "Enter the Society" with focus; "Enter the Society" goes to `/intro`; returning visitors see "Continue to the Atlas" and the replay label; first-time visitors don't |
| `SocietyIntroScene.test.tsx`       | The first line shows after arrival; lines don't advance without "Next", even after 60 s of fake time; "Next" advances; the last line shows "Begin Adventure" with focus; Skip jumps to the last line; "Begin Adventure" sets `hasSeenOpening` and goes to `/atlas`                                                   |
| `morrowDialogue.test.ts`           | 3–5 lines; every line ≤ 15 words                                                                                                                                                                                                                                                                                     |
| `progressStore.test.ts` (extended) | `markOpeningSeen`; `resetProgress` clears it                                                                                                                                                                                                                                                                         |
| `Button.test.tsx` (extended)       | A passed `ref` points at the `<button>`                                                                                                                                                                                                                                                                              |

All 30 Spec 01 tests must keep passing. `npm test`, `npm run lint`, `npx tsc -b` and `npm run build` must each exit 0 (REQ-O13-02).

**Manual checks** (I'll run these and report back, since some can't be automated):

- The full sequence in the dev server.
- Skip on both routes.
- Muted playthrough.
- Reduced motion (via DevTools rendering emulation).
- Keyboard-only playthrough.
- A 360 px portrait viewport and a 1366 px landscape viewport.
- Listening to every generated sound for clicks, harshness and seams.

---

## 11. Performance

- Layer images are decoded once and animated only through `transform` and `opacity`, which the GPU compositor handles. `will-change: transform` is set on the world container only during `approach`, then removed.
- About 75 animated elements in total: 48 rain streaks, 3 fog bands, 2 cloud layers, moon, windows and 12 dust motes in the hall. All are CSS-driven, with no per-frame JavaScript.
- The thunder scheduler runs one timer at a time. There is no animation loop.
- Audio `Howl`s are created when the entry tap happens, after the first render, so loading never blocks the storm scene (REQ-O10-03).
- The storm scene's SVG layers are imported through Vite, which fingerprints them for caching. The placeholder layers should total under 150 KB.

---

## 12. Design-System Updates (applied during implementation)

`design-system.md` will gain:

- **Fog and cloud drift** may use 35–70 s loops (exception to 2–8 s).
- **Falling rain** uses linear timing (exception to "never linear").
- **Framer Motion** may drive one-off story beats inside a scene (camera drift, reveals, character reactions), as well as page transitions. Looping ambience stays in CSS.
- **Scene artboards:** 1600×900, `xMidYMid slice`, key art kept in the central safe area.

These are documentation updates. They don't change any rule from `child-safety.md`.

---

## 13. Risks and Mitigations

| Risk                                                  | Mitigation                                                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| A route change cuts sound or leaves the storm playing | Token-based deferred release (5.3), covered by tests                                                  |
| StrictMode double effects restart music in dev        | Same-track check plus tokens (5.3)                                                                    |
| `stopMusic` fade stops the wrong track                | Capture the instance (5.4)                                                                            |
| Mobile browsers block audio                           | Howler unlocks on the entry tap; muted playthrough is still complete                                  |
| Lightning harms photosensitive children               | One soft, never-white pulse per 9 s or more; under reduced motion, a static low-contrast tint instead |
| Thunder too loud                                      | Generated peak budget (9.2); the thunder stays below the bed                                          |
| Portrait phones crop the castle                       | Central safe area on a shared artboard (6.1)                                                          |
| Generated audio sounds harsh                          | Envelopes, filters and loop crossfades; manual listening pass before sign-off                         |
| Final art doesn't align with the layer setup          | All layers share the 1600×900 artboard; the replacement guide goes in `design-system.md`              |

---

## 14. Out of Scope

As in `requirements.md`: the Atlas (Spec 03), realms, recorded voice-over, final art and audio, a settings screen and audio sliders, and any dependency change. A "replay the opening" link from inside the Atlas belongs to Spec 03.

---

## 15. Approved Group E Additions: Storm-Scene Magic

_Added during Group F (task F1b). This section records the final, approved implementation; every value below is taken from the code. Data lives in `src/scenes/Opening/magicConfig.ts`; keyframes in `src/styles/keyframes.css`._

The storm scene gained three purely decorative effects: magical wisps, purple fireflies, and a gathering effect when the lantern is tapped. None of them changes the beat timings in §5.2, the audio, or any control. All are `aria-hidden` and `pointer-events: none`.

### 15.1 Layering

Two new layers in `StormBackdrop` (§6.1), on the shared 1600×900 artboard:

| Layer        | Position in the stack                       | Contents                         | Approach scale               |
| ------------ | ------------------------------------------- | -------------------------------- | ---------------------------- |
| `magicBack`  | after the door glow, before the near clouds | 4 back wisps, 8 back fireflies   | 1.25 (moves with the castle) |
| `magicFront` | after the fog (the nearest layer)           | 2 front wisps, 2 front fireflies | 1.35 (moves with the fog)    |

Under reduced motion the reduced-motion dim overlay (§6.2) sits above `magicBack` and below `magicFront`.

### 15.2 Wisps — `MagicWisps.tsx`

- **6 wisps:** 4 back and 2 front. Each follows a curved SVG path on the artboard: around the left turret, around the right turret, a high arc over the tower tops, low along the hill, and two foreground sweeps in from the left and right edges. Paths keep clear of the castle body (x 630–972, y 150–632) apart from brief translucent passes around the tower tops, and clear of the lantern.
- **Look:** 4 strokes per wisp on one path, normalised to a length of 1000:

  | Stroke      | Length | Width | Colour                        | Opacity |
  | ----------- | ------ | ----- | ----------------------------- | ------- |
  | Wide tail   | 260    | 12    | `moon-purple` `#9B6DFF`       | 0.14    |
  | Inner tail  | 130    | 6     | `moon-purple-light` `#C4A8FF` | 0.30    |
  | Head halo   | 18     | 18    | `moon-purple-light` `#C4A8FF` | 0.22    |
  | Bright head | 40     | 3     | `ghost-white` `#EEF0F8`       | 0.80    |

  Back wisps are drawn at 0.8 opacity, front wisps at 1. No SVG filters.

- **Motion:** `wisp-travel`, one pass plus a pause per cycle. Durations 19, 23, 27, 21, 25 and 29 s, with start offsets −3, −12, −19, −8, −15 and −4 s, so wisps never move together. Within each cycle the streak fades in over 0–8%, travels until 65% (fading out over 57–65%), then rests hidden until 100%.
- **Reduced motion:** each wisp rests, visible and still, with its head halfway along its path.

### 15.3 Fireflies — `Fireflies.tsx`, `FireflySprite.tsx`

**10 fireflies** (8 back, 2 front), placed in % of the artboard and kept out of the central band x 30–70% (castle, path, lantern and caption):

| Group      | Position (x %, y %) | Layer | Depth | Drift loop | Drift period | Pulse period | Sparkles |
| ---------- | ------------------- | ----- | ----- | ---------- | ------------ | ------------ | -------- |
| Left tree  | 13, 63              | back  | 0.5   | a          | 11 s         | 3.4 s        | yes      |
| Left tree  | 17.5, 67            | back  | 0.6   | b          | 14 s         | 4.1 s        | —        |
| Right tree | 82, 62              | back  | 0.5   | b          | 12 s         | 3.1 s        | —        |
| Right tree | 87, 66.5            | back  | 0.6   | c          | 10 s         | 4.4 s        | yes      |
| Cluster A  | 24, 73              | back  | 0.5   | a          | 9 s          | 3.0 s        | —        |
| Cluster A  | 24, 73              | back  | 0.5   | b          | 10 s         | 3.7 s        | —        |
| Cluster B  | 75, 82              | back  | 0.55  | b          | 10 s         | 3.2 s        | yes      |
| Cluster B  | 75, 82              | back  | 0.5   | c          | 12 s         | 3.9 s        | —        |
| Foreground | 7, 82               | front | 0.9   | c          | 13 s         | 4.6 s        | yes      |
| Foreground | 93, 77              | front | 0.9   | a          | 15 s         | 4.2 s        | —        |

- **Size and depth:** base size `round(8 + 10 × depth)` px (13, 14 or 17 px here). The **halo** is 3.4 × that (about 44–58 px) and is the dominant visual. The **insect** is `round(1.1 × size)` px (14, 15 or 19 px). Overall opacity is `0.45 + 0.5 × depth` (0.70–0.90), so nearer fireflies are brighter.
- **Halo:** a radial gradient, `rgba(196,168,255,0.7)` at the centre → `rgba(155,109,255,0.36)` at 22% → `0.12` at 46% → transparent at 70%. It is centred on the abdomen and drawn behind the insect.
- **Insect (`FireflySprite`, 40×40 viewBox):** one pair of faint wings (fill `#EEF0F8` at 0.14, outline `#C4A8FF` at 0.4), a tiny dark thorax (`#2E2654` at 0.85) and a small glowing abdomen (radial gradient `#FBF7EE` → `#C4A8FF` → `#9B6DFF`) with two faint segment lines. No head and no antennae. Each firefly gets small fixed variations from its index: heading −25° to +24°, wing scale 0.90–1.10, and abdomen glow 0.82–1.00.
- **Sparkles:** 4 of the 10 (marked above) have 3 tiny 4-point `ghost-white` sparkles that glint on a 2.6 s cycle. The period formula is `2.6 + (index mod 3) × 0.5` s, and every sparkly ambient firefly has an index divisible by 3. Start offsets differ per firefly.
- **Motion:** each firefly wanders on one of three `firefly-drift` loops (amplitude scaled by depth) and pulses its halo between 0.35 and 1 opacity on its own period.
- **Clusters:** two pairs drift in from their own offsets, gather at 40–60% of the cycle, then disperse. Cluster A: 17 s cycle, −4 s offset, members start at (−46, −20) and (38, −34) px. Cluster B: 21 s cycle, −13 s offset, members start at (44, −26) and (−40, −30) px.
- **Reduced motion:** every firefly stays visible and still, at an even 0.7 halo opacity. Cluster members rest apart at their own offsets. Sparkles stay at 0.6 opacity.
- **Implementation note:** the insect SVG has `max-w-none`. The global `svg { max-width: 100% }` rule in `global.css` would otherwise resolve against the zero-width anchor it is positioned in and collapse the insect to 0 px. A unit test guards this.

On a tall portrait phone (390×844) only about x 37–63% of the artboard is visible, so no ambient fireflies show there. Fireflies still appear around the lantern when it is tapped. This was reviewed and accepted with Group E.

### 15.4 Lantern-tap gathering — `LanternGathering.tsx`

- **Trigger:** `EntryLantern` reports its on-screen box the moment it is activated (`onActivate`), and `OpeningScene` renders the gathering centred on the lantern. It runs alongside the 600 ms flare and never delays `onEnter` or the sequence. It unmounts after **2 600 ms** (`GATHER_MS`).
- **Fireflies:** 10 (`GATHER_FIREFLIES`), in a fixed seeded layout (seed `0x6a7e`). They are spread evenly around the lantern with 0–24° of jitter, drift in from 140–200 px away, circle at 46–70 px, then fade while rising 18 px (`firefly-gather`, 2.6 s, ease-out, start delays 0–0.3 s). Base sizes are 9–15 px, using the same halo (3.4 × size) and insect (1.1 × size) as the ambient fireflies. 3 of them (indices 0, 4 and 8) have sparkles, on 2.6, 3.1 and 3.6 s cycles.
- **Wisps:** 3 (`GATHER_WISPS`) small comets, 38 × 5 px, with a lavender tail and a pale head. They circle at radii 58, 72 and 64 px from start angles 0°, 120° and 240°, each turning 300° (`wisp-swirl`, 2.2 s, ease-in-out, delays 0.15, 0.35 and 0.55 s).
- **Layering:** behind the lantern and above the backdrop (`z-[5]`, between `z-base` and `z-raised`). Not focusable.
- **Reduced motion:** the fireflies appear still at their circling positions (0.75 opacity) and the comets rest still at their start angles (0.6 opacity), for the same 2 600 ms.

### 15.5 Deviations from the design-system rules

These are in the approved implementation. They're recorded here so they're visible, not silently accepted. Only the four §12 exceptions were added to `design-system.md`.

| Rule in `design-system.md`        | Where the approved implementation differs                                                                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Ambient loops last 2–8 s          | Wisp passes take 19–29 s, firefly drifts 9–15 s and cluster cycles 17–21 s. Firefly pulses (3.0–4.6 s) are within the range. |
| Never `linear` for organic motion | `wisp-travel` is linear. Its fade-in and fade-out happen within the keyframes.                                               |
| Only `transform` and `opacity`    | `wisp-travel` also animates `stroke-dashoffset`, which triggers repaint but not layout.                                      |
| Named z-index levels only         | `LanternGathering` uses `z-[5]` so it sits between `z-base` and `z-raised`.                                                  |

Whether to add these as exceptions in `design-system.md`, or to change the code to match the rules, is left to the project owner.
