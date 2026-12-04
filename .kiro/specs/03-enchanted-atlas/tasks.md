# Spec 03 — Enchanted Atlas: Tasks

## Nevermore: The Curious Children's Society

**Version:** 1.1
**Status:** Implemented. All essential checks pass (G2). Deviations are recorded in `as-built.md`; performance and accessibility results in `perf-report.md` and `audit.md`. Still open for the owner: real-device performance, a real screen-reader walk-through, a physical touch device, and review of the "You'll learn" copy. Task F1's QA overlay was deferred.
**Implements:** `requirements.md` v0.6 and `design.md` v0.3 (platform priorities updated)

**Revision 1.1:** Platform priorities. **Primary:** desktop and laptop (Windows and standard PC and laptop screen sizes). **Secondary:** phones, as a usable responsive layout. **Not required:** tablet optimisation, tablet testing or tablet performance guarantees. All tablet criteria and device classes are removed from the tasks. One task is added (E6, desktop and laptop polish), and A2, E1, E3, F1, F2 and G1 are adjusted. No feature, art layer or phone behaviour was removed. Effort goes from 38 to about 40 hours.

---

## Plan

Total effort is about **40 hours** (roughly five working days). Work is ordered so each group depends only on earlier ones, and three review checkpoints stop the work for your review.

| Group | What it delivers                                                          | Effort | Checkpoint                                         |
| ----- | ------------------------------------------------------------------------- | ------ | -------------------------------------------------- |
| A     | Data, math, state, audio files, keyframes, and the `/atlas` route shell   | 6.5 h  | —                                                  |
| B     | All placeholder art, plus the art and budget checking script              | 11 h   | **Review checkpoint 1:** art contact sheet, sounds |
| C     | Camera, world layers and screen frame                                     | 4 h    | —                                                  |
| D     | The sea: CSS sea, WebGL sea, frame monitor                                | 3.5 h  | —                                                  |
| E     | Markers, panel, Morrow and welcome, map tools, full scene, desktop polish | 9.5 h  | **Review checkpoint 2:** the running Atlas         |
| F     | QA overlay, size budgets, performance measurement                         | 2.5 h  | —                                                  |
| G     | Accessibility and safety audit, full verification, close-out              | 3 h    | **Review checkpoint 3:** final sign-off            |

**Rules for every task**

- **No dependency changes.** `package.json`, `package-lock.json` and `DEPENDENCIES.md` are not touched. Not even the `scripts` section. New scripts are run with `node scripts/<name>.mjs`.
- **Standard check.** Each code task ends with `npm test`, `npm run lint` and `npx tsc -b` passing, plus the protected-files check (task A0). Each command is run on its own and its exit code checked. This standard check is part of every code task's acceptance criteria and is not repeated below.
- **Platform priorities.** Every pass or fail gate is decided on desktop and laptop (Windows, Chrome and Edge first, then Firefox). Phones get a usability check only. Tablets are not tested, measured or gated.
- **Existing tests are never edited.** All Spec 01 and Spec 02 tests keep passing unchanged. New behaviour gets new test files.
- **The Opening Experience is untouched** (`src/scenes/Opening/**`, `src/scenes/SocietyIntro/**`).
- A task starts only when every task it depends on is complete. A task is complete only when all its acceptance criteria are met.
- Checks that need a person (looking at art, listening to sounds, real devices, a screen reader) are never reported as passed by automated checks. They are marked **Requires your review** and stay open until you approve them.
- Tests mock Howler, `ResizeObserver`, `matchMedia`, `requestAnimationFrame` and `HTMLCanvasElement.getContext`. No real audio, network or GPU is used in tests.
- Components follow `coding-standards.md`: named exports, `<Name>Props`, strict types, barrel imports, import order, no `any`, files near 150 lines or less, `// Spec N:` for deferred work and no `TODO`.

**Files these tasks may change** (anything else is a defect):

| Existing file                            | Allowed change                                             |
| ---------------------------------------- | ---------------------------------------------------------- |
| `src/core/routing/routes.tsx`            | The `/atlas` element, its imports and the comment above it |
| `src/core/routing/RouteStubs.tsx`        | A comment on `AtlasStub` only                              |
| `src/core/audio/soundCatalog.ts`         | `ui.realm-select` and `ui.realm-enter` paths               |
| `src/scenes/Atlas/index.ts`              | Replaced by the real barrel                                |
| `src/styles/keyframes.css`               | New keyframes and classes appended                         |
| `scripts/generate-placeholder-audio.mjs` | Five new recipes appended                                  |

New files go only under `src/scenes/Atlas/`, `src/assets/scenes/atlas/`, `public/audio/atlas/`, `public/audio/sfx/ui/realm-*.wav`, `src/core/routing/` (`AtlasLoading.tsx`, `routes.test.tsx`), `scripts/check-atlas-budget.mjs`, and `.kiro/specs/03-enchanted-atlas/`. Scratch files go in `.verify/`.

Traceability: `REQ-` codes refer to `requirements.md`; `§` numbers refer to `design.md`.

---

## Group A — Foundations (data, math, state, audio, route shell)

### A0. Baseline and protection snapshot

**Depends on:** none
**Files:** scratch only: `.verify/spec03-baseline.json`, `.verify/spec03-protected-check.mjs`

- Run `npm test`, `npm run lint`, `npx tsc -b` and `npm run build` (each separately) and record the results: test count, file count, main JS size and gzip size.
- Record the SHA-256 of every existing file under `src/`, `public/`, `scripts/`, and the root config files, `package.json`, `package-lock.json` and `DEPENDENCIES.md`.
- Write `spec03-protected-check.mjs`: it re-hashes the tree, then fails if any file outside the allowed list above (and the new-file locations) was changed or removed, and prints what changed.

