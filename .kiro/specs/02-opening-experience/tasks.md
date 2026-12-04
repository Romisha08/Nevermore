# Spec 02 — Opening Experience: Tasks

## Nevermore: The Curious Children's Society

**Version:** 1.1
**Status:** Draft — Awaiting Approval
**Implements:** `requirements.md` v1.1 and `design.md` v1.1 (both approved)

**Revision 1.1:**

- Every task now has a "Depends on" field and acceptance criteria.
- A5 adds a reload-persistence test.
- B2 separates automated WAV validation from manual listening.
- D5 and F4 separate Kiro's automated verification from the checks that need your review.

No tasks, groups, scope or estimates changed.

---

## Plan

The hackathon is two weeks. Spec 01 used days 1–2. Spec 02 is budgeted for **days 3–5**, leaving days 6–14 for the Atlas and the six realms.

| Day | Groups                                               | Outcome                                                           |
| --- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| 3   | A (core systems), B (placeholder audio)              | Sound and sequencing work, tested in isolation                    |
| 4   | C (storm visuals), D (storm flow)                    | `/` is the full storm opening. **Review checkpoint 1.**           |
| 5   | E (Morrow and the hall), F (polish and verification) | `/intro` is complete; full verification. **Review checkpoint 2.** |

Visual quality and storytelling get the most time (groups C, D and E). The core systems come first because every scene depends on them.

**Rules for every task:**

- No dependency changes. `package.json` gains only the `audio:placeholders` script (task B1).
- Each code task ends with `npm test`, `npm run lint` and `npx tsc -b` passing. Each command is run on its own and its exit code checked. This standard check is part of every code task's acceptance criteria and is not repeated below.
- A task is complete only when all its acceptance criteria are met.
- A task starts only when every task it depends on is complete.
- At each review checkpoint I stop and show you the result before continuing.
- Checks that need a person (looking at the art, listening to sounds, trying a real device) are never reported as passed by automated checks. They are marked **"Requires your review"** and stay open until you approve them.

Traceability: `REQ-` codes refer to `requirements.md`; `§` numbers refer to `design.md`.

---

## Group A — Core Systems (Day 3, morning)

### A1. Audio types and sound catalog

**Depends on:** none
**Files:** `src/core/types/audio.ts`, `src/core/audio/soundCatalog.ts`

- Add the `Soundscape` interface (§5.3).
- Add `SfxEvent` values `opening.door-open`, `opening.title-reveal`, `character.morrow-speak` and `ui.begin-adventure`.
- Point `opening.thunder-distant`, `ui.button-click` and the four new events at their `.wav` paths (§5.5). Leave the other Spec 01 entries unchanged.
- Add the optional fade parameters to `playAmbience` and `stopAmbience` in `AudioManagerInterface`.

**Acceptance:**

- `Soundscape` and the four new `SfxEvent` values exist with the shapes in §5.3 and §5.5.
- `soundCatalog` is typed `Record<SfxEvent, string>`, so a missing entry fails `tsc`.
- The six Spec 02 catalog entries use the `.wav` paths in §5.5. All other Spec 01 entries are unchanged.
- All existing tests pass unchanged.

**Traces:** REQ-O04-06, REQ-O11-04 · **Est.** 20 min

### A2. Audio manager: crossfade, fades, fixes

**Depends on:** A1
**Files:** `src/core/audio/audioManager.ts`, `src/core/audio/audioManager.test.ts`

- Fix the `stopMusic` timeout so it stops the instance it captured, not whatever is playing when it fires.
- Implement the real `crossfade`: fade the old track out and the new one in at the same time, unload the old instance after the fade, use a plain fade-in when nothing is playing, and store the path as pending while locked.
- Add fade-in to `playAmbience` and fade-out to `stopAmbience`. The defaults of 0 keep Spec 01 behavior.
- Cache one SFX `Howl` per path.
- Make mute changes apply to fades in progress.

**Tests added:** crossfade volumes and old-instance unload; a `stopMusic` fade doesn't stop a newer track; ambience fade-in starts at 0; SFX instances are reused.

**Acceptance:**

- With Howler mocked, `crossfade(path, 1500)` calls `fade(current, 0, 1500)` on the old instance and `fade(0, musicVolume, 1500)` on the new one. The old instance is stopped and unloaded after 1500 ms of fake time.
- With no current track, `crossfade` produces only a fade-in. While locked, nothing plays and the path is applied on `unlock()`.
- A `stopMusic(1000)` followed by a new `playMusic` within 1000 ms leaves the new track playing.
- `playAmbience(path, 0, 1500)` creates the instance at volume 0 and fades it in. With no fade argument, behavior matches Spec 01.
- Two `playSfx` calls for the same event construct one `Howl`.
- `toggleMute()` during a fade sets the target volume of live instances to 0.
- The 6 existing audio manager tests and all new ones pass.

