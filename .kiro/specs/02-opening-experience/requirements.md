# Spec 02 — Opening Experience: Requirements

## Nevermore: The Curious Children's Society

**Version:** 1.1
**Status:** Approved
**Depends on:** Spec 01 Foundation (complete, environment frozen)
**Routes covered:** `/` (Opening) and `/intro` (Society Introduction)

---

## Background

The opening is the child's first minute in Nevermore. It replaces the Spec 01 placeholder shell at `/` and the `/intro` stub. The child approaches a gothic castle on a stormy night, discovers the Curious Children's Society, meets Morrow, and chooses to begin the adventure.

The experience should feel like opening a magical storybook. It must stay warm and curious, never frightening, for children aged 5–8. Many children in this range can't read yet, so the sequence must work through pictures, motion and sound, with text kept short.

All work uses the frozen Spec 01 stack and the existing shared systems: `Button`, `DialogBox`, `Transition`, `AudioControls`, `audioManager`, `useAudio`, `useProgress`, design tokens and keyframes. No dependencies may be added or changed (see `DEPENDENCIES.md`).

---

## Experience Flow

```
/  The Storm
   1. Night scene: rain, drifting fog, a castle on a hill with glowing windows
   2. Prompt: "Tap the lantern to enter"  (first tap unlocks audio)
   3. Storm ambience fades in; the view drifts toward the castle
   4. The castle doors open with warm light
   5. Title reveal: NEVERMORE — The Curious Children's Society
   6. Button: "Enter the Society"  →  /intro

/intro  Meet Morrow
   7. Candlelit Society hall; Morrow floats into view
   8. Morrow greets the child in a few short lines (tap to continue)
   9. Button: "Begin Adventure"  →  /atlas  (Spec 03 stub for now)
```

---

## Requirements

Requirements use EARS notation and are numbered `REQ-O<group>-<item>`.

### REQ-O01 — Entry and Audio Unlock

**REQ-O01-01**
When the child opens `/`, the system SHALL show the storm scene within 1 second on a mid-range tablet, with no blank or white screen in between.

**REQ-O01-02**
While audio is locked, the system SHALL show a single, clearly highlighted entry interaction ("Tap the lantern to enter") with a touch target of at least 56×56 CSS px.

**REQ-O01-03**
When the child activates the entry interaction by tap, click, Enter or Space, the system SHALL unlock audio through `audioManager.unlock()` and start the opening sequence.

**REQ-O01-04**
The entry interaction SHALL have an accessible name and SHALL be the first focusable element on the page.

---

### REQ-O02 — Storm Scene Visuals

**REQ-O02-01**
The storm scene SHALL show a night sky, a moon partly behind clouds, a castle silhouette on a hill with warm glowing windows, falling rain, and drifting fog, using the Spec 01 palette (night, moon-purple, lantern-amber, mist-blue).

**REQ-O02-02**
The scene SHALL be built as layered SVG, so the sky, castle, rain and fog layers can each be replaced with final illustrations without changing scene logic.

**REQ-O02-03**
Ambient effects (rain, fog drift, window flicker, moon glow) SHALL use the Spec 01 CSS keyframes or new CSS keyframes that animate only `transform` and `opacity`.

**REQ-O02-04**
Lightning SHALL be shown as a soft, low-contrast brightening of the sky behind the clouds. It SHALL NOT be a full-screen white flash, and it SHALL NOT flash more than 3 times in any 1-second period (WCAG 2.1 SC 2.3.1).

**REQ-O02-05**
The scene SHALL fill the viewport in portrait and landscape, from 360 px wide phones to 1366 px wide tablets and desktops, without distorting the artwork or hiding the interactive controls.

---

### REQ-O03 — Opening Sequence and Title Reveal

**REQ-O03-01**
When the opening sequence starts, the system SHALL play these beats in order: storm ambience begins, the view drifts toward the castle, the castle doors open with warm light, and the title appears.

**REQ-O03-02**
The time from the entry tap to the "Enter the Society" button becoming available SHALL be no more than 12 seconds.

**REQ-O03-03**
The title reveal SHALL show the Nevermore logotype and the subtitle "The Curious Children's Society". The title SHALL be readable text for screen readers, not only an image.

**REQ-O03-04**
When the title reveal completes, the system SHALL show an "Enter the Society" button using the shared `Button` component, and SHALL move keyboard focus to it.

**REQ-O03-05**
When the child activates "Enter the Society", the system SHALL navigate to `/intro`.

---

### REQ-O04 — Opening Audio