**Acceptance:**

- The baseline file lists test count, build sizes and hashes.
- The check exits 0 on the untouched tree.
- A self-test on a temporary copy of the tree shows the check exits non-zero when a protected file is edited. The real tree is not modified for this test.
- The baseline matches `DEPENDENCIES.md` for the main bundle (about 446 kB JS) or any difference is noted.

**Traces:** REQ-A01-02, REQ-A15-03 · **Est.** 20 min

### A1. Layout, content and dialogue data

**Depends on:** A0
**Files:** `src/scenes/Atlas/atlasLayout.ts`, `atlasContent.ts`, `morrowAtlasDialogue.ts` and their tests

- `atlasLayout.ts`: typed data (§7.1, §4). World size 2200, fit extent 2100, the castle, six kingdom placements (centre, hit circle radius 170, castle 190, art boxes, label anchor, reading order), road paths (cubic Béziers from road start to road end, §4.5, §4.11), road bridges and ring bridges, decoration items and ship tracks (§4.8), sprite placements (see B-group), and the thresholds: labels at scale 0.26 and pan/zoom below 0.30.
- `atlasContent.ts`: the six Atlas sentences, status text, accessible-name builders and every string in §15.3.
- `morrowAtlasDialogue.ts`: welcome (3 lines), castle lines (4), help lines (2), enter line, idle caption (§15.1).

**Tests added:**

- `atlasLayout.test.ts`: positions equal §4.11. Ids match `REALM_IDS`. Reading order runs clockwise from The Whispering Wilds. Neighbour centres are exactly 700 apart. Hit circles never overlap and stay inside the world. A hit circle is at least 44 px at the 320 px stage scale. Road start, bridge centre and road end match the formulas within 1 unit. Every art box lies inside the world.
- `atlasContent.test.ts`: each sentence is 15 words or fewer. A scan of every kingdom-facing string finds none of "locked", "blocked", "denied", "forbidden", "wrong", "failed", "mistake", "next", "first", "finish", "recommended", "step". Accessible names contain the visible name and the status.
- `morrowAtlasDialogue.test.ts`: all lines 15 words or fewer. Welcome has exactly 3 lines. No forbidden words. Text matches the copy in §15.1 exactly.

**Acceptance:**

- All three data files exist, are fully typed, and every value matches the approved design and copy.
- The tests above pass.
- No realm character name (Salem, Professor Quill, Tick-Tock) appears in any Atlas file.

**Traces:** REQ-A02-09, A03, A04-09, A05-02, A06-03, A08, A12-03 · **Est.** 75 min

### A2. Stage layout and camera math

**Depends on:** A1
**Files:** `src/scenes/Atlas/camera/layoutMath.ts`, `cameraMath.ts` and their tests

- `computeStageLayout(viewportW, viewportH)`: dock position and size (§9.1), stage size, scale, hit diameter, label flag, pan-and-zoom flag, and the desktop type scale (§9.7: label, text and heading size, Morrow size and dock width by window width).
- `cameraMath.ts`: fit scale, the `{cx, cy, f}` camera, world to screen and back, clamp with a 100-unit margin, zoom range 1 to 2.5, resize that keeps `{cx, cy, f}`.

**Tests added:**

- `layoutMath.test.ts` reproduces every row of the 15-viewport table in §9.3 (dock, stage, map size, scale, hit circle, labels, pan and zoom), with 0% map loss on every desktop and laptop row and at most 5.6% on phone rows. A sweep of every window size from 360 × 320 to 3840 × 2160 finds no hit circle under 44 px and no cropped map. The type scale steps at 1920 px wide.
- `cameraMath.test.ts`: fit, clamp at `f = 1` pins to centre, clamp at `f = 2.5` stays inside bounds, round-trip world to screen, resize keeps `{cx, cy, f}`, zoom limits.

**Acceptance:**

- Both modules are pure (no DOM, no React) and tested.
- All 15 viewport rows match the design within rounding.

**Traces:** REQ-A05-02, A05-12 to A05-15, A10-01, A11-01 to A11-07 · **Est.** 85 min

### A3. UI store and detail level

**Depends on:** A0
**Files:** `src/scenes/Atlas/atlasUiStore.ts`, `detailLevel.ts` and their tests

- `atlasUiStore.ts` (Zustand, not persisted): `selectedId`, `highlightedId`, welcome ended (in memory, module-level so it survives route changes in one session), castle line index, `reset()`.
- `detailLevel.ts`: `full | lite`, chosen from the signals in §11.4 (low memory or cores, Save-Data, WebGL unavailable or lost, frame-monitor downgrade, `?atlasDetail=lite|full`). A downgrade is one-way within a session. Reduced motion is reported separately.

**Tests added:** `atlasUiStore.test.ts` (select replaces, clear, reset), `detailLevel.test.ts` (each signal picks lite, override works, downgrade never upgrades, reduced motion gives static).

**Acceptance:**

- The Atlas store persists nothing. `localStorage` is never written by it.
- The welcome flag is in memory only and no new field exists in `progressStore` or `types/progress.ts`.
- Tests pass.

**Traces:** REQ-A10-04, REQ-A13-01, A13-03 · **Est.** 45 min

### A4. Audio: five placeholder files, catalog and soundscape

**Depends on:** A0
**Files:** `scripts/generate-placeholder-audio.mjs`, `src/core/audio/soundCatalog.ts`, `src/scenes/Atlas/atlas.audio.ts`, `public/audio/atlas/*.wav`, `public/audio/sfx/ui/realm-select.wav`, `realm-enter.wav`, tests