**Traces:** REQ-O04-04, §5.4 · **Est.** 60 min

### A3. Soundscape module and hook

**Depends on:** A2
**Files:** `src/core/audio/soundscape.ts`, `src/core/audio/soundscape.test.ts`, `src/hooks/useSoundscape.ts`, `src/core/audio/index.ts`, `src/hooks/index.ts`

- `setSoundscape` returns a claim token, leaves unchanged tracks alone, crossfades changed ones, and stores the soundscape as pending while locked.
- `releaseSoundscape(token)` is deferred and does nothing if a newer claim exists.
- `useSoundscape(soundscape, { active })`: claims on mount or when activated, releases on unmount.

**Tests:** the five soundscape cases in §10, including a StrictMode double mount.

**Acceptance:**

- Calling `setSoundscape` twice with the same music path doesn't create a second music instance.
- Changing one ambience path fades out only that channel; unchanged channels keep their instance.
- `releaseSoundscape(oldToken)` followed by a new claim in the same tick doesn't fade anything.
- `releaseSoundscape(latestToken)` with no new claim fades music and every ambience channel to silence.
- A component using `useSoundscape`, rendered inside `<StrictMode>`, keeps its soundscape playing after the dev double mount.
- A soundscape set while locked starts only after `unlock()`.
- `useSoundscape` with `active: false` claims nothing; switching it to `true` claims.

**Traces:** REQ-O04-05, REQ-O04-07, REQ-O07-04, §5.3 · **Est.** 50 min

### A4. `useAudio` update

**Depends on:** A2
**File:** `src/hooks/useAudio.ts`

- Pass the new optional fade arguments through to the manager.

**Acceptance:**

- `useAudio().playAmbience` and `stopAmbience` accept the optional fade argument and forward it to the manager.
- Every existing Spec 01 caller compiles without changes.
- All existing tests pass unchanged.

**Traces:** §5.4 · **Est.** 10 min

### A5. Progress: `hasSeenOpening`

**Depends on:** none
**Files:** `src/core/types/progress.ts`, `src/core/progress/progressStore.ts`, `src/core/progress/progressStore.test.ts`, `src/hooks/useProgress.ts`

- Add `hasSeenOpening` (default `false`) and `markOpeningSeen()`. `resetProgress()` clears it.
- Expose both through `useProgress`.

**Tests:**

- `markOpeningSeen` sets the flag.
- `resetProgress` clears it.
- A stored Spec 01 save without the field loads with `false`.
- **Reload persistence:** after `markOpeningSeen()`, the `nevermore-progress` localStorage entry contains `hasSeenOpening: true`. The store module is then reloaded from scratch (`vi.resetModules()` plus a fresh import, which simulates an application reload), and the new store instance reports `hasSeenOpening === true` with no further calls.

**Acceptance:**

- All four tests above pass.
- `useProgress()` returns `hasSeenOpening` and `markOpeningSeen`.
- The existing 5 progress store tests pass unchanged.

**Traces:** REQ-O06-03, REQ-O07-03, §5.6 · **Est.** 20 min

### A6. `Button` accepts a ref

**Depends on:** none
**Files:** `src/ui/Button/Button.tsx`, `src/ui/Button/Button.test.tsx`

- Add an optional `ref?: Ref<HTMLButtonElement>` prop, forwarded to the `<button>` (React 19 style).

**Acceptance:**

- A new test confirms that a `ref` passed to `Button` points at the rendered `<button>` element, and that calling `focus()` on it moves document focus to the button.
- Buttons rendered without a ref behave as before.
- The existing 4 Button tests pass unchanged.

**Traces:** REQ-O03-04, REQ-O06-01, §5.7 · **Est.** 15 min

### A7. `useSceneSequence` hook

**Depends on:** none
**Files:** `src/hooks/useSceneSequence.ts`, `src/hooks/useSceneSequence.test.ts`, `src/hooks/index.ts`

- Implement `phase`, `elapsedPhases`, `started`, `start`, `skipTo` and `goTo` (§5.1).
- Clear all timers on skip, on manual advance and on unmount.

**Tests (fake timers):** phases advance on time; `skipTo` marks earlier phases reached and cancels pending beats; no state updates after unmount.

**Acceptance:**

- Before `start()`, `phase` equals the initial phase and `started` is `false`.
- After `start()`, each beat's phase is reached exactly at its `at` time, and not 1 ms earlier.
- `skipTo(p)` sets `phase` to `p`, puts every earlier phase in `elapsedPhases`, and leaves no pending timers (`vi.getTimerCount() === 0`).
- `goTo(p)` changes phase immediately and cancels pending beats.
- After unmount, advancing fake time triggers no state updates or React warnings.

**Traces:** REQ-O03-01, REQ-O07-01, §5.1 · **Est.** 40 min

