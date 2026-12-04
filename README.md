# Nevermore: The Curious Children's Society

A gothic-fairytale educational adventure for children aged 5 to 8. Children explore six kingdoms on an enchanted map, solve puzzles, try small experiments, invent creatures and machines, and meet friendly guides along the way. It runs in the browser on a laptop or PC, with no accounts, no ads, no timers and no scores, and everything is saved on the device.

## Why I built Nevermore

My niece is about five. Like most children her age, she has noticed that screens are everywhere, and she has become more and more curious about phones. She wants to tap things, explore, and find out what's inside.

I didn't want her first experiences of the digital world to be endless scrolling, reels and short videos picked by an algorithm. Her curiosity seemed worth more than that.

So I started building an alternative: something she could play on my laptop or PC, at her own pace, where screen time goes into exploring, wondering and making things. I wanted it to feel like a storybook she could step into: a little spooky, but warm, with friendly guides and no timers, scores or ads.

That became Nevermore, a gothic-fairytale adventure where children explore six kingdoms, solve puzzles, try small experiments, invent creatures and machines, and meet characters who help them think about patterns, words, numbers, nature, colour and feelings.

Nevermore won't replace books, school or playing outside. I see it as one good option alongside them, and something I'm happy to sit beside her and play.

---

## Getting started

Requires Node.js `^20.9.0 || >=22.0.0` and npm 10 or later.

```
npm ci            # clean install from the lockfile
npm run dev       # start the Vite dev server
npm test          # run the test suite once
npm run lint      # ESLint
npm run build     # type-check (tsc -b), then build to dist/
npm run preview   # serve the production build locally
```

`npm run audio:placeholders` regenerates the placeholder sound files in `public/audio/`.

The dependency set is frozen. See [`DEPENDENCIES.md`](DEPENDENCIES.md) for exact versions, the reason for each `overrides` entry, the audit status and the latest verification results.

---

## Tech stack

All versions are pinned exactly in `package.json`.

| Area            | Packages                                                                                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI and language | React 19.1.0, React DOM 19.1.0, TypeScript 5.8.3 (strict mode)                                                                                              |
| Build           | Vite 6.4.6, @vitejs/plugin-react 4.5.2                                                                                                                      |
| Routing         | react-router-dom 7.18.5                                                                                                                                     |
| State           | Zustand 5.0.6 with the `persist` middleware                                                                                                                 |
| Animation       | framer-motion 12.23.6 (`motion-dom` and `motion-utils` pinned to the same version through `overrides`)                                                      |
| Audio           | Howler 2.2.4                                                                                                                                                |
| 3D              | three 0.187.0, used only for the Clockwork Crypt's first-entry cinematic                                                                                    |
| Styling         | Tailwind CSS 3.4.17, PostCSS 8.5.33, Autoprefixer 10.4.21                                                                                                   |
| Testing         | Vitest 3.2.4, @testing-library/react 16.3.0, @testing-library/dom 10.4.2, @testing-library/user-event 14.5.2, @testing-library/jest-dom 6.6.3, jsdom 26.1.0 |
| Linting         | ESLint 9.30.1, typescript-eslint 8.72.2 (`strictTypeChecked`), eslint-plugin-import 2.31.0, eslint-plugin-react 7.37.5, eslint-plugin-react-hooks 5.2.0     |

---

## Architecture

```
src/
  core/      audio, profiles (explorers), progress (Zustand store), realm engine, routing, tokens, types
  ui/        27 shared components (RealmShell, ParallaxStage, Morrow, PlacementBoard, LanternIcon, ...)
  scenes/    Opening (/), SocietyIntro (/intro), Atlas (/atlas), PlayerSelect (explorer selection)
  realms/    six self-contained kingdoms, one folder each
  hooks/     useAudio, useProgress, useSoundscape, useSceneSequence
  styles/    global.css, keyframes.css
public/
  audio/     placeholder music, ambience and sound effects
.kiro/
  specs/     requirements, design and tasks for each spec
  steering/  project rules applied to every task
```