- Add five recipes with fixed seeds 1012 to 1016: `atlas/atlas-theme.wav` (20 s, peak 0.28), `atlas/sea-night.wav` (14 s, 0.18), `atlas/wind-chimes.wav` (18 s, 0.12), `sfx/ui/realm-select.wav` (0.5 s, 0.16), `sfx/ui/realm-enter.wav` (1.2 s, 0.20), as in §12.3.
- Run the existing `npm run audio:placeholders` (it writes only missing files, so the 11 existing files are untouched).
- Point `ui.realm-select` and `ui.realm-enter` at the new `.wav` paths in `soundCatalog.ts`.
- `atlas.audio.ts`: `ATLAS_SOUNDSCAPE` (music plus two ambience loops).

**Tests added:** `atlas.audio.test.ts` (soundscape shape, catalog entries and that they use `.wav`), `placeholderAudio.atlas.test.ts` (reads the five files: mono, 16-bit, 22 050 Hz, peaks match the table within 0.01, loop seams have no sample jump, no clipping, 10 ms or longer attack on one-shots). Two generator runs give identical bytes. The 11 existing files are byte-identical to the A0 baseline.

**Acceptance:**

- Five files exist at the paths in §12.3, and the loudness budget holds (select 0.128 and enter 0.160 are both below the bed 0.196).
- The two catalog entries changed and nothing else in the catalog did.
- Existing audio tests pass unchanged.
- **Requires your review:** listening to all five files (no clicks, harshness or startle).

**Traces:** REQ-A09-01 to A09-07 · **Est.** 90 min

### A5. Keyframes

**Depends on:** A0
**Files:** `src/styles/keyframes.css`, `src/scenes/Atlas/keyframes.atlas.test.ts`

- Append `ship-sail`, `ship-bob`, `sea-shimmer-a`, `sea-shimmer-b`, `steam-rise`, `gear-turn`, `sway` and their `.animate-*` classes with the durations in §8.2. Use only `transform` and `opacity`.

**Acceptance:**

- A test parses the CSS text and asserts that all seven keyframes exist and each uses only `transform` and `opacity`.
- Existing keyframes are byte-identical (checked against the baseline text).
- Durations match §8.2. The global reduced-motion rule in `global.css` is not changed.

**Traces:** REQ-A07-01, design amendments A2 and A3 · **Est.** 25 min

### A6. Route shell, loading screen and legacy stub

**Depends on:** A1
**Files:** `src/core/routing/routes.tsx`, `AtlasLoading.tsx`, `RouteStubs.tsx` (comment only), `src/scenes/Atlas/index.ts`, a minimal `AtlasScene.tsx`, `src/core/routing/routes.test.tsx`

- `AtlasLoading.tsx`: CSS-only, `night-deep`, a softly glowing lantern, "Opening the Atlas…" in a `role="status"`. In the main bundle.
- `routes.tsx`: `/atlas` renders the lazily loaded `AtlasScene` inside `Suspense` with `AtlasLoading` (§12.1). Remove the `AtlasStub` import. Update the comment.
- `RouteStubs.tsx`: add the `LEGACY / TEST-ONLY` comment from §12.1 to `AtlasStub`. No other change. No `@deprecated` tag.
- A temporary `AtlasScene` with the `h1`, the hidden map description and `Transition`, so the route works end to end. It is replaced in E5.

**Tests added (`routes.test.tsx`):** the real route table (`router.routes` in a memory router) at `/atlas` shows the Atlas and not the stub text. A source scan (`import.meta.glob` with `?raw`) shows `AtlasStub` appears only in `RouteStubs.tsx` and test files. `/`, `/intro` and `/realm/:realmId` still resolve as before.

**Acceptance:**

- `openingFlow.test.tsx` and `SocietyIntroScene.test.tsx` pass unchanged.
- `npm run build` produces a separate Atlas chunk. The main bundle grows by 2 kB gzip or less against the A0 baseline.
- `RouteStubs.tsx` differs from baseline by comments only.

**Traces:** REQ-A01-01 to A01-06, REQ-A10-07 · **Est.** 50 min

---

## Group B — Placeholder art

**Rules for all art tasks.** SVG only, transparent background, `viewBox` equal to the box in `atlasLayout.ts`, no `<filter>`, no `<text>`, no external references, no embedded raster. Only colours from `tokens.ts` (plus `stop-opacity` and `opacity` for softness). Glows are radial gradients. Each file is 80 kB or smaller. Light comes from the upper right and shadows fall to the lower left. No skulls, sea monsters, lightning, threatening shapes or ship flags. No realm characters. Each `land.svg` has at least 20 named prop groups (`id="prop-…"`) so the richness bar (§3.5) is checkable. Animated parts are separate sprite files (design §7.3). Each task ends with the art check from B1 (`node scripts/check-atlas-budget.mjs --art`).

### B1. Castle island, roads, bridges and the art checker

**Depends on:** A1
**Files:** `src/assets/scenes/atlas/castle/island.svg`, `castle/lights.svg`, `roads.svg`, `bridges.svg`, `scripts/check-atlas-budget.mjs` (art rules part)

- Castle island with the Opening's silhouette, courtyard and six gold-lamp gateposts. Window and lamp layer. Six identical roads from the layout paths, with lamp dots. Six road bridges (gold lamps) and six ring bridges (old stone, unlit).
- The checker verifies the art rules above on every file under `src/assets/scenes/atlas/`.

**Acceptance:**