---

## Group B — Placeholder Audio (Day 3, afternoon)

### B1. Generator core

**Depends on:** none
**Files:** `scripts/generate-placeholder-audio.mjs`, `package.json` (scripts only)

- WAV writer: PCM 16-bit, mono, 22 050 Hz.
- Seeded PRNG (mulberry32), one-pole low-pass and high-pass filters, sine partials with decay, LFO, attack/release envelopes, equal-power loop crossfade, and peak normalization.
- Writes only missing files; `--force` regenerates everything.
- Add the `"audio:placeholders": "node scripts/generate-placeholder-audio.mjs"` script.

**Acceptance:**

- The script imports only `node:` built-in modules.
- A smoke run writes a test WAV whose header reads back as RIFF/WAVE, PCM format 1, 1 channel, 22 050 Hz, 16-bit, with a data size matching the sample count.
- Running without `--force` skips existing files and leaves their modification time unchanged. Running with `--force` rewrites them.
- The only `package.json` change is the added script. `dependencies`, `devDependencies` and `overrides` are byte-identical to before.

**Traces:** REQ-O11-02, §9.1 · **Est.** 60 min

### B2. Sound recipes and generation

**Depends on:** B1, A1
**Files:** the same script, plus the 11 generated WAVs under `public/audio/` (§9.2)

- Implement the 11 recipes with the target peaks in §9.2.
- Generate all files.

**Acceptance — automated WAV validation (Kiro runs and reports these):**

- All 11 files exist at the paths named in `soundCatalog.ts` and the scene audio configs.
- Each header is valid: RIFF/WAVE, PCM, mono, 22 050 Hz, 16-bit.
- Each duration matches §9.2 within ±1%.
- Each peak matches its §9.2 target within ±0.01, and no sample exceeds it.
- Thunder playback level (0.18 × 0.8 = 0.144) is below the music bed (0.30 × 0.7 = 0.21), per the §9.2 budget.
- **One-shots** (thunder, door, reveal, Morrow chime, click, flourish): the first and last 10 ms rise from and return to near zero (|sample| < 0.01 at the edges), which confirms the attack and release envelopes.
- **Loops** (ambience bed, rain, wind, hall music, hearth): the last and first samples differ by less than 0.02, and the RMS of the first and last 50 ms differ by less than 10%, which confirms the loop crossfade.
- Two `--force` runs produce byte-identical files (compared by SHA-256).

**Requires your review (not covered by automated checks):**

- **Listening pass:** no clicks, harsh sounds or audible loop seams, and nothing frightening for a 5-year-old. This stays open until you approve it. Storm sounds are reviewed at checkpoint D5, and the hall and Morrow sounds at checkpoint F4. Kiro will not report it as passed.

**Traces:** REQ-O04-01, REQ-O04-02, REQ-O04-03, REQ-O05-06, REQ-O11-03 · **Est.** 75 min

---

## Group C — Storm Scene Visuals (Day 4, morning)

### C1. New keyframes

**Depends on:** none
**File:** `src/styles/keyframes.css`

- Add `rain-fall` (linear, `translateY`), `fog-drift` (`translateX` ±6%, alternate) and `dust-float`.
- Use only `transform` and `opacity`.

**Acceptance:**

- The three keyframes exist, and each animates only `transform` and/or `opacity`.
- The Spec 01 `prefers-reduced-motion` rule in `global.css` applies to them without changes. It targets all elements, so a review confirms no override exists.
- `npm run build` exits 0.

**Traces:** REQ-O02-03, §6.3, §6.4 · **Est.** 15 min

### C2. Storm layer artwork

**Depends on:** none
**Files:** `src/assets/scenes/opening/` — `sky.svg`, `moon.svg`, `clouds-back.svg`, `clouds-front.svg`, `hill.svg`, `castle.svg`, `castle-windows.svg`, `castle-door-glow.svg`, `fog.svg`, `lantern.svg`

- Every layer uses the 1600×900 artboard with `preserveAspectRatio="xMidYMid slice"`, except the lantern, which is a standalone icon.
- Key art stays in the central safe area (x 500–1100).
- Use the Spec 01 palette. The castle is a friendly storybook castle: crooked whimsical roofs, a flag, arched windows and doors (§6.1).

**Acceptance:**

- All 10 files exist.
- Every layer except `lantern.svg` declares `viewBox="0 0 1600 900"` and `preserveAspectRatio="xMidYMid slice"`, so stacked layers align.
- The castle, windows, door glow and path sit within x 500–1100 and y 150–750.
- Colors come only from the Spec 01 palette (§6.1).
- No external references, scripts or embedded raster images.
- Total size under 150 KB.
- **Requires your review:** the artistic look of the castle and scene, at checkpoint D5.