- **Path aliases:** `@`, `@core`, `@ui`, `@realms` and `@assets` (in `vite.config.ts` and `vitest.config.ts`).
- **Code splitting:** the Atlas is lazy-loaded, so the opening never downloads Atlas code. Each realm is its own lazy chunk (`src/core/routing/realmLoaders.ts`). There are no manual chunks.
- **Realm isolation:** `eslint.realmZones.js` forbids a realm from importing another realm. Shared code may reach a realm only through its `realm.config.ts` or `scene.tsx`. `three` may be imported only inside `src/realms/ClockworkCrypt/entrance/`. A test (`crossRealm.lint.test.ts`) checks these lint zones.
- **Design tokens:** colours, spacing, type roles and z-index levels live in `src/core/tokens` and map to Tailwind classes.

---

## The player journey

1. **Opening storm (`/`).** The child taps a lantern, which starts a 10.5-second sequence (storm, approach, doors, title, ready).
   - The storm has 12 layers, including rain, three drifting fog bands, and soft lightning capped at 0.35 opacity.
   - Distant thunder follows each flash after 0.8 to 1.6 seconds.
   - Magic wisps and fireflies follow SVG paths.
   - A Skip button appears after 2 seconds. Returning players get a "Continue to the Atlas" button.
2. **Society intro (`/intro`).** Morrow, the Society's ghostly guide, speaks seven lines. The child moves on with "Next", and nothing advances on a timer.
3. **Who's exploring tonight?** Before the Atlas, the child picks their explorer lantern or lights a new one (see [Player profiles](#player-profiles)). The address stays `/atlas`.
4. **The Enchanted Atlas (`/atlas`).** One continuous illustrated world on a 2200 × 2200 artboard: a central castle with six kingdoms on a ring around it, joined by golden roads.
   - Zoom runs from 1× to 2.5× using buttons, the mouse wheel or `+`, `-` and `0`.
   - The arrow keys and dragging pan the map.
   - Kingdom markers are real buttons. Pointing at a marker or focusing it shows its details, and on touch screens the first tap shows details.
   - On phones, a list of kingdoms is shown as well.
   - All six kingdoms are open from the start, in any order.
5. **A kingdom (`/realm/:realmId`).** Unknown ids go back to the Atlas. Opening a kingdom's address directly asks for an explorer first.

---

## The six kingdoms

Each kingdom has a guide character and three activities.

| Kingdom                    | What children explore | Guide                   | Activities                                                                                                                                                                            |
| -------------------------- | --------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Whispering Wilds       | Logic and patterns    | Salem                   | **Lost Forest Paths:** continue a pattern of stones. **Firefly Sequence:** remember and repeat an order. **Ancient Tree's Riddles:** find the object that fits a description.         |
| The Midnight Athenaeum     | Early reading         | Professor Quill         | **Letter Hunt:** letter sounds. **Words Come Alive:** match a word to its picture. **Broken Storybook:** put story pages in order.                                                    |
| The Clockwork Crypt        | Early maths           | Tick-Tock               | **Repair the Gears:** counting. **Number Bridge:** the number line. **Balancing Machine:** making both sides equal.                                                                   |
| The Thornveil Conservatory | Nature and science    | Madame Wisteria Thorne  | **Grow the Moonflower:** what plants need. **Perfect Habitat:** matching creatures to homes. **Shadow Experiment:** light and shadow.                                                 |
| The Peculiar Atelier       | Creativity            | Barnaby Fizzwick        | **Impossible Invention:** build a machine and see what it does. **Peculiar Creature:** design a creature. **Colour Alchemy:** mix colours.                                            |
| The Hollow Hearth          | Feelings and kindness | Tobias, the lamplighter | **What Are They Feeling?:** read faces and situations. **Walk in Their Shoes:** see one moment from two points of view. **Kindness Choice:** try kind responses to everyday problems. |

### How a kingdom works

All six kingdoms run on one shared engine (`src/core/realm/`, `src/ui/RealmShell/`):