- The checker passes on these files and fails on a deliberately bad temporary file (a `<filter>`, an off-palette colour, a `<text>`).
- The six roads are identical in width and brightness.
- **Requires your review** at checkpoint 1.

**Traces:** REQ-A02-02, A02-04, A02-05, A14-01 to A14-03 · **Est.** 90 min

### B2. The Whispering Wilds art

**Depends on:** B1
**Files:** `kingdoms/whispering-wilds/land.svg`, `glow.svg`, `mist.svg`, `lights.svg`, `sprites/spore.svg`

- Five-lobed canopy silhouette. Ancient Whispering Tree with twisted branches and a glowing hollow, about 12 mushrooms, stream, stepping stones, hedge archway, root bridge, fallen log, pole lanterns. Violet glow, moss-teal ground.
- `mist.svg` leaves the landmark clear. `lights.svg` holds mushroom and hollow glow.

**Acceptance:** checker passes. At least 20 `prop-` groups. Silhouette is distinct from the other five (squint test at checkpoint 1). · **Traces:** REQ-A02-03, A03-01, A03-03 · **Est.** 75 min

### B3. The Midnight Athenaeum art

**Depends on:** B1
**Files:** `kingdoms/midnight-athenaeum/land.svg`, `glow.svg`, `mist.svg`, `lights.svg`, `sprites/page.svg`

- Tall pointed massif. Five-spire gothic library with a glowing rose window, flying buttresses, carved stair, observatory dome, balcony, pines, lanterns.

**Acceptance:** as B2. · **Est.** 75 min

### B4. The Clockwork Crypt art

**Depends on:** B1
**Files:** `kingdoms/clockwork-crypt/land.svg`, `glow.svg`, `mist.svg`, `lights.svg`, `sprites/gear.svg`, `sprites/steam.svg`

- Stepped terraces with a canal. Grand Clockhouse with a lit clock face, gear field, brass pipes, lock gates, rail bridge, chimneys, round vault door (friendly, no tombs), signal lamps. Copper and warm brown.

**Acceptance:** as B2. · **Est.** 75 min

### B5. The Thornveil Conservatory art

**Depends on:** B1
**Files:** `kingdoms/thornveil-conservatory/land.svg`, `glow.svg`, `mist.svg`, `lights.svg`, `sprites/petal.svg`

- Leaf shape with a thorny scalloped coast. Moonflower Conservatory with an iron-ribbed glass dome and wings, about 10 moonflowers, giant leaves, vine arches, blossom-dotted thorn hedge, fountain.

**Acceptance:** as B2. · **Est.** 75 min

### B6. The Peculiar Atelier art

**Depends on:** B1
**Files:** `kingdoms/peculiar-atelier/land.svg`, `glow.svg`, `mist.svg`, `lights.svg`, `sprites/vane.svg`, `sprites/balloon.svg`

- Main island with three islets joined by short bridges. Grand Inventorium with five crooked towers, copper domes, telescope, scaffolding, banners in muted jewel tones, tethered balloon.

**Acceptance:** as B2. Colours stay muted. · **Est.** 75 min

### B7. The Hollow Hearth art

**Depends on:** B1
**Files:** `kingdoms/hollow-hearth/land.svg`, `glow.svg`, `mist.svg`, `lights.svg`, `sprites/smoke.svg`, `sprites/boat.svg`

- Round island with a keyhole cove facing the castle. Hollow Hearth Mansion on a gentle hill, six cottages, harbour, boats, hearth-shaped archway, orchard, stone walls, lantern lanes. Plum and warm amber. The warmest kingdom.

**Acceptance:** as B2. · **Est.** 75 min

### B8. Decoration, fog and screen frame

**Depends on:** B1
**Files:** `details/islets.svg`, `details/lights.svg`, `details/ship-a.svg` (and further ship styles as needed, at least 2), `details/lamp.svg`, `fog.svg`, `sea-shimmer.svg` (512 × 512, tileable), `frame/corner.svg`, `frame/compass-rose.svg`, `frame/moon.svg`

- Ruined tower, lighthouse, standing stones, moon-gate arch, sunken clock face and shrine islets (§4.8). Friendly ships with violet sails and warm lanterns. One soft fog band. Screen-frame pieces.

**Acceptance:** checker passes. `sea-shimmer.svg` tiles without a visible seam. Decorations are dimmer than the six landmarks and carry no glow ring or marker look. · **Traces:** REQ-A02-07 · **Est.** 75 min

### B9. Asset map and budget check for art

**Depends on:** B1 to B8
**Files:** `src/scenes/Atlas/atlasAssets.ts`, `scripts/check-atlas-budget.mjs` (budget part), `atlasAssets.test.ts`

- `atlasAssets.ts`: a typed map importing every art file explicitly.
- Contact-sheet generator in `.verify/` (scratch) that lays out all art on one page, in both states, for review.
- The checker also totals art size.

**Tests added:** `atlasAssets.test.ts`: every layout art reference resolves to an imported asset, and every kingdom has all four layers.

**Acceptance:**

- Total placeholder art is 700 kB or less and no file is over 80 kB.
- Every file referenced in `atlasLayout.ts` exists, and no file is unreferenced.
- **Requires your review (Checkpoint 1):** the contact sheet (silhouettes, squint, greyscale, thumbnail and swap tests from §3.5, unvisited and visited layers together, "does it look blocked?") and the five sounds from A4. I stop here until you approve.

**Traces:** REQ-A14-01 to A14-04, REQ-A10-07 · **Est.** 50 min

---

## Group C — Camera, world and frame

### C1. Stage size and camera hooks

**Depends on:** A2, A3
**Files:** `src/scenes/Atlas/camera/useStageSize.ts`, `useCamera.ts`, tests