**Traces:** REQ-O02-01, REQ-O02-02, REQ-O11-01 · **Est.** 120 min (the highest-value art task)

### C3. `StormBackdrop` component

**Depends on:** C1, C2, A7
**Files:** `src/scenes/Opening/components/StormBackdrop.tsx` (+ test)

- Stack the layers in the §6.1 order inside a world container with `role="img"` and the scene label.
- Layer images get `alt=""` and `aria-hidden`.
- Window flicker and moon glow use keyframe classes.
- Apply the per-layer approach scale with Framer Motion when the phase reaches `approach`; render the end state when it was skipped. Under reduced motion, replace the scaling with the 85% → 100% brightness fade.
- Render the door glow at the `doors` phase.

**Tests:** the accessible label is present and layers are hidden from screen readers; the door glow renders only from `doors` onward.

**Acceptance:**

- The world container has `role="img"` and the label in §6.8.
- Every layer `<img>` has `alt=""` and `aria-hidden="true"`.
- Layers render in the §6.1 order.
- The door glow is absent before `doors` and present from `doors` onward, including after a skip.
- With `useReducedMotion` mocked to `true`, no layer receives a scale animation and the brightness fade is used.
- With `approach` reached through a skip, the layers render at their end scale with no transition.

**Traces:** REQ-O02-01, REQ-O02-05, REQ-O08-01, REQ-O08-04, §6.1, §6.2 · **Est.** 60 min

### C4. `Rain` and `Fog` components

**Depends on:** C1
**Files:** `src/scenes/Opening/components/Rain.tsx`, `Fog.tsx` (+ tests)

- `Rain`: a seeded streak layout, count passed as a prop (default 48, capped at 60), with an optional clip area for the hall window.
- `Fog`: 3 bands with different speeds and opacities.
- Under reduced motion, `Rain` unmounts its streaks and renders a static rain-haze layer instead, and `Fog` is static.

**Tests:** the streak count respects the cap; the layout is identical across renders; the reduced-motion branch renders the haze, not the streaks.

**Acceptance:**

- `Rain` renders 48 streaks by default and exactly `count` when given. A `count` above 60 renders 60.
- Two renders produce identical streak positions, lengths, durations and delays.
- `Fog` renders exactly 3 bands, each with a different duration and opacity.
- With reduced motion, `Rain` renders no streaks and one haze element, and `Fog` bands have no animation class.
- Both components are hidden from screen readers (`aria-hidden="true"`).

**Traces:** REQ-O02-03, REQ-O08-01, REQ-O10-02, §6.3, §6.4 · **Est.** 45 min

### C5. Lightning and `useThunder`

**Depends on:** A1, A4
**Files:** `src/scenes/Opening/useThunder.ts`, `src/scenes/Opening/components/Lightning.tsx` (+ tests)

- Scheduler: first strike at 3.5 s, then every 9–14 s (seeded); thunder plays 0.8–1.6 s after each glow; one timer at a time; cleared on unmount.
- Normal motion: the 700 ms glow (opacity 0 → 0.35 → 0.12 → 0), never white.
- Reduced motion: thunder still plays; when it plays, a static storm-glow tint at 15% opacity switches on for 1.5 s and then off, with no tween (§6.5).

**Tests:** the `useThunder` cases in §10.

**Acceptance (fake timers):**

- The first glow happens at 3 500 ms.
- Across 120 s of fake time, every pair of consecutive strikes is at least 9 000 ms and at most 14 000 ms apart.
- `playSfx('opening.thunder-distant')` is called 800–1 600 ms after each glow.
- No more than one scheduler timer is pending at any time; none remain after unmount.
- The glow keyframes never reach an opacity above 0.35, and the glow color is `mist-blue-light`, not white.
- **Reduced motion:** thunder still plays. The static tint switches on at the moment of each thunder at exactly 15% opacity, with no transition or animation, and switches off 1 500 ms later. The animated glow never renders.
- **Muted:** the scheduler and visual cues still run.

**Traces:** REQ-O02-04, REQ-O04-02, REQ-O08-01, REQ-O09-01, §6.5 · **Est.** 50 min

---

## Group D — Storm Scene Flow (Day 4, afternoon)

### D1. Opening data

**Depends on:** A1, A7
**Files:** `src/scenes/Opening/openingSequence.ts`, `src/scenes/Opening/opening.audio.ts`, `openingSequence.test.ts`

- Beat timings and the Skip delay (§5.2).
- The storm soundscape: music `gothic-ambience.wav`; ambience `storm-rain.wav` and `wind-soft.wav`. Wind joins at `approach` on channel 1.

**Tests:** beats are in order; `ready` ≤ 12 000 ms; Skip appears at 2 000 ms.

**Acceptance:**