**REQ-O04-01**
When the opening sequence starts, the system SHALL fade in a storm ambience made of a soft rain or wind loop and a mysterious gothic ambience bed, using the existing music and ambience channels.

**REQ-O04-02**
Thunder SHALL be distant and rolling, SHALL play no more than once every 8 seconds, and SHALL peak no louder than the ambience bed. No sound SHALL start abruptly at high volume.

**REQ-O04-03**
When the doors open, the system SHALL play a gentle door or chime sound effect. When the title appears, it SHALL play a soft magical reveal sound.

**REQ-O04-04**
The audio manager's `crossfade()` SHALL be completed in this spec, as deferred by Spec 01 REQ-F07-04. It SHALL fade the current music track out and the new track in at the same time over the given duration (default 1500 ms), then unload the old track.

**REQ-O04-05**
When the child moves from `/` to `/intro`, the system SHALL crossfade from the storm ambience to a warm, calmer Society hall ambience, with no gap of silence and no audible click.

**REQ-O04-06**
New sound effects SHALL be added as named `SfxEvent` values in `soundCatalog.ts`. Components SHALL NOT reference audio file paths directly.

**REQ-O04-07**
When the child leaves the opening routes, or the route component unmounts, the system SHALL stop or crossfade out any opening-only audio, so storm sounds never carry into later scenes.

---

### REQ-O05 — Meet Morrow (`/intro`)

**REQ-O05-01**
The `/intro` scene SHALL show a candlelit Society hall (bookshelves, arched windows, warm lantern light) in the same layered-SVG style as the storm scene.

**REQ-O05-02**
Morrow SHALL be shown as a small, friendly, purple-tinted ghost with white highlights and purple accents, large gentle eyes and a smile. Morrow SHALL look cute, a little mysterious and welcoming, and SHALL float gently while on screen. The Spec 01 placeholder `morrow.svg` SHALL be updated to this look at the same file path.

**REQ-O05-03**
Morrow SHALL greet the child through the shared `DialogBox` component, in 3 to 5 short lines. Each line SHALL be 15 words or fewer and use vocabulary suitable for age 5.

**REQ-O05-04**
The child SHALL advance Morrow's lines by tapping a clearly labelled "Next" control. Lines SHALL NOT advance automatically on a timer.

**REQ-O05-05**
Each new line SHALL be announced to screen readers through the `DialogBox` live region.

**REQ-O05-06**
When Morrow speaks a line, the system SHALL play a soft, non-verbal "Morrow" sound cue (for example a gentle chime or hum). No recorded voice is required in this spec.

---

### REQ-O06 — Begin Adventure

**REQ-O06-01**
After Morrow's last line, the system SHALL show a "Begin Adventure" button using the shared `Button` component (primary variant, at least 56 px tall), and SHALL move keyboard focus to it.

**REQ-O06-02**
When the child activates "Begin Adventure", the system SHALL play a celebratory but gentle sound, mark the opening as seen in the progress store, and navigate to `/atlas`.

**REQ-O06-03**
The progress store SHALL gain a persisted `hasSeenOpening` boolean (default `false`) and a `markOpeningSeen()` action. `resetProgress()` SHALL reset it to `false`.

---

### REQ-O07 — Skip and Returning Visitors

**REQ-O07-01**
From 2 seconds after the entry tap, the opening sequence on `/` SHALL show a visible "Skip" control. Activating it SHALL jump straight to the title reveal with the "Enter the Society" button.

**REQ-O07-02**
On `/intro`, a visible "Skip" control SHALL jump to Morrow's last line and the "Begin Adventure" button.

**REQ-O07-03**
When `hasSeenOpening` is `true`, the entry screen on `/` SHALL also offer a "Continue to the Atlas" button that navigates to `/atlas`, alongside the normal entry interaction.

**REQ-O07-04**
Skipping SHALL NOT break audio: the correct ambience for the destination beat SHALL be playing after a skip.

**REQ-O07-05**
When `hasSeenOpening` is `true`, the entry screen on `/` SHALL also offer a clearly labelled way to replay the full opening. Replaying SHALL run the complete sequence on `/` and `/intro`, including all of Morrow's lines.

---

### REQ-O08 — Accessibility, Motion and Safety

**REQ-O08-01**
When `prefers-reduced-motion: reduce` is set, the system SHALL replace the drift toward the castle, rain motion, fog drift and lightning with static or opacity-only states. The full story SHALL still be shown, in the same order.

**REQ-O08-02**
All controls on both routes SHALL be reachable and operable by keyboard alone, in a logical order, with the Spec 01 focus ring visible.