- `useStageSize`: observes the viewport and returns `computeStageLayout`.
- `useCamera`: writes `--cam-x`, `--cam-y`, `--cam-s` in `requestAnimationFrame` (no React render per frame). Drag with pointer capture and an 8 px threshold, button zoom, optional pinch and wheel, keyboard pan and zoom, `focusOn`, reset to overview, the arrival settle (8% closer, eased over 1.8 s, cancelled by first input), and Framer Motion `animate()` tweens. `will-change` is set only during a gesture or tween. The camera is locked at overview when pan and zoom are not available. Reduced motion makes every move instant.

**Tests added:** variables are written, clamp holds, a tap is not a drag, the camera is locked on large stages, `focusOn` brings a landmark into view, resize and rotation keep the view, reduced motion is instant, cleanup removes listeners and frames.

**Acceptance:** tests pass. No React state changes per frame (asserted by render counting). · **Traces:** REQ-A05-12 to A05-14, A07-03, A07-04, A11-04 · **Est.** 90 min

### C2. World layers

**Depends on:** A1, A3, A5, B9, C1
**Files:** `components/WorldView.tsx`, `KingdomArt.tsx`, `CastleArt.tsx`, `RoadsAndBridges.tsx`, `WorldDetails.tsx`, `FogBands.tsx`, tests

- `WorldView`: 2200 × 2200 container under the camera transform, layers in the order of §3.5, all `aria-hidden`.
- `KingdomArt`: land, glow, mist and lights per state (§6), sprites, ambient classes. Visited: thin mist, steady warm glow, lit windows. Unvisited: full mist, pulsing violet glow, dim windows. Mist never covers the landmark.
- `WorldDetails`: islets, ships (sail and bob), lighthouse lamp pulse.
- Layers fade in by opacity (0.3 s, staggered). While a kingdom's land image has not loaded, its marker position shows that realm's existing placeholder icon.
- Reduced motion and lite mode render the static forms from §8.4 and §8.5. Looping classes are not mounted at all.

**Tests added:** state-dependent classes and layers for visited and unvisited, no ambient classes in lite or reduced motion, art is `aria-hidden`, and the fallback emblem shows before load.

**Acceptance:** tests pass. Animated layers stay within the design budget (about 50 in full mode, about 10 in lite) in a counting test. · **Traces:** REQ-A04-05 to A04-08, A07-01, A07-03, A10-04, A10-05 · **Est.** 120 min

### C3. Screen frame

**Depends on:** B8, C1
**Files:** `components/ScreenFrame.tsx`, test

- Vignette, four corner ornaments, compass rose (large screens), crescent moon, and the cartouche with the visible `h1` "The Enchanted Atlas" (24 px or larger, large screens). On small screens the `h1` is visually hidden but present. All other frame parts are `aria-hidden` and `pointer-events: none`.

**Acceptance:** exactly one `h1`. The frame never intercepts a click. Text contrast meets 4.5:1. · **Traces:** REQ-A06-05, A06-07 · **Est.** 40 min

---

## Group D — The sea

### D1. CSS sea and shared palette

**Depends on:** A3, A5, B8
**Files:** `sea/seaPalette.ts`, `sea/SeaFallback.tsx`, test

- Shared token colours for the CSS sea and the shader. The CSS sea has the base gradient, vignette, moon glint (pulsing), and two drifting shimmer layers (full) or one static layer (lite and reduced motion). It is always mounted.

**Acceptance:** tests pass. The palette file contains only `tokens.ts` colours. Lite and reduced motion mount no drifting layers. · **Traces:** REQ-A10-11 · **Est.** 40 min

### D2. WebGL sea

**Depends on:** A3, D1
**Files:** `sea/seaShader.ts`, `createSeaRenderer.ts`, `SeaBackdrop.tsx`, tests

- Implement §1.3: WebGL 1 with the listed attributes, one triangle, the five-step fragment shader, uniforms, 24 fps loop, 1-million-pixel cap, pause on hidden, debounced resize, `renderOnce()` for reduced motion, `onLost`, `dispose()` with context release.
- `SeaBackdrop`: the canvas fades in over the CSS sea after its first frame and fades out on failure or context loss.

**Tests added (`createSeaRenderer.test.ts`, `seaFallback.test.tsx`):** no context returns a failure reason, compile failure falls back, context loss calls the fallback and removes the canvas, `dispose` releases the context, pixel cap maths, reduced motion draws once, lite mode never mounts a canvas, the CSS sea is mounted under the canvas in every case.

**Acceptance:**

- Tests pass using a mocked context.
- The canvas never receives pointer events and is `aria-hidden`.
- At most one WebGL context exists at a time.
- **Requires your review (Checkpoint 2):** the WebGL sea beside the CSS sea (`?atlasDetail=lite`) for parity.

**Traces:** REQ-A10-06, A10-11, A07-02, A07-03 · **Est.** 120 min

### D3. Frame monitor and detail integration

**Depends on:** A3, D2
**Files:** `hooks/useFrameMonitor.ts`, test

- A `requestAnimationFrame` sampler, active in full mode only. Median frame time over 26 ms across 90 frames, checked in the first 15 s and then in 10 s windows, triggers a one-way switch to lite. It stops after 10 s of stable frames and restarts after a resize.

**Tests added:** slow frames trigger lite, healthy frames never do, the switch is one-way, the sampler stops and restarts, cleanup.

**Acceptance:** tests pass. A healthy run never downgrades in a fake-clock test. · **Traces:** REQ-A10-04 · **Est.** 60 min

---