- `OPENING_BEATS` lists `storm`, `approach`, `doors`, `title`, `ready` at 0, 2 500, 6 500, 8 500 and 10 500 ms, in strictly increasing order.
- `ready` is ≤ 12 000 ms.
- `SKIP_AVAILABLE_AT_MS` is 2 000.
- The storm soundscape is a valid `Soundscape` whose paths exactly match the generated files from B2.
- No audio path appears outside `opening.audio.ts` and `soundCatalog.ts`.

**Traces:** REQ-O03-01, REQ-O03-02, REQ-O07-01, REQ-O11-04 · **Est.** 20 min

### D2. `EntryLantern`

**Depends on:** C2
**Files:** `src/scenes/Opening/components/EntryLantern.tsx` (+ test)

- A native `<button>`, 96×96 px, with `float` and `glow-pulse`, and the caption below it.
- Labels for first-time visitors ("Enter Nevermore" / "Tap the lantern to enter") and returning visitors ("Watch the story again" / "Tap the lantern to watch the story again").
- On activation: flare and fade out over 600 ms, then call `onEnter`.

**Tests:** activation by click, Enter and Space; the correct labels for each visitor type; the target is at least 56 px.

**Acceptance:**

- It renders a native `<button>` with the 96×96 px size classes (at least 56 px, REQ-O01-02).
- The accessible name and caption are "Enter Nevermore" / "Tap the lantern to enter" when `returning` is false, and "Watch the story again" / "Tap the lantern to watch the story again" when true.
- `onEnter` is called exactly once for each of click, Enter and Space, after the 600 ms flare (fake timers).
- A second activation during the flare doesn't call `onEnter` again.
- With reduced motion, the flare is opacity only and `onEnter` timing is unchanged.

**Traces:** REQ-O01-02, REQ-O01-03, REQ-O01-04, REQ-O07-05, §6.6 · **Est.** 40 min

### D3. `TitleReveal`

**Depends on:** A6
**Files:** `src/scenes/Opening/components/TitleReveal.tsx` (+ test)

- The vignette, then `<h1>` "NEVERMORE" with a glow, the subtitle, and the decorative crest.
- Framer Motion rise and fade; fade only under reduced motion; end state when skipped.

**Tests:** the heading and subtitle are real text; the crest is hidden from screen readers.

**Acceptance:**

- `getByRole('heading', { level: 1 })` has the text "NEVERMORE".
- The subtitle "The Curious Children's Society" is real text.
- The crest and vignette are `aria-hidden="true"`.
- With reduced motion, no `y` movement is applied; opacity only.
- With `skipped` true, the content renders at its final state with no entry animation.
- Text color is `parchment-light` on the `night-deep` vignette at 60% or more, which keeps contrast at or above 4.5:1, matching the Spec 01 contrast table.

**Traces:** REQ-O03-03, REQ-O08-03, §6.7 · **Est.** 40 min

### D4. `OpeningScene` and route wiring

**Depends on:** A3, A5, A6, B2, C3, C4, C5, D1, D2, D3
**Files:** `src/scenes/Opening/OpeningScene.tsx` (+ test), `src/scenes/Opening/index.ts`, `src/core/routing/routes.tsx`; **delete** `src/scenes/Opening/PlaceholderShell.tsx`

- Entry: `unlock()`, then claim the storm soundscape, then `sequence.start()`.
- Play the door sound at `doors` and the reveal chime at `title`.
- Show Skip (ghost `Button`, top right) from 2 s; it jumps to `ready` and makes sure the soundscape is playing.
- At `ready`, show "Enter the Society" and move focus to it; it navigates to `/intro`.
- Returning visitors also see "Continue to the Atlas", which navigates to `/atlas`.
- A polite live region announces the door beat and the title.
- `useThunder` runs from `storm` onward.

**Tests:** the `OpeningScene` cases in §10.

**Acceptance (rendered in a memory router, with Howler and Framer Motion mocked, using fake timers):**

- The lantern is the first focusable element in the scene.
- Activating it calls `unlock()` and claims the storm soundscape, in that order.
- Skip is absent at 1 999 ms and present at 2 000 ms.
- Activating Skip shows the title and "Enter the Society" with focus on the button, and the storm soundscape is claimed.
- Without Skip, `playSfx('opening.door-open')` fires at 6 500 ms and `playSfx('opening.title-reveal')` at 8 500 ms; "Enter the Society" appears with focus at 10 500 ms.
- "Enter the Society" navigates to `/intro`.
- With `hasSeenOpening` false, there is no "Continue to the Atlas". With it true, "Continue to the Atlas" is present and navigates to `/atlas`, and the lantern shows the replay label.
- The live region announces the door beat and the title.
- The full sequence completes with audio muted and with audio still locked.
- `/` renders `OpeningScene`; `PlaceholderShell.tsx` no longer exists and nothing imports it.