**REQ-O08-03**
All text SHALL meet WCAG 2.1 AA contrast against whatever is behind it at that moment, including during lightning.

**REQ-O08-04**
Decorative SVG layers SHALL be hidden from screen readers (`aria-hidden="true"`). Each scene SHALL have one accessible description of what is happening (for example "A castle on a hill on a stormy night").

**REQ-O08-05**
The opening SHALL contain no jump scares, no sudden loud sounds, no threatening characters, no countdowns and no time limits, as required by `child-safety.md`.

---

### REQ-O09 — Playable Without Sound

**REQ-O09-01**
Every story beat that uses sound SHALL also have a visual cue (for example the doors glowing when the door sound plays), so the opening makes sense with sound muted.

**REQ-O09-02**
The opening SHALL be fully completable while muted through `AudioControls`, and while the browser blocks audio.

**REQ-O09-03**
`AudioControls` SHALL remain visible and usable throughout both routes.

---

### REQ-O10 — Performance

**REQ-O10-01**
The opening SHALL keep animation smooth (target 60 fps, no frame longer than 50 ms during the sequence) on a mid-range tablet.

**REQ-O10-02**
Rain and fog SHALL use a bounded number of animated elements (no more than 60 rain streaks and 4 fog layers), and SHALL NOT trigger layout on each frame.

**REQ-O10-03**
Opening audio files SHALL load without blocking the first render of the storm scene.

---

### REQ-O11 — Placeholder Assets

**REQ-O11-01**
Scene artwork (sky, moon, clouds, castle, hill, doors, hall interior) SHALL be placeholder SVG that communicates the intended look, organized under `src/assets/scenes/opening/` and `src/assets/scenes/intro/`, replaceable at the same paths.

**REQ-O11-02**
Placeholder audio SHALL be generated as WAV files by a dependency-free Node script in `scripts/`, using only Node built-in modules. The script SHALL be deterministic: running it twice produces identical files.

**REQ-O11-03**
All placeholder audio SHALL follow the audio safety rules in `child-safety.md`: soft, no sharp transients, seamless loops.

**REQ-O11-04**
Replacing a placeholder audio file with a final file at the same path and name SHALL require no code change. Audio file paths SHALL live only in data files (`soundCatalog.ts` and the scene audio configs), so a change of file format changes data entries only, never scene or audio-manager logic.

---

### REQ-O12 — Removal of Spec 01 Placeholders

**REQ-O12-01**
`PlaceholderShell` at `/` SHALL be removed and replaced by the Opening scene.

**REQ-O12-02**
`IntroStub` SHALL be removed and replaced by the Society Introduction scene. `AtlasStub` and `RealmStub` SHALL remain until Specs 03 and 04.

---

### REQ-O13 — Testing

**REQ-O13-01**
Automated tests SHALL cover: the entry interaction unlocks audio and starts the sequence; Skip jumps to the title reveal; "Enter the Society" navigates to `/intro`; Morrow's lines advance only on "Next"; "Begin Adventure" marks the opening seen and navigates to `/atlas`; the returning-visitor button appears only when `hasSeenOpening` is `true`; and the `crossfade()` volume behavior.

**REQ-O13-02**
All 30 existing Spec 01 tests SHALL continue to pass, and `npm test`, `npm run lint`, `npx tsc -b` and `npm run build` SHALL each exit with code 0.

---

## Out of Scope

- The Enchanted Atlas map (Spec 03). "Begin Adventure" leads to the existing `/atlas` stub.
- Realm scenes (Spec 04 onward).
- Recorded voice-over for Morrow.
- Final illustrated artwork and final mastered audio.
- A settings screen or separate music / ambience / SFX sliders.
- Any dependency change.

---

## Approved Decisions

1. **Placeholder audio: Option A.** A dependency-free Node script generates simple WAV ambience and sound effect files (REQ-O11-02). Final files can replace them later without changing application code (REQ-O11-04).
2. **Morrow's look:** a small, friendly, purple-tinted ghost with white highlights and purple accents; cute, mysterious and welcoming (REQ-O05-02).
3. **Returning visitors:** keep "Continue to the Atlas" (REQ-O07-03) and add an option to replay the opening (REQ-O07-05).
4. **Morrow's lines:** drafted in the design document for review. Short, charming, child-friendly and memorable, with a little mystery and personality.

Additional constraints from the approval: keep the gothic atmosphere; keep animation smooth and atmospheric, not excessive; the experience must work with sound muted and with reduced motion enabled; no new dependencies and no scope expansion.