## Group E — Interaction and scene

### E1. Markers and castle button

**Depends on:** A1, A3, C1
**Files:** `components/MarkerLayer.tsx`, `KingdomMarker.tsx`, `StatusGlyph.tsx`, tests

- Castle `<button>` then `<ul aria-label="The six kingdoms">` with six `<li><button>` in reading order (§5.7). Hit area `max(44 px, 340 × scale)`. Sparkle glyph (unvisited) and lantern glyph (visited) on a `night-deep` chip. Label shown only when the scale is 0.26 or more, otherwise only for the selected kingdom, and the name always in the DOM. Accessible name "{name}, not explored yet" or "{name}, visited". `aria-expanded` and `aria-controls="atlas-panel"`. Two-tone focus ring, selection ring, press feedback, pointer cursor, and the desktop hover enhancement (§9.7): the glow rises, the label plate brightens and the status chip grows slightly over 150 ms. Hover never carries information that is not available without it. Label size follows the desktop type scale.

**Tests added (`KingdomMarker.test.tsx`):** name includes status, glyphs differ by shape, selecting calls select and does not navigate or call `markVisited`, focus ring class present, label hidden at small scale while the name stays in the DOM, DOM order is castle then six kingdoms. Hover raises the glow state and reveals nothing that is unavailable without hover. Label size is 16 px below 1920 px wide and 18 px at 1920 px and above.

**Acceptance:** tests pass. Visited and unvisited markers have identical affordances (cursor, focus ring, press). No locked, disabled or greyed styling. · **Traces:** REQ-A04, A05-01, A05-02, A05-08, A05-10, A06-01 to A06-04 · **Est.** 100 min

### E2. Information panel and live region

**Depends on:** A1, A3, E1
**Files:** `components/KingdomPanel.tsx`, `AtlasLiveRegion.tsx`, tests

- Non-modal `role="region"` labelled by its heading, `id="atlas-panel"`. Name, status chip, registry tagline, Atlas sentence, "Enter" (shared `Button`, primary, 56 px, `sfxEvent="ui.realm-enter"`) and "Close". Realm accent on border only. Opens and closes with Framer Motion (opacity only under reduced motion). Focus moves to the heading for keyboard or assistive selection. Escape and tapping empty map close it and return focus to the marker. A hidden polite live region announces "{name}. {status}. {sentence}".

**Tests added (`KingdomPanel.test.tsx`):** content for visited and unvisited, "Enter" present for both, no `aria-modal`, no focus trap, Escape closes and returns focus, Close works, live region text.

**Acceptance:** tests pass. Text contrast 4.5:1. The panel never covers the selected landmark (it lives in the dock). · **Traces:** REQ-A05-03 to A05-07, A06-06 · **Est.** 75 min

### E3. Dock, Morrow and the welcome

**Depends on:** A1, A3, A4
**Files:** `components/Dock.tsx`, `MorrowGuide.tsx`, tests

- Dock (§9.1, §9.5, §9.6): fixed size, transparent, cards only, 68 px bottom-right gutter, compact idle row, internal scroll when needed. Landscape width `clamp(248px, 30vw, 420px)`, Morrow `clamp(140px, 17vh, 220px)`, and the desktop type scale (§9.7).
- `MorrowGuide`: welcome (W1 to W3, "Next →", "Okay!", "Skip") only when no kingdom has ever been entered and the in-memory welcome flag is unset. After the welcome, or on any later arrival: silent idle caption (plain text, not a live region), no chime, no announcement. Castle lines cycle. "Help" and tapping Morrow show H1 (and H2 when pan and zoom are shown). Enter line E1. Morrow never speaks on a timer or on kingdom selection. Every spoken line plays `character.morrow-speak` and sets `speaking`.

**Tests added (`welcome.test.tsx`, `MorrowGuide.test.tsx`, `dock.test.tsx`):** welcome shows with zero visited and never advances on a timer (60 s of fake time). Skip, Okay, selecting a kingdom, tapping the castle and Help all end it. With one kingdom visited, arrival is silent (no line, chime or announcement). After `resetProgress()` it shows again. A second mount in the same session does not replay it. The dock keeps the same size idle and with a panel open. The gutter is present. The idle dock is transparent apart from its cards. At 1920 × 1080 the dock is 420 px wide and the map is as tall as the window.

**Acceptance:** tests pass. No new persisted field exists (`progressStore` and `types/progress.ts` unchanged). · **Traces:** REQ-A08-01 to A08-08, A11-06, A11-07, A13-03 · **Est.** 110 min

### E4. Map tools and phone picker

**Depends on:** C1, E1, E2
**Files:** `components/MapTools.tsx`, `KingdomPicker.tsx`, tests

- Zoom in, zoom out, "Show the whole map", and "Kingdoms" (44 px buttons, top right of the stage), shown only when pan and zoom are available. The picker is a non-modal list of six in reading order with status glyphs. Choosing one selects it and brings it into view. Escape closes the picker first.

**Tests added (`MapTools.test.tsx`):** hidden at large scale, shown at small scale, zoom limits 1 to 2.5, reset in one press, picker lists six in order, choosing one selects it and focuses it into view, keyboard `+`, `-`, `0` and arrows when the map is focused.

**Acceptance:** tests pass. All tools meet 44 × 44 px. Reaching any kingdom never needs a gesture beyond tap or drag. · **Traces:** REQ-A05-12 to A05-15 · **Est.** 80 min

### E5. Full scene composition and enter flow

**Depends on:** A4, A6, C1 to C3, D1 to D3, E1 to E4
**Files:** `AtlasScene.tsx` (replaces the temporary scene), `components/TravelFade.tsx`, `hooks/useFirstGestureUnlock.ts`, `index.ts`, `AtlasScene.test.tsx`