- **Realm data:** each realm describes itself as data, a `RealmConfig` plus a `RealmSceneSpec` listing its activities, guide, entrance, finale and environment.
- **`RealmShell`:** provides the camera, the on-screen controls, speech bubbles, a live announcer for screen readers, and three progress lanterns (dim, opened, lit) with no numbers.
- **Activity state machine:** `activityMachine.ts` is a pure reducer. Each activity moves through intro, playing, feedback, round complete and complete.
- **Rounds and difficulty:** each activity takes 4 rounds. A hidden difficulty tier (`adaptiveTier.ts`) rises after 2 rounds, or 3 if the child needed a lot of help. It never drops and is never shown.
- **Hint ladder:** in `hintLadder.ts`, "Try a different one" appears after the first try. The last step offers "Let's do this one together", which finishes the round, so no child is ever stuck.
- **Gentle feedback:** a test scans every realm's dialogue for banned words such as "wrong", "fail", "mistake" and "hurry", and for phrases that would give away how close the finale is (`feedbackCopy.ts`).
- **Restoration and finale:** each completed activity restores more of the kingdom. When the second activity is completed for the first time, a finale of up to 8 seconds plays once. It is captioned, and any press skips it.
- **Entrances:** every kingdom has its own entrance.
  - The Clockwork Crypt's first entry is a Three.js cinematic of a pocket watch opening into a gear portal. It loads in its own lazy chunk, can be skipped at once, falls back to a CSS version, and has a "watch the entrance again" control.
  - The Thornveil Conservatory, the Peculiar Atelier and the Hollow Hearth have CSS and SVG cinematics.
- **Saved creations:** the Peculiar Atelier saves up to 12 creatures and 12 inventions, as small recipes of part ids. A full shelf is never emptied silently: the child is told the shelf is full and their creation still works.

---

## Graphics, animation and audio

- **Art:**
  - Scenes are built from 95 SVG files and code-drawn SVG kits.
  - Depth comes from CSS 3D: `ParallaxStage`, `StageLayer`, `Cuboid` (at most 12 live at once) and `Extrusion`.
  - Characters show seven emotions plus calm through `ExpressionRig`.
  - Ambient particles are seeded and capped at 24 in a hub, 12 in an activity, 8 in lite mode and 0 in still mode.
- **Ambient motion:** about 50 CSS `@keyframes` in `src/styles/keyframes.css`, animating only `transform` and `opacity`. Framer Motion handles page transitions, one-off story moments and camera moves.
- **The Atlas sea:**
  - Drawn by a small WebGL renderer with no dependencies, capped at 1 million pixels and 24 frames per second.
  - It refuses software rendering, pauses when the page is hidden, and releases its context when the Atlas closes.
  - A CSS sea is always mounted underneath, so the map looks complete without WebGL.
- **Lite mode:** chosen automatically on devices with Save-Data, 2 GB of memory or less, or 2 CPU cores or fewer. A frame monitor also switches to it after sustained slow frames.
- **Audio:**
  - The Howler-based `audioManager` has a music channel, three ambience channels and a cached sound-effect channel.
  - The soundscape layer crossfades between scenes over 1.5 seconds.
  - Missing files play as silence.
  - Every sound has a visual counterpart, so the game is fully playable muted.

---

## Progress and saving