**Traces:** REQ-O01, REQ-O03, REQ-O04-01, REQ-O04-03, REQ-O07-01, REQ-O07-03, REQ-O07-05, REQ-O09-02, REQ-O12-01 · **Est.** 75 min

### D5. Review checkpoint 1: the storm scene

**Depends on:** D4

**Kiro's automated verification (run and reported with exit codes):**

- `npm test`, `npm run lint`, `npx tsc -b` and `npm run build`, each run separately.
- The test results for A1–D4, including muted completion, reduced-motion branches, keyboard activation, focus movement and Skip behavior, all from automated tests.
- B2's automated WAV validation results for the storm sounds.
- Confirmation that `package.json` dependencies are unchanged.
- The dev server started, with its URL given to you.

**Requires your review (Kiro can't see or hear the page):**

- **Visual:** the look of the castle, sky, fog, rain, lightning and title, and whether the approach feels smooth and atmospheric rather than excessive.
- **Audio:** a listening pass of the storm ambience, wind, rain, thunder, door sound, reveal chime and button click (B2's listening criterion for these sounds).
- **Reduced motion:** the scene with reduced motion emulated in your browser, including the static thunder cue.
- **Layout and device:** 360 px portrait and 1366 px landscape, and a real tablet if available.
- **Keyboard and muted:** a playthrough using only the keyboard, and one with sound muted.

**Acceptance:**

- All automated checks pass and are reported.
- The review items are listed as open, not passed.
- Work stops until you respond. Any visual or audio adjustments you request within the approved design are made before group E begins.

**Est.** 30 min plus review time

---

## Group E — Morrow and the Society Hall (Day 5, morning)

### E1. Morrow artwork and component

**Depends on:** C1
**Files:** `src/assets/characters/morrow.svg` (same path), `src/ui/Morrow/Morrow.tsx`, `src/ui/Morrow/index.ts`, `src/ui/index.ts` (+ test)

- Redraw Morrow per §3.1: a lavender-to-purple body, a white highlight, big eyes with sparkles, rosy cheeks, tiny arms and a curled tail.
- `Morrow` component moods: `idle` (float and glow), `speaking` (300 ms bob), `happy` (600 ms twirl). Under reduced motion, only an opacity pulse.

**Tests:** renders the image with `alt=""`; a mood change triggers the speaking animation in normal motion and the opacity form under reduced motion.

**Acceptance:**

- `morrow.svg` stays at the same path with the 80×160 viewBox, keeps `role="img"` and its `aria-label`, and uses the §3.1 colors (body `#B79CFF` → `#9B6DFF`, highlight `#EEF0F8`, eyes `#1C1424`).
- `Morrow` renders the image with `alt=""`.
- `mood="idle"` applies the float animation class.
- Changing to `speaking` triggers a scale animation of 1 → 1.06 → 1 over 300 ms, and `happy` a rotate/lift animation over 600 ms.
- With reduced motion, neither applies scale, rotation or movement; an opacity pulse is applied instead, and `idle` has no float class.
- **Requires your review:** Morrow's look (cute, mysterious, welcoming), at checkpoint F4.

**Traces:** REQ-O05-02, §3.1, §7.3 · **Est.** 60 min

### E2. Hall artwork and `SocietyHall`

**Depends on:** C1, C4
**Files:** `src/assets/scenes/intro/` — `hall-back.svg`, `hall-shelves.svg`, `hall-candles.svg`; `src/scenes/SocietyIntro/components/SocietyHall.tsx` (+ test)

- Stone arches, a tall window with the moon and rain, bookshelves, a globe, a telescope, portraits, candles and wall lanterns, on the 1600×900 artboard.
- Window rain uses `Rain` with 12 streaks clipped to the window. Candle flicker, warm light pools, and 12 dust motes.
- The scene container has `role="img"` and a label; the layers are hidden from screen readers.

**Acceptance:**

- All three SVGs declare `viewBox="0 0 1600 900"` and `preserveAspectRatio="xMidYMid slice"`.
- Colors come from the Spec 01 palette. No external references, scripts or raster images. Total under 150 KB.
- `SocietyHall` renders `role="img"` with a label, and its layer images and decorative elements are `aria-hidden="true"`.
- It renders `Rain` with `count={12}` clipped to the window area, the candle layer with the flicker class, and exactly 12 dust motes.
- With reduced motion, there are no rain streaks (haze instead), and the dust motes and light pools have no animation class.
- **Requires your review:** the hall's look, at checkpoint F4.

**Traces:** REQ-O05-01, REQ-O08-04, REQ-O11-01, §7.1 · **Est.** 90 min

### E3. Intro data

**Depends on:** A1, A7
**Files:** `src/scenes/SocietyIntro/morrowDialogue.ts`, `introSequence.ts`, `intro.audio.ts`, `morrowDialogue.test.ts`

- The five approved lines (§3.2), including "Stay curious. That's our explorer's motto!".
- The `arrive`, `morrow` and `dialogue` beats.
- The hall soundscape: music `society-hall.wav`, ambience `hearth-crackle.wav`.

**Tests:** 3–5 lines; every line is 15 words or fewer.

**Acceptance:**

- `morrowDialogue` contains exactly the five lines in design §3.2, word for word, in order, with speaker "Morrow".
- A test asserts there are 3–5 lines and each has 15 words or fewer.
- The intro beats are `arrive` at 0 ms, `morrow` at 800 ms and `dialogue` at 2 000 ms, in increasing order.
- The hall soundscape is a valid `Soundscape` whose paths match the files generated in B2.
- No audio path appears outside `intro.audio.ts` and `soundCatalog.ts`.

**Traces:** REQ-O05-03, REQ-O04-05, REQ-O11-04 · **Est.** 20 min

### E4. `SocietyIntroScene` and route wiring

**Depends on:** A3, A5, A6, E1, E2, E3, D5 (your checkpoint feedback)
**Files:** `src/scenes/SocietyIntro/SocietyIntroScene.tsx` (+ test), `src/scenes/SocietyIntro/index.ts`, `src/core/routing/routes.tsx`, `src/core/routing/RouteStubs.tsx` (remove `IntroStub`)

- Claim the hall soundscape on mount; this produces the crossfade from the storm.
- Morrow swirls in at `morrow`; the first line shows at `dialogue`.
- "Next" advances one line, plays the Morrow chime and sets the `speaking` mood. There is no timer.
- On the last line the button becomes "Begin Adventure" and receives focus.
- Skip (top right) jumps to the last line.
- "Begin Adventure": play the flourish, set the `happy` mood, call `markOpeningSeen()`, fade over 800 ms, navigate to `/atlas`.
- Responsive layout for landscape and portrait (§7.2).

**Tests:** the `SocietyIntroScene` cases in §10.

**Acceptance (rendered in a memory router, with Howler and Framer Motion mocked, using fake timers):**

- Mounting claims the hall soundscape.
- Morrow is present from 800 ms; the first line shows in the `DialogBox` live region at 2 000 ms.
- After 60 s of fake time with no input, the first line is still shown.
- Each "Next" shows the following line and calls `playSfx('character.morrow-speak')` once.
- On the fifth line the button reads "Begin Adventure" and has focus.
- Skip jumps directly to the fifth line with "Begin Adventure" focused.
- "Begin Adventure" calls `playSfx('ui.begin-adventure')`, sets `hasSeenOpening` to `true`, and navigates to `/atlas` after 800 ms.
- `/intro` renders `SocietyIntroScene`; `IntroStub` is removed and nothing references it. `AtlasStub` and `RealmStub` remain.
- The layout classes switch between landscape and portrait arrangements (§7.2).

**Traces:** REQ-O04-05, REQ-O05, REQ-O06, REQ-O07-02, REQ-O12-02 · **Est.** 75 min

**Group E additions (approved):** magical wisps, purple fireflies and the lantern-tap gathering were added to the storm scene during Group E review. They are documented as implemented in `design.md` §15 (task F1b).

---

## Group F — Polish and Verification (Day 5, afternoon)

### F1. Design-system documentation

**Depends on:** none
**File:** `.kiro/steering/design-system.md`

- Add the four updates in §12: fog and cloud drift duration, linear rain, Framer Motion for story beats, and the scene artboard rules.

**Acceptance:**

- `design-system.md` contains four new entries matching design §12, with these values:
  1. Fog and cloud drift may loop over 35–70 s, as an exception to the 2–8 s ambient range.
  2. Falling rain uses linear timing, as an exception to "never linear".
  3. Framer Motion may drive one-off story beats inside a scene; looping ambience stays in CSS.
  4. Scene artboards are 1600×900 with `xMidYMid slice`, and key art stays in the central safe area (x 500–1100, y 150–750).
- Each entry says which existing rule it adjusts, and no other existing rule is removed or changed.
- `child-safety.md`, `coding-standards.md`, `realm-authoring.md` and `dependency-policy.md` are unchanged.
- No source code is changed by this task, so the standard code checks aren't needed.

**Traces:** §12 · **Est.** 15 min

### F2. End-to-end polish pass

**Depends on:** E4

- Tune timings, easing, opacities and volume levels across both scenes as a single experience. This stays within the approved values, for example a door glow slightly warmer or a fog band slightly fainter.
- Confirm there is no gap of silence and no click between `/` and `/intro`, and that the hall sound fades out when moving to `/atlas`.
- Confirm a replay from the entry screen plays all of Morrow's lines.

**Acceptance:**

- Every adjustment stays within the values approved in `design.md` (beat times, the 12 s limit, peak budgets, opacity limits and the lightning rules), and each is listed in the F4 report.
- An automated test confirms the `/` → `/intro` transition is a crossfade with no moment where both music instances are stopped. A second confirms that `/intro` → `/atlas` releases the hall soundscape to silence.
- An automated test confirms a replay from the entry screen (with `hasSeenOpening` true) shows all five of Morrow's lines.
- Whether the transitions sound seamless to a listener is a review item for F4, not an automated pass.

**Traces:** REQ-O04-05, REQ-O04-07, REQ-O07-05, REQ-O10-01 · **Est.** 60 min

### F3. Full verification

**Depends on:** F2

- Run separately, capturing each exit code: `npm ci`, `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`.
- Confirm the 30 Spec 01 tests still pass, along with all new tests.
- Confirm `package.json` and `package-lock.json` have no dependency changes, only the one added script.

**Acceptance:**

- Each of the five commands exits with code 0, recorded from a separate run.
- The test report shows all 30 Spec 01 tests and all Spec 02 tests passing, with no skipped tests.
- In `package.json`, `dependencies`, `devDependencies`, `overrides` and `engines` are byte-identical to the frozen Spec 01 versions; the only change is the `audio:placeholders` script.
- In `package-lock.json`, resolved package versions are identical to the frozen lockfile.

**Traces:** REQ-O13-02 · **Est.** 20 min

### F4. Review checkpoint 2: the full opening

**Depends on:** F3

**Kiro's automated verification (run and reported with exit codes):**

- The F3 results: `npm ci`, `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`.
- The automated test results for every scenario in design §10, including the F2 transition and replay tests.
- B2's automated WAV validation results for all 11 files.
- The list of F2 adjustments, each within the approved values.
- The dev server started, with its URL given to you.

**Requires your review (Kiro can't see or hear the page):**

- **Visual:** Morrow (cute, mysterious, welcoming), the Society hall, and the whole flow `/` → `/intro` → `/atlas` as one storybook experience.
- **Audio:** a listening pass of the hall music, hearth crackle, Morrow's chime and the Begin Adventure flourish (B2's listening criterion for these sounds), plus whether the storm-to-hall crossfade and the fade-out to the Atlas sound seamless.
- **Returning visitor:** "Continue to the Atlas", and the full replay from the entry screen.
- **Reduced motion, muted and keyboard:** the full flow in each mode.
- **Layout and device:** 360 px portrait and 1366 px landscape, and a real tablet if available.

**Acceptance:**

- All automated checks pass and are reported.
- Review items, including any still open from D5, are listed as open, not passed.
- Spec 02 is complete only after you approve. Spec 03 is not started.

**Est.** 30 min plus review time

---

## Summary

| Group                       | Tasks        | Est.                       |
| --------------------------- | ------------ | -------------------------- |
| A — Core systems            | A1–A7        | 3 h 35 min                 |
| B — Placeholder audio       | B1–B2        | 2 h 15 min                 |
| C — Storm visuals           | C1–C5        | 4 h 50 min                 |
| D — Storm flow              | D1–D5        | 3 h 25 min                 |
| E — Morrow and the hall     | E1–E4        | 4 h 05 min                 |
| F — Polish and verification | F1–F4        | 2 h 05 min                 |
| **Total**                   | **27 tasks** | **about 20 h over 3 days** |

## Dependency overview

| Task | Depends on                             |
| ---- | -------------------------------------- |
| A1   | none                                   |
| A2   | A1                                     |
| A3   | A2                                     |
| A4   | A2                                     |
| A5   | none                                   |
| A6   | none                                   |
| A7   | none                                   |
| B1   | none                                   |
| B2   | B1, A1                                 |
| C1   | none                                   |
| C2   | none                                   |
| C3   | C1, C2, A7                             |
| C4   | C1                                     |
| C5   | A1, A4                                 |
| D1   | A1, A7                                 |
| D2   | C2                                     |
| D3   | A6                                     |
| D4   | A3, A5, A6, B2, C3, C4, C5, D1, D2, D3 |
| D5   | D4                                     |
| E1   | C1                                     |
| E2   | C1, C4                                 |
| E3   | A1, A7                                 |
| E4   | A3, A5, A6, E1, E2, E3, D5             |
| F1   | none                                   |
| F2   | E4                                     |
| F3   | F2                                     |
| F4   | F3                                     |

Tasks still run in the group order shown. The dependencies set the minimum order; they don't add parallel work.

## Note on manual checks

Some checks need a person: looking at the art, listening to the sounds, and trying the opening on a real tablet. I can run the automated checks, start the dev server, inspect generated files, and measure audio levels and loop seams. I can't hear audio or see the rendered page. Those items are marked **"Requires your review"** in B2, C2, E1, E2, F2, D5 and F4. They stay open until you approve them, and are never reported as passed by automated checks.