- Wire everything: `Transition`, the stage and dock grid, `useSoundscape(ATLAS_SOUNDSCAPE)`, first-gesture audio unlock, selection (plays `ui.realm-select`), the Enter flow (`markVisited`, Morrow happy and E1, 600 ms fade and camera ease, then `navigate('/realm/<id>')`, with a double-press guard), cleanup of every timer, listener and the renderer on unmount.
- DOM order: castle, six kingdoms, panel, tools; `AudioControls` stays last.

**Tests added (`AtlasScene.test.tsx`):** six kingdoms listed in order with registry names. All enterable on a fresh save. "Enter" calls `markVisited` then navigates, with `ui.realm-enter`. Selecting or opening a panel never calls `markVisited`. Visiting one kingdom changes no other. Visited persists across a remount. `resetProgress()` clears indicators. Nothing special appears when all six are visited. No progress text, step number, count or "next" anywhere. Tab order. Castle tap shows a Morrow line and does not navigate. Reduced motion mounts no animation classes. Lite mode removes ambience but keeps every control. Unmount clears timers, listeners and the renderer. The Atlas never reads `challengesCompleted`, `unlockedAt` or `hasSeenOpening`. A soundscape test shows the move from `/intro` to `/atlas` crossfades with no silent gap. `AtlasStub` is not rendered.

**Acceptance:**

- Tests pass and the standard check passes.
- `npm run build` succeeds. The Atlas chunk is 60 kB gzip or less.
- The desktop and phone review of the running Atlas is Checkpoint 2, after E6.

**Traces:** REQ-A01, A05, A06-01, A09, A13, A15-01 · **Est.** 120 min

### E6. Desktop and laptop polish

**Depends on:** E5
**Files:** `src/scenes/Atlas/camera/layoutMath.ts` (the type scale from A2), any component the type scale touches, `desktopLayout.test.tsx`

- Verify and tune the desktop experience of §9.7 on the real scene: window sizes from 1280 × 720 to 3440 × 1440 and 4K, display scaling 100–200%, live window resizing, ultrawide composition (moon and compass anchored to the window edges), the type scale step at 1920 px, hover and focus polish, cursor, and browser zoom at 200%.
- Check the map is the visual hero: nothing in the dock or the frame competes with it, all six kingdom labels are legible, and hit circles are at least 117 px on desktop and laptop windows.
- Check Chrome and Edge on Windows first, then Firefox. Fix defects found and record anything not fixed.
- Confirm the phone layouts are unchanged (no regression to §9.6).

**Tests added (`desktopLayout.test.tsx`):** at 1280 × 720, 1920 × 1080, 2560 × 1440 and 3440 × 1440 the dock is on the left, the map equals the window height, no pan or zoom controls render, the camera ignores drag and wheel, labels for all six kingdoms are shown, and the type scale steps at 1920 px. A window resize changes the layout without re-rendering the scene per frame (render counting). At 960 × 540 (200% browser zoom of 1080p) the selected-only label rule and the zoom controls appear. At 390 × 844 the phone behaviour is unchanged.

**Acceptance:**

- Tests pass and the standard check passes.
- A live check at each desktop size in §9.3 shows 0% map loss and a hit circle of at least 117 px.
- **Requires your review (Checkpoint 2):** the running Atlas on your desktop or laptop first (Chrome or Edge on Windows), at several window sizes, then on a phone if you have one: selecting, entering, the welcome, hover, resizing, unvisited and visited states, and the sea (WebGL beside the CSS sea). I stop here until you approve.

**Traces:** REQ-A10-01, A11-01, A11-02, A11-06, A11-07 · **Est.** 90 min

---

## Group F — Performance

### F1. QA overlay and size budgets

**Depends on:** D3, E6
**Files:** `src/scenes/Atlas/perf/PerfOverlay.tsx`, `scripts/check-atlas-budget.mjs` (build part), `perfOverlay.test.tsx`

- Overlay shown only with `?atlasPerf=1`, loaded lazily, with live frame stats and the detail level, `performance.mark` for first frame, and click-to-selection timing. It stores nothing and makes no network request.
- The checker's build mode reads `dist/` with Node built-ins: Atlas chunk gzip 60 kB or less, main bundle growth 2 kB gzip or less against the A0 baseline, art totals.

**Acceptance:** the overlay is absent without the query. It stores nothing and sends nothing (test spies on `fetch`, `XMLHttpRequest` and `localStorage`). The build check passes. · **Traces:** REQ-A10-07, A10-10 · **Est.** 60 min

### F2. Performance measurement

**Depends on:** F1
**Files:** `.kiro/specs/03-enchanted-atlas/perf-report.md`

- Run the §11.6 script in Full, Lite and WebGL-off on the desktop and laptop classes available (D1 ordinary Windows laptop, D2 big or discrete-GPU screen, D3 low-end laptop) and on the Sim class (CPU throttled 4× and 6×, and hardware acceleration off), in Chrome and Edge and then Firefox. Capture frame stats, first frame, click-to-selection, window-resize smoothness, the A/B sea cost, and 5-minute heap stability. Run the phone usability pass (P1).
- If a pass criterion fails, apply the §11.6 remedy, re-run, and record both results.

**Acceptance:**

- The report lists every class run, whether it was real or simulated, and each result against its pass criterion.
- Frame monitor behaviour is confirmed: it does not downgrade a healthy run, and does downgrade a throttled run.
- **Requires your review (Checkpoint 3):** results from any real desktop, laptop or phone you can run. Anything not run on real hardware is clearly labelled "simulated". I will not describe a simulated result as a real-device result. No tablet is measured.