Progress lives in one Zustand store (`src/core/progress/progressStore.ts`), saved by the `persist` middleware. The store always holds the progress of the explorer who is playing. Each explorer has their own `localStorage` key, in the same format (see [Player profiles](#player-profiles)).

- **Per kingdom:** whether it has been visited (and when first), completed activities, activities discovered, rounds in progress, whether the finale has been seen, and whether the entrance cinematic has been seen.
- **Overall:** whether the opening has been seen, and the Atelier's saved creatures and inventions.
- **Safe loading:** a sanitising merge (`mergeProgress.ts`) means any saved data, old or damaged, loads as valid progress. Saves from earlier versions load unchanged, and damaged entries are dropped without errors.
- **Privacy:** nothing leaves the device. The source has no `fetch`, XHR, beacon or WebSocket calls, and no analytics or third-party scripts.

---

## Player profiles

Up to five children can share one laptop or PC (Spec 05). Each child is an "explorer" with a name or nickname, a lantern, and their own progress. There are no accounts, passwords, servers or multiplayer.

- **Choosing:** after the Opening and the Society intro, the selection screen appears in place of the Atlas. The child taps their card to carry on, or lights a new lantern.
- **Lanterns:** six drawn lanterns, each with its own colour **and** emblem (crescent moon, star, raindrop, leaf, old key, feather), so a child who can't read yet can still find their card. No two explorers share a lantern.
- **Names:** the field asks for "Your name or a nickname". Names are 1 to 20 characters (letters from any language, digits, spaces, hyphens and apostrophes) and are unique on the device, ignoring case.
- **Full:** when all five explorers exist, the "New explorer" card is replaced by "All five lanterns are lit! Every explorer seat is taken. A grown-up can make room."
- **Switching:** a small lantern button on the Atlas ("Change explorer") returns to the selection screen. Going back to the Opening or the intro also ends the current explorer's turn.
- **Kept separate:** visits, completed activities, rounds in progress, finales, entrance cinematics and Atelier creations (12 of each kind per explorer) never mix between explorers. Progress isn't written while nobody is chosen or while a switch is loading, so a slow load or a fast double tap can't save one child's progress into another child's save.

### Where it is stored

| Key                        | Storage        | Contents                                                                                               |
| -------------------------- | -------------- | ------------------------------------------------------------------------------------------------------ |
| `nevermore-profiles`       | localStorage   | The explorer list: id, name, lantern, storage key, created and last-played times                       |
| `nevermore-progress`       | localStorage   | The progress of the explorer who owns the original save, in the same format as before profiles existed |
| `nevermore-progress:<id>`  | localStorage   | Each other explorer's progress, in the same format                                                     |
| `<key>:unreadable`         | localStorage   | A copy of a save that could not be read, kept aside before it can be overwritten                       |
| `nevermore-active-profile` | sessionStorage | The explorer chosen in this browser tab. It ends when the tab closes                                   |

### Existing saves and rollback

- **Migration:** a device that already has progress shows "We found an adventure already saved here!" and asks for that explorer's name. Naming them makes them the owner of `nevermore-progress`. The save is not copied, rewritten or deleted.
- **Damaged saves** load as empty instead of failing, and their text is kept under `<key>:unreadable`.
- **Rollback:** an older build of Nevermore still finds the first explorer's progress under `nevermore-progress`. It can't see the other explorers' saves, but it doesn't delete them either.

### Removing an explorer

A "For grown-ups" button asks a multiplication question (two numbers from 6 to 9) before any "Remove explorer" button appears. Removal then needs a confirmation that names the explorer, and it erases only that explorer's record and saves.

The question has no time limit. It keeps young children from removing someone by accident, but it isn't a security control: any adult or older child can answer it.

---

## Accessibility and responsive design

WCAG 2.1 AA is treated as a requirement.

- **Screen readers:** the page sets `lang="en"`, and a polite live region (`LiveAnnouncer`) announces changes. The Atlas has a single `h1` and lists the six kingdoms.
- **Focus:** every interactive element shows a visible 3 px focus ring.
- **Touch targets:** every interactive element is at least 44 × 44 px, and tests check this.
- **Contrast:** contrast checks run as tests (`contrast.ts`). Atlas panel text measured at least 16.7:1.
- **Reduced motion:** `prefers-reduced-motion` and an in-game "Still scene" option both reduce motion.
  - Animation is replaced with fades.
  - The sea is drawn as one still frame.
  - The Three.js cinematic is skipped.
- **Dragging without a mouse:** `PlacementBoard` supports drag, tap-then-tap and keyboard placement through the same logic.
- **Screen sizes:** desktop and laptop are the primary platform, and phones get a responsive layout. Realm scenes are tested at laptop, phone-landscape and phone-portrait sizes.
- **Atlas audit:** the accessibility audit (`.kiro/specs/03-enchanted-atlas/audit.md`, headless Edge) passed tab order, forced colours and 200% zoom.

---

## Testing, build and performance

- **Tests:** 133 test files sit next to the code they test, using Vitest with jsdom. Howler and Framer Motion are mocked in tests.
- **Latest full test run (4 December 2026):** 2,714 tests. **2,710 passed and 4 failed.**
  - Three of the failing files (`realmRoute.test.tsx`, `routes.test.tsx`, `AtlasScene.test.tsx`) hit 5-second timeouts under the full parallel run. They passed when re-run on their own.
  - `src/scenes/Atlas/atlasAssets.test.ts` fails every time on the development machine. Its `import.meta.glob` paths don't resolve, which looks like a drive-letter case problem in the Windows environment. It is not fixed yet.
- **Lint and types:** `npm run lint` reports 0 errors and 10 warnings (`react-refresh/only-export-components` in Clockwork Crypt files). `npx tsc -b` reports no errors.
- **Build:** `npm run build` succeeds: about 1,010 modules in about 9 seconds.
  - Vite prints its 500 kB chunk-size warning for the main `index` chunk, which is **516 kB (164 kB gzip)**.
  - The lazy Three.js chunk (`player`, 600 kB, 154 kB gzip) is also over that size. It loads only for the Clockwork Crypt cinematic.
  - Each of the six realm chunks is 55 to 87 kB.
  - The largest single asset is Morrow's artwork, `morrow-transparent.png`, at 1.8 MB.
- **Measured Atlas performance** (`.kiro/specs/03-enchanted-atlas/perf-report.md`, one Windows PC, headless Edge):
  - first paint 188 ms
  - median idle frame 7.0 ms
  - Atlas chunk 22.9 kB gzip
  - 47 SVGs totalling 345 kB

  Real-device measurements have not been made yet.

---

## How Kiro was used

Nevermore was built spec by spec with [Kiro](https://kiro.dev).

- **Specs:** each spec in `.kiro/specs/` has a `requirements.md` (EARS-style requirements with IDs such as `REQ-A05-02`), a `design.md` and a `tasks.md`.
  - **01 Foundation:** stack, design tokens, progress store, audio manager, routing.
  - **02 Opening Experience:** the storm opening and the Society intro.
  - **03 Enchanted Atlas:** the world map.
  - **04 Playable Realms:** the shared realm engine and all six kingdoms.
  - **05 Player Profiles:** up to five local explorers, each with separate progress.
- **Approval before code:** each design listed numbered approval points. Changes after approval were recorded as numbered amendments (for example A1, A8 and PA1).
- **Task breakdown:** each task in `tasks.md` lists its dependencies, the files it may change, its acceptance criteria, an estimate and the requirements it traces to.
- **Steering:** rules in `.kiro/steering/` apply to every task. They cover child safety, coding standards, the design system, how to author a realm, and a frozen dependency policy. Approved design changes were written back into these files.
- **Verification:**
  - Every code task ended with `npm test`, `npm run lint`, `npx tsc -b` and a check that protected files were untouched (`.verify/spec0X-protected-check.mjs`).
  - Review checkpoints stop the work for a person to review. Checks that need a person (art, sound, screen readers, real devices) are never reported as passed by automation.
  - Spec 03 also produced an accessibility audit (`audit.md`), a performance report (`perf-report.md`) and an as-built record of 24 deviations from the design (`as-built.md`).

---

## Not yet finished

These items are open. They are listed so nothing here is mistaken for done.

- **Fonts:** the intended fonts (Cinzel Decorative, Lora and Nunito) are not added yet. `public/fonts/` is empty and the `@font-face` rules are commented out, so system fallback fonts are used.
- **Audio:**
  - The 54 `.wav` files in `public/audio/` are generated placeholders, not final sound.
  - The Hollow Hearth has no audio files yet.
  - Seven sound catalogue entries point at files that don't exist, and these play as silence.
- **Volume controls:** `AudioControls` is a single mute button. The design calls for separate music, ambience and sound-effect controls. The audio manager supports them, but there is no UI for them yet.
- **Painted art:** no painted WebP scene layers exist yet. The Clockwork Crypt's painted-layer slots fall back to SVG placeholders, and the Whispering Wilds and Midnight Athenaeum use placeholder SVG kits.
- **Reviews not yet done:**
  - educator review of the learning content for all kingdoms
  - testing with a real screen reader (NVDA or Narrator), including the explorer selection screen
  - testing on a physical touch device and in Firefox, including the explorer selection screen
  - real-device performance measurement
- **Spec 04 close-out:** the final integration and verification phase (Phase 8) has no completion record. Several phase checkpoints are still waiting for review.
- **Tests:** `atlasAssets.test.ts` fails on the development machine (see above), and three route and Atlas test files time out under the full parallel run.
- **Spec records:** some `tasks.md` status headers are out of date. For example, Spec 01 still reads "Draft, Awaiting Approval" although it is implemented.
- **Player profiles (Spec 05):** built and tested automatically. It waits for the owner's final sign-off, and for the human checks above.
  - A brand-new explorer chosen later in the same page session doesn't see Morrow's first-visit welcome on the Atlas until the page is reloaded. The welcome is remembered once per page.
  - Two open tabs each keep their own chosen explorer, and the explorer list doesn't update live between tabs.

---

## Child safety principles

- No ads, purchases, chat, external links or open-ended AI conversation.
- No timers, leaderboards or failure penalties.
- No jump scares or frightening imagery: the gothic look stays warm and friendly.
- Gentle sounds only, with nothing sudden or loud.
- No personal data leaves the device.

The full rules are in `.kiro/steering/child-safety.md`.