**Traces:** REQ-A10-02, A10-03, A10-09 · **Est.** 75 min

---

## Group G — Verification and close-out

### G1. Accessibility and child-safety audit

**Depends on:** E5
**Files:** `.kiro/specs/03-enchanted-atlas/audit.md`

- Automated: scan every child-facing string and accessible name for forbidden words. Confirm exactly one `h1`, the list of six, no `aria-modal`, no focus trap, all art `aria-hidden`, all hit areas at least 44 px at the 15 viewports, and no flashes (sea limits and luminance check on the shader constants).
- Manual: keyboard-only walk-through; contrast over real art; reduced-motion pass; muted pass; 200% text size and 200% browser zoom; Windows high-contrast (forced colours); a Chrome, Edge and Firefox smoke pass; a "does an unvisited kingdom look blocked?" check against the art.

**Acceptance:** the audit lists each check with pass or fail. All automated checks pass. **Requires your review:** screen-reader walk-through (list, names, announcements) and the manual checks. · **Traces:** REQ-A06, A07-02, A12 · **Est.** 90 min

### G2. Full verification and regression

**Depends on:** all earlier tasks
**Files:** none changed

- Run, each separately with its exit code checked: `npm ci`, `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`, `npm audit --omit=dev`, and `node scripts/check-atlas-budget.mjs`.
- Run the A0 protected-files check.

**Acceptance:**

- Every command exits 0.
- The Spec 01 and Spec 02 test counts equal the A0 baseline and all those tests pass unchanged.
- The protected check shows only the allowed files changed. `src/scenes/Opening/**`, `src/scenes/SocietyIntro/**`, `package.json`, `package-lock.json` and `DEPENDENCIES.md` are byte-identical to baseline.
- `npm audit --omit=dev` reports no new findings.

**Traces:** REQ-A15-03 · **Est.** 60 min

### G3. Consistency check and close-out

**Depends on:** G1, G2, F2
**Files:** `requirements.md`, `design.md`, `tasks.md` status lines, and a short "as built" note

- Check requirements, design, steering and tasks against the built result. Record any deviation as a note in `design.md` (an "as built" section), not as a silent change. Update status lines to "Implemented" once you approve.

**Acceptance:** the as-built note lists every deviation (or says none). Steering files still match what was built (keyframe names, artboard, WebGL rules). · **Est.** 30 min

**Review checkpoint 3:** final sign-off on the audit, performance report and as-built note.

---

## Test file map (design §16)

| Test file                                                                                                                                                                            | Task     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `atlasLayout.test.ts`, `atlasContent.test.ts`, `morrowAtlasDialogue.test.ts`                                                                                                         | A1       |
| `layoutMath.test.ts`, `cameraMath.test.ts`                                                                                                                                           | A2       |
| `atlasUiStore.test.ts`, `detailLevel.test.ts`                                                                                                                                        | A3       |
| `atlas.audio.test.ts`, `placeholderAudio.atlas.test.ts`                                                                                                                              | A4       |
| `keyframes.atlas.test.ts`                                                                                                                                                            | A5       |
| `routes.test.tsx`                                                                                                                                                                    | A6       |
| `atlasAssets.test.ts`                                                                                                                                                                | B9       |
| camera hook tests, world layer tests, frame tests                                                                                                                                    | C1 to C3 |
| `createSeaRenderer.test.ts`, `seaFallback.test.tsx`, frame monitor test                                                                                                              | D1 to D3 |
| `KingdomMarker.test.tsx`, `KingdomPanel.test.tsx`, `welcome.test.tsx`, `MorrowGuide.test.tsx`, `dock.test.tsx`, `MapTools.test.tsx`, `AtlasScene.test.tsx`, `desktopLayout.test.tsx` | E1 to E6 |
| `perfOverlay.test.tsx`                                                                                                                                                               | F1       |

---

## Dependency order

```
A0 ─┬─ A1 ─┬─ A2 ──────────────┐
    │      ├─ A6               │
    │      └─ B1 ─ B2..B7, B8 ─ B9 ── [Checkpoint 1]
    ├─ A3 ───────────────────┐ │
    ├─ A4                     │ │
    └─ A5                     ▼ ▼
                         C1 ─ C2 ─ C3
                         D1 ─ D2 ─ D3
                         E1 ─ E2 ─ E4
                         E3 (A4)
                              └──── E5 ─ E6 ── [Checkpoint 2] ─ F1 ─ F2 ─ G1 ─ G2 ─ G3 ─ [Checkpoint 3]
```

---

## Risks and mitigations

| Risk                                             | Mitigation                                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Placeholder art is plain beside the ambition     | Richness checks in B tasks, review at checkpoint 1 before any code depends on it                  |
| Shader too heavy on a weak device                | D2 caps, D3 monitor, F2 measurement, automatic CSS sea                                            |
| An existing file changes by accident             | A0 protected-files check runs in every task's standard check                                      |
| Only simulated performance results are available | F2 labels simulated results as simulated and asks for real desktop or laptop runs at checkpoint 3 |
| Desktop polish is squeezed out by feature work   | E6 is its own task with acceptance criteria and sits before checkpoint 2                          |
| The art budget is exceeded                       | B tasks run the checker as they go, B9 totals it                                                  |

## Out of scope

Realm hubs and activities (Spec 04 onward), final art and audio, any change to the Opening Experience, Morrow's look, realm names, themes or characters, any dependency or package file change, and any tablet-specific optimisation, testing or performance guarantee.
