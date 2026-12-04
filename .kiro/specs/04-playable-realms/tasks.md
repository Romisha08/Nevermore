# Spec 04 — The Six Playable Realms: Tasks

## Nevermore: The Curious Children's Society

**Version:** 0.6 (amendment A8 approved by the owner; only the pre-Checkpoint-4a work is authorised)
**Status:** Phase 1 complete (verification passed; the owner accepted a 1.7 KiB exception to the Spec 03 main-bundle budget). Phase 2 (Whispering Wilds) built and verified; waiting at Checkpoint 2. Task 2.12's browser frame-time measurement has not been run. Phase 4 (Clockwork Crypt): task 4.1 **approved** (the hub screenshot `hub-level0-1366x768.png` is the visual baseline; audio paths deferred to 4.10); task 4.2 (4.2a to 4.2c) implemented as far as it can run without your painted art, waiting for your review (see "Phase 4 progress and as-built notes" after the Phase 4 block).
**Phase 5 status (1 December 2026):** Amendment T1 approved by you: the Thornveil hub is an outdoor garden around the glasshouse, with a first-entry gate cinematic (design 5.4.1). All implementable Phase 5 slots (5.1 to 5.11) are now built and tested: the hub, the entrance, the keeper and Fennel, the three activities, restoration, the finale and the audio. Waiting at Checkpoint 5; the educator review (REQ-R19), your visual and listening review, and the real-device frame-time check are open. See "Phase 5 completion notes". See "Phase 5 progress and as-built notes" after the Phase 5 block.
**Phase 6 status (1 December 2026):** You approved the direction of amendment PA1, the Atelier first-entry cinematic "The Living Brushes" (design 5.5.1). Phase 6 is **not authorised**. No slot starts until you approve the complete Peculiar Atelier specification. With PA1, Phase 6 is 58 h (was 45.5 h) and the project total is 419.5 h (was 407 h); see "Estimate note (PA1)" after the Phase 6 block. **Update:** you then asked for the PA1 entrance to be implemented on its own. Slots 6.5a to 6.5e, and the repeat-entry transition of 6.5, are built and tested, and they play over the realm placeholder because the workshop hub is not built. They are waiting for your tone review. See "PA1 implementation notes". All other Phase 6 slots are still not started. **Update (implementation finished):** you then authorised the whole of Phase 6. Every slot (6.1 to 6.11, and 6.5a to 6.5e kept as built) is now built and tested, and PA1 plays over the real workshop hub. Waiting at Checkpoint 6; the educator review (REQ-R19), your visual and listening review, the definition of the "Strange Art District" and the real-device frame-time check are open. See "Phase 6 completion notes" and design 5.5.2.
**Phase 7 status:** You approved "The Awakening Lanterns" (entrance spec revision 4) with implementation conditions, and authorised Phase 7. Slots 7.1 to 7.4 and 7.6 to 7.9 are built and tested; 7.5 is superseded by the new entrance, which is built; 7.10 (audio files) is blocked because the placeholder-audio generator is not among the allowed commands; 7.11 is done except the browser and real-device checks. Waiting at Checkpoint 7. Estimates unchanged. See "Phase 7 completion notes".
**Implements:** `requirements.md` v0.6 and `design.md` v0.6 (A8 approved; the rest as v0.3)

**Revision 0.6 (A8 approved, final decisions):** The optional "Watch the entrance again" control is added to slot 4.5a (REQ-R13-25). Alpha-first transparency with halo, edge and seam checks is added to 4.2c and Checkpoint 4a. The estimates are accepted as authoritative (Phase 4 103 h, project 407 h; Phase 4 fallback 68.5 h, project 372.5 h). The plan table is aligned: Phase 4 103 h, Phase 5 44.5 h. **Authorised now: only 4.2a, 4.2b, 4.2c (as far as it can run without your art files), and the parts of 4.1 that the review materials need. Not authorised: 4.0 (it installs `three`), 4.5s, 4.5b and 4.5c (they need `three`), and every slot after Checkpoint 4a.** No dependency is installed, and `package.json` and the lockfile are not modified.

**Revision 0.5 (A8 revised after your review; approved in 0.6):** Applies your decisions D32 to D37. The Phase 4 A8 block is rewritten with a mandatory visual gate (Checkpoint 4a) that now shows the watch stills, the face design, the open gear mechanism, the assembled portal and the environment artwork before any further work. New slot 4.5s (still-render harness). `entranceSeen` is a top-level progress property, with migration and behaviour tests (4.5a). Generated painted layers come from you (ChatGPT) under an intake process (4.2a, 4.2c). Birds cross once, in the first-entry reveal only. The `@types/three` dependency chain is inspected and documented (design 5.3.4). Phase 4 is **103 h**. The estimate is reconciled: the original slot rows sum to 346 h, not 345 h (Phase 4: 42 vs 41.5, Phase 5: 44.5 vs 44), and the project total with A8 is **407 h** (see "Estimate review (v0.5)"). Still no code, asset, dependency, steering or `DEPENDENCIES.md` change.

**Revision 0.4 (superseded by 0.5, kept for history; its 98.5 h and 402 h figures are replaced):** Phase 4 is amended for the Clockwork Crypt visual direction (D22 to D31): a Three.js first-entry cinematic behind six dependency gates, painted raster layers with a budget, gothic and wine-red detail, songbirds and a world reveal. Phase 4 grows from 41.5 h to 98.5 h. The total grows from 345 h to 402 h. The Phase 4 table in the plan below still shows the earlier figure until you approve. See "Phase 4, amendment A8", the A8 allowed-changes paragraph and "Estimate review (v0.4)". No code, asset, dependency, steering or `DEPENDENCIES.md` change has been made for A8.

**Revision 0.3:** Final decisions applied. Task 1.14 (optional move of shared utilities) is removed: Q8 was rejected and the adapter is final. Task 1.4 now has your approval to change the one stale routes assertion and adds the new route tests. Task 1.13 applies only the approved A1 sentence. Task 1.9 specifies the Still scene behaviour (A5). Task 1.5 covers focus indicators as well as text and outlines (A6). The third ambience layers in tasks 2.10 and 5.10 are conditional. Effort stays at 345 h.

**Revision 0.2:** Applied your decisions. Changes to tasks: 1.3 now builds an adapter instead of copying utilities; 1.5 is now realm-scoped palettes and contrast tests (no global tokens); 1.7 corrects audio paths to real WAV files and never regenerates existing audio; 1.9 drops the `SoundMixer`, replaces Framer `drag` with a small pointer hook, and adds the dedicated `SpeechBubble`; 1.11 is the approved cross-realm rule built on `import/no-restricted-paths`; 1.13 shrinks to applying only the amendments you approve; each realm's audio task follows the two-layer rule; 2.9 no longer dips music; character names are provisional but fixed; educator review is a release condition. The estimate falls from 350 h to 345 h (see "Estimate review" at the end).

---

## Plan

Total effort is **407 hours** (the original plan figure was 345 h, which is 346 h when the task slots are added; amendment A8 for the Clockwork Crypt, approved in v0.6, takes Phase 4 from 42 h to 103 h; the table below is aligned) (roughly nine working weeks for one developer). Work is ordered so each phase depends only on earlier ones. The first realm (Whispering Wilds) is a full prototype: it proves the shared patterns, and a gate after it decides what changes before the other five are built. Later realms reuse the foundation but never copy Wilds' look or mechanics.

| Phase | What it delivers                                                                                                                                                                                  | Effort | Checkpoint                                                                 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------- |
| 1     | Shared realm foundation: types, store extension, routing, pure logic and utilities adapter, audio events, stage and interaction primitives (with `SpeechBubble`), shell, lint rule, budget script | 47 h   | **Checkpoint 1:** foundation review and steering decisions                 |
| 2     | Whispering Wilds, fully playable                                                                                                                                                                  | 53 h   | **Checkpoint 2: the Wilds gate** (art, feel, sound, performance, patterns) |
| 3     | Midnight Athenaeum                                                                                                                                                                                | 44.5 h | **Checkpoint 3**                                                           |
| 4     | Clockwork Crypt                                                                                                                                                                                   | 103 h  | **Checkpoint 4a, then Checkpoint 4**                                       |
| 5     | Thornveil Conservatory                                                                                                                                                                            | 44.5 h | **Checkpoint 5**                                                           |
| 6     | Peculiar Atelier (with PA1)                                                                                                                                                                       | 58 h   | **Checkpoint 6**                                                           |
| 7     | Hollow Hearth                                                                                                                                                                                     | 45.5 h | **Checkpoint 7**                                                           |
| 8     | Integration, performance, accessibility, final verification                                                                                                                                       | 24 h   | **Checkpoint 8:** final sign-off                                           |

Estimates for phases 3 to 7 are rough and are recalibrated at Checkpoint 2 using the real Wilds numbers.

### Rules for every task

- **No dependency changes (A8 exception: task 4.0 only, `three` and its types, after your approval and only if its gates pass).** `package.json`, `package-lock.json` and `DEPENDENCIES.md` are not touched, including `scripts`. New scripts run with `node scripts/<name>.mjs`. No `npm install`, `update` or `audit fix`.
- **Standard check.** Every code task ends with `npm test`, `npm run lint` and `npx tsc -b` passing, plus the protected-files check from task 1.0. Run each command separately and read its exit code on the next line (not chained on the same line in `cmd`). Phase ends also run `npm run build`.
- **Platform priorities.** Gates are decided on desktop and laptop (Windows, Chrome and Edge first, then Firefox). Phones get a usability check only (568×320 landscape and 390×844 portrait). Tablets are not tested.
- **Existing tests are not edited,** with one exception: the single `routes.test.tsx` assertion in task 1.4, which you approved (Q11, Conflict C1).
- **Opening, SocietyIntro and Atlas files are never edited.**
- **Steering files change only as decided in design section 9.6:** the one A1 sentence in `design-system.md` (task 1.13) and the reduced A7 update in `realm-authoring.md` (task 8.5). `coding-standards.md` is never changed. The protected-files check covers `.kiro/steering/`, `tokens.ts`, `tailwind.config.ts` and `global.css`.
- **Audio.** Every audio path refers to a file that exists or that the same task creates, always WAV. Existing audio files are never regenerated, replaced or edited (the protected-files check hashes `public/audio`).
- **Content review.** Educator review is a release condition (REQ-R19). No task, file or screen may claim that any content has been reviewed or approved.
- **Human checks are never reported as passed by automation.** Art, sound, real devices, screen readers, educator review and colour-blind simulation are marked **Requires your review** and stay open until you approve them.
- Tests mock Howler, `matchMedia`, `ResizeObserver`, `requestAnimationFrame` and layout. No real audio, network or GPU.
- Code follows `coding-standards.md`: named exports (default only for each realm's `scene.tsx`), `<Name>Props`, barrels, import order, no `any`, no `TODO`, `// Spec N:` for deferred work, components near 150 lines or fewer, co-located tests.
- A task starts only when the tasks it depends on are complete. It is complete only when all its acceptance criteria are met.
- Scratch files go in `.verify/`. Reports for implementation (`as-built.md`, `perf-report.md`, `audit.md`) are written into this spec folder at the end of the work, as in Spec 03. They are not part of this draft.

### Files these tasks may change

| Existing file                                                                                  | Allowed change                                                                                  | Task                            |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------- |
| `src/core/routing/routes.tsx`                                                                  | The `/realm/:realmId` element, its imports and the comment above it                             | 1.4                             |
| `src/core/routing/RouteStubs.tsx`                                                              | A comment on `RealmStub` only                                                                   | 1.4                             |
| `src/core/routing/routes.test.tsx`                                                             | Replace the one "realm stub" assertion (approved, Q11)                                          | 1.4                             |
| `src/core/progress/progressStore.ts`, `src/core/types/progress.ts`, `src/hooks/useProgress.ts` | Additive state and actions, `merge` function, `resetProgress` extension                         | 1.2                             |
| `src/core/types/realm.ts`                                                                      | Add `isRealmId`                                                                                 | 1.1                             |
| `src/core/types/audio.ts`, `src/core/audio/soundCatalog.ts`                                    | 16 new `SfxEvent` names and paths; the four `feedback.*` paths from `.mp3` to `.wav`            | 1.7                             |
| `src/styles/keyframes.css`                                                                     | New keyframes and classes appended                                                              | 1.6                             |
| `src/ui/index.ts`                                                                              | Barrel exports for new primitives                                                               | 1.8 to 1.10                     |
| `src/realms/<Name>/realm.config.ts`                                                            | Audio path strings only: music, the two ambience layers, the two unused SFX fields (design 9.1) | each realm's first task         |
| `eslint.config.js`                                                                             | Import the new zones module and enable the new rule (approved, D13)                             | 1.11                            |
| `scripts/generate-placeholder-audio.mjs`                                                       | New recipes appended, writing only files that do not exist                                      | 1.7 and each realm's audio task |

Not changed by this spec: `tokens.ts`, `tailwind.config.ts`, `global.css`, `coding-standards.md` and every Atlas, Opening and SocietyIntro file. The only steering edits are the A1 sentence in `design-system.md` (task 1.13) and the reduced A7 update in `realm-authoring.md` (task 8.5). A3 is added only if you approve it after Checkpoint 2.

**(A8) Additional changes allowed only for the Clockwork Crypt and only after you approve this amendment:** `package.json`, `package-lock.json` and `DEPENDENCIES.md` (task 4.0, `three` and its types, exact versions); `eslint.realmZones.js` (restrictions only: `three` importable only from `src/realms/ClockworkCrypt/entrance/`, and no import of `three/addons`, `three/examples/*`, `three/webgpu`, `three/tsl` or the five addon-only type packages anywhere, task 4.5a); `src/core/types/progress.ts` and `progressStore.ts` (one additive top-level property, `entranceSeen: Record<RealmId, boolean>`, task 4.5a; `RealmProgress` and `RealmActivityProgress` stay unchanged); `scripts/check-realm-budget.mjs` (WebP and entrance-chunk checks, task 4.2c); `.kiro/steering/design-system.md` (the single sentence in design 5.3.8, task 4.12). The protected-files check (task 1.0) is updated with exactly these entries. `coding-standards.md`, `realm-authoring.md` and every Atlas, Opening and SocietyIntro file stay untouched. New A8 files go under `src/realms/ClockworkCrypt/{entrance,content,components,characters,challenges}/`, `src/assets/scenes/realms/clockwork-crypt/` (SVG placeholders, WebP layers and sprites) and `.verify/`.

New files go only under: `src/core/realm/`, `src/core/routing/` (`realmLoaders.ts`, `RealmRoute.tsx`, `RealmLoading.tsx`, `RealmError.tsx` and tests), `src/ui/<NewPrimitive>/`, `src/realms/<Name>/`, `src/assets/scenes/realms/`, `public/audio/music/`, `public/audio/ambience/<realm-id>/`, `public/audio/sfx/realm/`, `public/audio/sfx/feedback/`, `eslint.realmZones.js`, `scripts/check-realm-budget.mjs`, `.kiro/specs/04-playable-realms/`, `.verify/`.

Traceability: `REQ-` codes refer to `requirements.md`, `§` numbers to `design.md`.

---

## Phase 1 — Shared realm foundation

### 1.0 Baseline and protection snapshot

**Depends on:** none · **Files:** `.verify/spec04-baseline.json`, `.verify/spec04-protected-check.mjs`

- Run `npm test`, `npm run lint`, `npx tsc -b`, `npm run build` separately. Record test and file counts, main JS and gzip size.
- Hash every file under `src/`, `public/`, `scripts/`, root configs, `package.json`, `package-lock.json`, `DEPENDENCIES.md`, `.kiro/steering/`.
- The check script re-hashes and fails if a file outside the allowed list and new-file locations changed or vanished, printing the differences.

**Acceptance:** baseline written; check exits 0 on the untouched tree; a self-test on a temporary copy proves it exits non-zero when `src/scenes/Atlas/AtlasScene.tsx` is edited; baseline matches the Spec 03 close-out figures or notes the difference.
**Traces:** REQ-R10-01, R10-07 · **Est.** 0.5 h

### 1.1 Types, ids and definitions

**Depends on:** 1.0 · **Files:** `src/core/types/realm.ts` (add `isRealmId`), `src/core/realm/types.ts`, `src/core/realm/index.ts`, tests

- `isRealmId(x: string): x is RealmId` built from `REALM_IDS`.
- `ActivityDefinition`, `ActivityRun`, `ActivityViewProps`, `RealmSceneSpec`, `CharacterApi`, `EnvironmentProps`, `Discoverable`, `LightingRigConfig`, `Tier`, `ActivityPhase` (§3.2).
- `ACTIVITY_IDS` per realm (§3.5) as a typed constant, used by tests and the store.

**Acceptance:** types compile in strict mode; `ACTIVITY_IDS` has 3 unique kebab-case ids per realm, 18 in total; `isRealmId` tests; no `any`.
**Traces:** REQ-R03-05, R10-05 · **Est.** 2 h

### 1.2 Progress store extension

**Depends on:** 1.1 · **Files:** `progressStore.ts`, `types/progress.ts`, `hooks/useProgress.ts`, `progressStore.realm.test.ts`

- Add `activity`, `creations` and the actions in §3.3. `markActivityDiscovered`, `recordRound` (returns the new count; resets to 0 on completion handled by the shell calling `completeChallenge` first), `markFinaleSeen`, `saveCreation`, `deleteCreation`.
- Add a pure `mergeProgress(persisted, current)` used as the persist `merge`: fills missing keys, drops unknown or wrong-typed entries, trims `creations` to 12 per kind, never throws.
- Extend `resetProgress`. Leave `RealmProgress`, `completeChallenge`, `markVisited`, `markOpeningSeen` and `version` unchanged.

**Acceptance (new test file only; existing `progressStore.test.ts` untouched and passing):** defaults for all six realms; a saved Spec 01 and a Spec 02 payload load with new fields defaulted and old fields intact; garbage in `creations` or `activity` is sanitised without throwing; per-kind cap of 12 with replace-by-id; `recordRound` increments; `resetProgress` clears new state; persistence survives a simulated reload; Atlas test (no Atlas file reads `challengesCompleted`) still passes.
**Traces:** REQ-R05-01 to R05-04, R05-07, R05-08, R18-03 · **Est.** 3 h

### 1.3 Pure logic modules and the shared-utilities adapter

**Depends on:** 1.1 · **Files:** `src/core/realm/{activityMachine,hintLadder,adaptiveTier,contentPicker,placement,restoration,feedbackCopy,performance}.ts` and tests

- `activityMachine`: reducer for the five phases; events `start`, `fit`, `notYet`, `skip`, `together`, `next`, `exit`.
- `hintLadder`: `hintStep(tries)` per §3.9.
- `adaptiveTier`: advance after 2 rounds, 3 if either needed step 3 or guided; never down; replay starts at tier 2.
- `contentPicker`: deterministic, seeded, no repeats inside a run, throws a typed error if a pool has fewer than 6 items in a tier (tested at content load).
- `placement`: pick, place, drop outside, cancel, return-all; keyboard move between slots; pure.
- `restoration`: `levelOf(completed)`, `shouldPlayFinale(before, after, finaleSeen)`.
- `feedbackCopy`: the reviewed line lists, plus `FORBIDDEN_WORDS`, `THRESHOLD_PHRASES` (REQ-R02-11) and `findForbidden(text)` (REQ-R04-06).
- `performance.ts`: **the adapter (§3.11), with no logic.** It re-exports `getDetailLevel`, `downgradeToLite`, `subscribeDetail`, `resetDetailForTests`, `useFrameMonitor` and `seededRandom` from their existing files. No copy is made.

**Acceptance:** each module has table-driven tests; hint step 4 always yields a completed round; tier property test (never decreases over 1,000 random histories); `shouldPlayFinale` true exactly once over all orderings of three completions; every line in `feedbackCopy` passes `findForbidden`, the 12-word limit and the threshold-phrase scan; placement works without a DOM; adapter test asserts each export is the same function object as the original; a test fails if a file under `src/core/realm` contains its own seeded generator or detail-level logic; Atlas and Opening files are unchanged.
**Traces:** REQ-R02-11, R03-05, R03-06, R04-x, R05-05, R05-06, R08-05, R09-02, R10-09, R10-10 · **Est.** 5.5 h

### 1.4 Routing, lazy loading and the stub

**Depends on:** 1.1 · **Files:** `src/core/routing/{realmLoaders.ts,RealmRoute.tsx,RealmLoading.tsx,RealmError.tsx}`, `routes.tsx`, `RouteStubs.tsx` (comment only), `routes.test.tsx` (one assertion), new tests

- `realmLoaders`: six `() => import('@realms/<Name>/scene')`. Until a realm exists, its loader points at a small placeholder `scene.tsx` created in that realm folder (a single "kingdom is waking" view with a Back button), replaced by the real scene in the realm's phase.
- `RealmRoute`: guard with `isRealmId`; redirect to `/atlas` with `replace`; `Suspense` with `RealmLoading` (night-deep with the realm's primary tint, a glowing mark, `role="status"` "Opening the kingdom"); direct load calls `markVisited` once; `errorElement` with `RealmError`.
- `routes.tsx`: swap the element and comment. Keep `appRoutes` shape.
- `RouteStubs.tsx`: `RealmStub` stays exported with "legacy, test-only" comment.
- **Approved (Q11, D20):** change only the one `routes.test.tsx` assertion that expects the old realm stub text, to an assertion that `/realm/hollow-hearth` renders the realm route. Keep the `RealmStub` export. Do not edit or weaken any other routing test. Add new tests for a valid realm id, an unknown id redirecting to `/atlas`, and the legacy stub export.

**Acceptance:** the only changed assertion in `routes.test.tsx` is the old stub-text one and every other routing test is unchanged and passing; valid ids render (placeholder scene); an unknown id lands on `/atlas`; `RealmStub` is exported and used by no application file (test, as Spec 03); `SocietyIntroScene.test.tsx` still passes; the Atlas bundle does not import any realm scene (build output check: realm chunks are separate and the Atlas chunk gains at most 2 kB gzip); a failed dynamic import shows `RealmError` with a working Back button.
**Traces:** REQ-R01-01 to R01-06, R10-04, R10-06 · **Est.** 3 h

### 1.5 Realm-scoped palettes and contrast tests

**Depends on:** 1.0 · **Files:** `src/core/realm/palette.ts`, `src/core/realm/contrast.ts`, tests. Each realm adds its own `content/palette.ts` in its first task.

- `palette.ts`: the five shared art colours (§9.5) as a typed constant.
- `contrast.ts`: a pure helper for WCAG contrast ratios, plus a scanner that lists hex literals in realm `.ts`, `.tsx` and CSS files and in SVG files.
- No change to `tokens.ts`, `tailwind.config.ts` or `global.css`.

**Acceptance:** the shared palette has exactly the five entries and hex values of §9.5; a test confirms the three global token files are byte-identical to the baseline; contrast tests assert the HUD text pairs of §9.3 (at least 4.5:1) and each realm accent against its own surface and against `night-surface` (at least 3:1); a realm primary that fails 3:1 and is used for an outline or focus indicator fails the test; the global focus ring is checked at 3:1 against every realm surface; the scanner passes on fixtures and fails on a fixture with a stray hex; SVG hex findings are reported as advisory, not failures.
**Traces:** REQ-R06-11, R08-01 · **Est.** 1.5 h

### 1.6 Keyframes

**Depends on:** 1.0 · **Files:** `src/styles/keyframes.css` (append), `keyframes.realm.test.ts`

Append a "Spec 04" block: `realm-leaf-drift`, `realm-mote-rise`, `realm-bob`, `realm-sway`, `realm-glint`, `realm-flame`, `realm-ripple`, `realm-page-flutter`, `realm-pendulum`, `realm-gear-spin` (constant-rate and `linear`, like the existing `gear-turn`; A1 is approved, narrowed; its one sentence is added in task 1.13), `realm-propeller`, `realm-beam-breathe`, `realm-plant-sway`, `realm-cat-tail`, `realm-wing-flap`, `realm-bob-slow`, and `.animate-realm-*` classes. All set through CSS variables for amplitude and duration.

**Acceptance:** a test parses the block: only `transform` and `opacity` appear in keyframes; every infinite loop has a duration within the allowed ranges (2–8 s, 35–120 s for large slow objects, 60–90 s for hub rotation and 8 s or slower for a running machine); `animation-play-state` is driven by `[data-paused]`; reduced-motion global rule still disables them.
**Traces:** REQ-R06-06, R06-07, R09-04 · **Est.** 2 h

### 1.7 Audio events, catalog corrections and placeholder recipes

**Depends on:** 1.0 · **Files:** `core/types/audio.ts`, `core/audio/soundCatalog.ts`, `src/core/realm/soundscape.ts`, `scripts/generate-placeholder-audio.mjs` (append), `public/audio/sfx/realm/*.wav`, `public/audio/sfx/feedback/*.wav`, tests

- Add the 16 events of §9.1 and their paths. Change only the four `feedback.*` catalog paths Spec 04 uses from `.mp3` to `.wav`. Leave the other five stale entries (`ui.button-hover`, `ui.modal-open`, `ui.modal-close`, `opening.wind-soft`, `opening.page-turn`) as they are and list them in the test as known-missing so the list cannot grow unnoticed.
- Generator: new recipes only. The new code writes a file only if it does not exist, and is run only for the new names. No existing audio file is regenerated or replaced.
- New placeholders: the 16 realm SFX and the four feedback SFX, soft attacks (at least 20 ms), peaks at most 0.875 times the music peak.
- `soundscapeFor(config.audio, level, restoredAmbience?)`: stable and memoised per (realm, level band). It uses the two configured layers, and adds the optional third layer on channel 2 from level 2 only when one is given.

**Acceptance:** every `SfxEvent` has a catalog entry (existing exhaustive-test style); every catalog path used by Spec 04 (the 16, the four feedback events, `ui.button-click`) exists on disk and is WAV; no clipping; the peak ratio test passes; `soundscapeFor` tests with and without a restored layer; no code calls `setVolume`; the hash of every pre-existing file in `public/audio` is identical to the baseline; existing audio tests untouched and passing.
**Traces:** REQ-R07-01 to R07-11, R10-06 · **Est.** 4.5 h

### 1.8 Stage and depth primitives

**Depends on:** 1.3, 1.6 · **Files:** `src/ui/{ParallaxStage,StageLayer,LightingRig,AmbientParticles,Cuboid,Extrusion}/`, `src/core/realm/hooks/{useRealmMotion,usePageVisible,useStageParallax,useLookAt}.ts`, tests

- `ParallaxStage`: perspective container, camera CSS variables, palette custom properties (`--art-*`, §3.13), layer slot, `data-detail`, `data-still`, `data-paused`.
- `StageLayer`: depth prop, `<img>` art, `aria-hidden`.
- `LightingRig`: beams, point glows, rim colour from `LightingRigConfig`.
- `AmbientParticles`: seeded, capped by detail level (24, 12, 8, 0).
- `Cuboid`, `Extrusion`: CSS 3D with three-tone faces; flat in lite; no rotation in still.
- Hooks as §3.7. Parallax writes CSS variables in rAF and never sets React state.

**Acceptance:** particle counts obey the caps in each mode; no `preserve-3d` on the stage root (test on class names or style); parallax listener removed on unmount; `data-paused` follows the page visibility mock; `Cuboid` count warning in dev when over 12; reduced motion renders no animation class on any primitive.
**Traces:** REQ-R06-01 to R06-03, R06-06, R09-02 to R09-04, R09-07 · **Est.** 6 h

### 1.9 Interaction primitives

**Depends on:** 1.3, 1.5 · **Files:** `src/ui/{Hotspot,PlacementBoard,ActivityFrame,ActivityTray,SpeechBubble,FeedbackBurst,ProgressLanterns,RealmToolbar,LiveAnnouncer}/`, tests

Build each as described in §3.8 and §3.12, each with a barrel and test.

- `PlacementBoard` wraps `placement.ts`. Pointer input goes through a small `useDragPiece` hook (one pointer, `transform` from `requestAnimationFrame`, no Framer `drag`). The glide back uses Framer `animate()`. Tap and keyboard use button semantics.
- `SpeechBubble` with the pure `placeBubble(anchorRect, bubbleSize, avoidRects, viewport)` of §3.12.
- `RealmToolbar` holds the Back button and the Still scene toggle only. There is no `SoundMixer` and no sound control of any kind.
- The Still scene toggle (A5) is user-controlled and session-scoped, defaults to on under `prefers-reduced-motion`, and sets `data-still` so non-essential continuous animation (loops, drifting particles, parallax, camera drift) stops. Every interaction keeps working and meaningful feedback stays, as short opacity changes. A test completes a full activity round with the toggle on and checks that feedback glyphs and captions still appear. The Opening and the Atlas are not touched.

**Acceptance:** every interactive element at least 44×44 (class assertions); keyboard-only placement works end to end; a piece dropped outside returns; every feedback component renders text alongside any glyph; `placeBubble` tests cover all four sides, the reserved corner, hotspot circles, the activity frame and the docking fallback; a bubble never changes focus, dismisses by button, tap and Escape, never times out, and repeats from the character button; bubble text reaches only the realm's single live region; contrast of bubble colour pairs; `ProgressLanterns` accessible text matches state, shows no numbers and never mentions a threshold; no component uses `DialogBox` or a parchment-pale background.
**Traces:** REQ-R02-04 to R02-09, R02-11, R03-02 to R03-04, R03-10 to R03-14, R04-02, R04-08, R08-03, R08-08 · **Est.** 8 h

### 1.10 Shell, transition shell, finale layer and run hooks

**Depends on:** 1.2, 1.4, 1.7, 1.8, 1.9 · **Files:** `src/ui/{RealmShell,RealmTransitionShell,FinaleLayer}/`, `src/core/realm/hooks/{useRealmProgress,useActivityRun,useRealmAudio}.ts`, a test-only fixture realm in `src/ui/RealmShell/__fixtures__/`, tests

- `RealmShell` as §3.6 using a fake `RealmSceneSpec` in tests. It claims the soundscape, mounts the stage, hotspots, character, tray, lanterns and toolbar, runs transition and greeting, opens an activity (camera focus, lazy view), handles round, completion, reveal and finale, and cleans up.
- `useActivityRun` ties `activityMachine`, `hintLadder`, `adaptiveTier`, `contentPicker` and the store calls.

**Acceptance (using the fixture):** open and exit an activity by keyboard; completing 4 rounds calls `completeChallenge` once and updates lanterns; completing a second activity triggers the finale exactly once; a reload shows the right state without replays; `markVisited` is not called when already visited; entry transition is skippable and at most 2.5 s; mount and unmount 10 times leaves listener and timer counts unchanged; unmounted shell releases the soundscape; chrome area at 1366×768 is at most 18% (layout calculation test).
**Traces:** REQ-R01-07, R01-08, R02-01 to R02-08, R03-01, R05-03, R05-06, R07-01, R09-08 · **Est.** 6 h

### 1.11 Cross-realm import rule

**Depends on:** 1.0 · **Approved (D13)** · **Files:** `eslint.realmZones.js` (new, the one definition of the zones), `eslint.config.js` (the only edit: import the zones and enable `import/no-restricted-paths`), `src/core/realm/crossRealm.lint.test.ts`

Implement §3.14 using the plugin already installed (no new dependency). First run the new rule against the current tree; the tree must stay at 0 errors and 0 warnings. If the rule cannot see dynamic imports, add a `no-restricted-imports` pattern for that case only and record which mechanism covers which case.

**Acceptance:** `npm run lint` still reports 0 errors and 0 warnings; the test builds a minimal ESLint configuration from the same zones module and lints code strings. These fail: `@realms/<Other>/…`, `@/realms/<Other>/…`, a relative `../../<Other>/…`, a dynamic `import()` of another realm, `src/core` importing a realm's `components/…`, a realm importing `@/scenes/Atlas/…`. These pass: own-realm imports, `@core`, `@ui`, `@/hooks`, `@assets`, `realmRegistry`, and `realm.config.ts` or `scene.tsx` imported from `src/core`; the existing `no-restricted-imports` block is unchanged.
**Traces:** REQ-R10-02, R10-03 · **Est.** 2 h

### 1.12 Budget script and realm test kit

**Depends on:** 1.4 · **Files:** `scripts/check-realm-budget.mjs`, `src/core/realm/testKit.tsx`, `hotspotLayout.ts` and test

- Budget script (like `check-atlas-budget.mjs`): per realm JS gzip, shared foundation, hub art, per activity art, decoded size estimate, fails above REQ-R09-05 limits.
- Test kit: mock Howler, `matchMedia`, `ResizeObserver`, rAF, `IntersectionObserver`-free; helpers to render a realm at the three test stages; `renderRealm(id, { level, still, lite })`.
- `hotspotLayout` helper that checks hit diameter (at least 124 units), the central column, no overlap, and clearance from the L6 layer.

**Acceptance:** script runs on the current build and reports the realm placeholders as under budget; test kit used by tasks 1.9 and 1.10 tests without duplication; helper tests with fixtures passing and failing.
**Traces:** REQ-R02-03, R09-05, R17-03, R17-04 · **Est.** 2.5 h

### 1.13 Apply the approved A1 sentence

**Depends on:** your go-ahead for Phase 1 · **Files:** `.kiro/steering/design-system.md` (one sentence, nothing else)

- A1 (approved, narrowed): add one sentence to the animation conventions: `linear` timing is allowed only for constant-rate mechanical rotation (continuously turning gears, wheels, propellers), never as a general default. Hub turns 60–90 s, running machines 8 s or slower. No other rule text changes.
- Nothing else is edited in steering now: A2 and A4 rejected, A3 deferred until after Checkpoint 2, A5 and A6 are implemented as a requirement and a test, A7 waits for task 8.5.

**Acceptance:** the protected-files check shows exactly one steering file changed, with exactly one added sentence; `coding-standards.md` and `realm-authoring.md` unchanged.
**Traces:** REQ-R06-12 · **Est.** 0.5 h

### Checkpoint 1 — foundation review

**Requires your review:** the test report and a short headless screenshot sheet of the fixture shell at three sizes; the `SpeechBubble` look; the Still scene behaviour; the single added A1 sentence. **Do not start Phase 2 before approval.**

---

---

## Phase 2 — Whispering Wilds (the first full realm)

### 2.1 Realm spec, config and registration

**Depends on:** Checkpoint 1 · **Files:** `src/realms/WhisperingWilds/{scene.tsx,whisperingWilds.spec.ts,realm.config.ts (audio paths),index.ts,content/lines.ts}`, tests

- Correct the config audio path strings to the WAV paths of design 9.1 (music, the two ambience layers, and the two unused SFX fields; no third layer goes in the config). Add `content/palette.ts` (§9.5) and, provisionally, `restoredAmbience` to the spec. Add `ActivityDefinition`s (§3.5 ids, 5.1 hotspots), the lighting rig, the discoverables list, and the loader target.
- `scene.tsx` default export wraps `RealmShell`.

**Acceptance:** `hotspotLayout` test passes for the three hotspots; realm config still satisfies `RealmConfig`; the Atlas test files still pass; character lines pass `findForbidden` and the 12-word limit.
**Traces:** REQ-R11-01, R02-03 · **Est.** 2.5 h

### 2.2 Environment art (placeholder SVG)

**Depends on:** 2.1 · **Files:** `src/assets/scenes/realms/whispering-wilds/*.svg` (L0–L7, hidden grove, golden leaves, glint sprites, 12 curiosity and prop sprites)

Hand-written SVG per §5.1. 1600×900 viewBox, gradients only, no filters or foreignObject, safe-area respected, reusable sprites kept small.

**Acceptance:** an art-check script test (extending the Atlas approach) confirms viewBox, no `<filter>`/`<foreignObject>`, size within budget, `aria-hidden` use in components; contact sheet generated into `.verify/` for your review. **Requires your review (Checkpoint 2).**
**Traces:** REQ-R06-01, R06-06, R06-08, R09-05, R09-06 · **Est.** 9 h

### 2.3 Environment component

**Depends on:** 2.2, 1.8 · **Files:** `components/WildsEnvironment.tsx` and sub-components (`PathLayer`, `TreeLayer`, `PondReflection`, `MushroomClusters`, `RuneRings`, `Curiosities`), tests

Implements layers, lighting, particles, ambient animation, restoration sets (§5.1 table), reveals per activity, curiosities with reactions.

**Acceptance:** each level 0–3 and each completed-set variant renders the expected layers (test by data attributes); at most 3 attention animations; animated element count within 60 (full) and 20 (lite); curiosities are keyboard reachable and have names; still mode has no animated classes.
**Traces:** REQ-R02-01, R02-02, R05-05, R06-04 to R06-07 · **Est.** 6 h

### 2.4 Salem

**Depends on:** 1.8 · **Files:** `characters/Salem.tsx`, part components, tests

Part-based SVG cat with the animations in §7.1 (idle, walk, think, point, happy, look-at).

**Acceptance:** poses switch through `CharacterApi`; the eyes follow a target via CSS variables; in still mode, poses change without motion; `aria-hidden` on the SVG with the speaker named by the bubble; no frightening features (review checklist). **Requires your review (art).**
**Traces:** REQ-R06-09, R06-10 · **Est.** 4 h

### 2.5 Transition and greeting

**Depends on:** 2.3, 2.4 · **Files:** `components/FirefliesGather.tsx`, tests

**Acceptance:** at most 2.0 s (2.5 s ceiling), skippable by press, uses only transform and opacity, still variant is a 0.4 s fade, the greeting plays on first entry only (stored `discovered` is empty and no activity discovered), later entries show a silent gesture.
**Traces:** REQ-R01-07, R01-08 · **Est.** 2 h

### 2.6 Lost Forest Paths

**Depends on:** 2.1, 1.9, 1.10 · **Files:** `challenges/LostForestPaths/{LostForestPaths.tsx,rules.ts,content.ts,*.test.ts}`

Rules and content per §6.1 (at least 6 puzzles per tier, 3 kinds each). Board with stone `Cuboid`s and path slots.

**Acceptance:** `patternFits`, odd-one-out, footprint and missing-piece rules tested for all content; no puzzle has more than 3 gaps or 5 stones; the activity completes by keyboard only; hint ladder reaches guided completion; completion calls `completeChallenge('whispering-wilds','lost-forest-paths')` once; reveal visible in the environment; forbidden-word scan passes; every symbol has a shape and a mark.
**Traces:** REQ-R11-02, R03-06 to R03-10, R04-x, R08-x · **Est.** 6 h

### 2.7 The Firefly Sequence

**Depends on:** 2.1, 1.9, 1.10 · **Files:** `challenges/FireflySequence/…`

Per §6.2: watch phase scheduler (pure, fake timers in tests), tap phase, replay-up-to-miss rule, "Watch again".

**Acceptance:** cue duration at least 0.9 s with 0.3 s gaps, nothing flashes above 3 per second; a miss replays the sequence up to the miss and continues from there; sequences never lengthen inside a round; a round can never time out; each cue has shape, number and light; keyboard and live-region behaviour tested; reduced motion uses opacity only; completion and reveal tested.
**Traces:** REQ-R11-03, R08-06 · **Est.** 5 h

### 2.8 The Ancient Tree's Riddles

**Depends on:** 2.1, 1.9, 1.10 · **Files:** `challenges/AncientTreeRiddles/…`

Per §6.3: attribute model (`object → attributes`, `clue → predicate`), examine and offer flows, at least 18 objects and 6 riddles per tier.

**Acceptance:** every riddle has at least one satisfying object and at most one in tier 1 and 2 (uniqueness test); negation and group clues handled; ruled-out objects show a short reason; examine is free and unlimited; completion lights four trunk symbols; tests for all tiers; forbidden-word scan.
**Traces:** REQ-R11-04 · **Est.** 6 h

### 2.9 Finale and restoration reveals

**Depends on:** 2.3 to 2.8 · **Files:** `components/WildsFinale.tsx`, tests

Beats in §5.1 using `FinaleLayer`.

**Acceptance:** plays once when the second activity completes; skippable; replay button after `finaleSeen`; lasts at most 8 s; captions always visible; music and ambience play on unchanged and nothing calls `setVolume`; still variant tested; final state equals level-2 environment.
**Traces:** REQ-R05-06, R11-05 · **Est.** 3.5 h

### 2.10 Wilds audio

**Depends on:** 2.1, 1.7 · **Files:** generator recipes (new names only), `public/audio/music/whispering-wilds.wav`, `public/audio/ambience/whispering-wilds/{wind-leaves,forest-distant}.wav`, and `golden-chimes.wav` only if it passes the listening test, tests

**Acceptance:** three required files exist and are WAV; the optional third layer is added only if all four conditions of design 9.1 hold (meaningful atmospheric improvement; does not obscure gameplay sounds or cues; no unpleasant or confusing combination; passes the listening test and a performance check) and it is quieter than the other two (**Requires your review**; otherwise it is dropped and `restoredAmbience` stays unset); loops are seam-trimmed (test compares the first and last samples); no clipping; music peak above the SFX ratio; every audio path in the config and spec exists; existing audio hashes unchanged; the realm plays silently when audio is muted. **Requires your review (listen).**
**Traces:** REQ-R07-x · **Est.** 2 h

### 2.11 Realm tests

**Depends on:** 2.3 to 2.9 · **Files:** `WhisperingWilds.scene.test.tsx`, `wilds.a11y.test.tsx`

**Acceptance:** route renders the realm; one `h1`; Back button; tray lists three activities; lanterns match store; entry from a fixture Atlas path; still and lite variants; Escape behaviour; cleanup after 10 mounts; chrome area at most 18%; layout at three stages; `AudioControls` corner empty.
**Traces:** REQ-R17-02, R17-03 · **Est.** 4 h

### 2.12 Performance measurement and the Wilds gate report

**Depends on:** 2.2 to 2.11 · **Files:** `.verify/wilds-perf.mjs`, a short report in `.verify/` (the formal report is written in phase 8)

Measure frame times (idle and in each activity) in headless Edge with CPU throttling at 1×, 4× and 6×, as in Spec 03. Run `check-realm-budget.mjs`.

**Acceptance:** numbers reported honestly with the median and 5th percentile; budgets met or the shortfall listed with a proposed fix; lite mode verified to switch under throttling.
**Traces:** REQ-R09-x · **Est.** 3 h

### Checkpoint 2 — the Wilds gate

**Requires your review:** play all three activities and the finale; art contact sheet; listen to the audio; perf numbers; a keyboard-only run; a reduced-motion run; a phone-size look. **Decisions at the gate:** which shared patterns stay, which change in the foundation before phases 3 to 7, and recalibrated estimates for phases 3 to 7. **Do not start Phase 3 before approval.**

---

## Phases 3 to 7 — the other five realms

Each phase has the same eleven task slots as phase 2. The slots below name only what is specific. Every slot's acceptance criteria are the phase 2 criteria applied to that realm, plus those listed here. Each realm starts by updating its `realm.config.ts` audio paths and adding `scene.tsx`, and each ends with a checkpoint like Checkpoint 2 (without the pattern decisions).

Slots: **x.1** spec, config, registration. **x.2** art. **x.3** environment. **x.4** characters. **x.5** transition and greeting. **x.6–x.8** the three activities. **x.9** finale and reveals. **x.10** audio. **x.11** realm tests and performance measurement.

### Phase 3 — Midnight Athenaeum (44.5 h)

| Slot         | Specific work                                                                                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1 (1.5 h)  | Hotspots (690,520), (910,560), (800,670) pass the layout test                                                                                               |
| 3.2 (7 h)    | Stained-glass window, shelf canyon, spiral staircase, books, desk, giant storybook, 5 curiosity sprites                                                     |
| 3.3 (5 h)    | `Cuboid` floating books (at most 8), alphabet blocks for Letter Hunt, moonbeams with dust, 4 restoration sets                                               |
| 3.4 (3.5 h)  | Professor Quill: wings, flight arc, spectacles glint, quill writing                                                                                         |
| 3.5 (2 h)    | "The book opens": cover rotation once, camera dolly into pages, 2.3 s                                                                                       |
| 3.6 (5.5 h)  | **Letter Hunt**: word bank (at least 6 illustrated words per tier, look-alike rule), block placement, 3D blocks, object release                             |
| 3.7 (5 h)    | **Words Come Alive**: word ribbon drag, illustrated cases, transformation animations for at least 18 words                                                  |
| 3.8 (6.5 h)  | **Broken Storybook**: story data (6 per tier), panel art composed from shared sprites, read-through check that returns only misplaced pages                 |
| 3.9 (3 h)    | Finale per §5.2                                                                                                                                             |
| 3.10 (1 h)   | Music and one quiet ambience bed (`room-tone`; no ticking, no `page-turns`, per the one-bed decision in design 9.1), `realm.athenaeum.page`. No third layer |
| 3.11 (4.5 h) | Tests and perf                                                                                                                                              |

Extra acceptance: letters are readable at 200% zoom; b/d, p/q, m/w never share an option set at tiers 1–2 (test); every story has panel text descriptions; every word has an illustration with a name; **Requires your review: educator check of word lists and stories.**

### Phase 4 — Clockwork Crypt (41.5 h in the plan, 42 h by slots, approved earlier; 103 h with amendment A8, see below)

| Slot         | Specific work                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 4.1 (1.5 h)  | Hotspots (690,600), (930,620), (800,360)                                                                                                                     |
| 4.2 (7 h)    | Tower, gears, bridges, pipes, workshops, pendulum, 5 curiosity sprites                                                                                       |
| 4.3 (5 h)    | `Extrusion` gears (at most 6 turning), pendulum, platforms, steam; gears stay still at level 0                                                               |
| 4.4 (3 h)    | Tick-Tock: head turn up to 40°, eyes, wing plates, chest gears                                                                                               |
| 4.5 (2 h)    | "Through the clockwork": three gear faces draw apart, 2.2 s                                                                                                  |
| 4.6 (5.5 h)  | **Repair the Gears**: socket and gear-size model (fits exactly, two-gear combinations), 6 machines per tier                                                  |
| 4.7 (5 h)    | **Number Bridge**: sequence generator with authored curated sets (6 per tier), forward, backward and skip counting                                           |
| 4.8 (5.5 h)  | **Balancing Machine**: `balanceDelta`, tilt angle mapping, every-third-move `notYet` rule, 6 setups per tier                                                 |
| 4.9 (3 h)    | Finale per §5.3 with soft wooden tick no more often than every 1.5 s                                                                                         |
| 4.10 (1 h)   | Music, two ambience layers (`gears-turning`, `steam-and-hum`; no creaks, no heartbeat-like thump, no ticking layer), `realm.crypt.gear-lock`. No third layer |
| 4.11 (3.5 h) | Tests and perf                                                                                                                                               |

Extra acceptance: a test proves tick spacing at least 1.5 s; no skull, tomb or burial shape in art (review checklist); sums and sequences in all content are computed and checked by tests; tilt is bounded at 14°; **Requires your review: maths content and sound.**

#### Phase 4, amendment A8 (revision 0.5, awaiting your approval): Clockwork Crypt visual direction

**This block replaces the Phase 4 slot table above wherever they overlap. Nothing in it starts before you authorise Phase 4 after reviewing the amended spec. Approved Phase 4 gameplay slots (4.6, 4.7, 4.8, 4.9, 4.10) are unchanged. No other kingdom and no completed phase (1 and 2) is modified.**

Effort: **103 h** (the approved slot rows sum to 42 h, the plan table says 41.5 h; see "Estimate review (v0.5)" for the reconciliation and the project total).

**Order and the mandatory visual gate.** Checkpoint 4a stops all further implementation until you approve what it shows.

```
Before Checkpoint 4a (only these slots may run):
  4.0 dependency install and gates
  4.1 config and registration
  4.2a art brief, manifest, intake checklist
  4.2b SVG placeholders and gothic overlays
  4.2c painted-layer intake (your generated files) and composite contact sheet
  4.5s still-render harness
  4.5b pocket watch
  4.5c gear mechanism and portal geometry (stills of the open mechanism and the assembled portal)
        │
        ▼
  CHECKPOINT 4a  — you review, and nothing else is built until you approve
        │
        ▼
After approval: 4.3, 4.4, 4.5, 4.5a, 4.5d, 4.5e, 4.5f, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12
```

| Slot              | Work                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Depends on                    | Est.      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | --------- |
| 4.0               | **Three.js install and gates** (design 5.3.4). After you authorise Phase 4, install `three@0.187.0` and `@types/three@0.187.0` exactly (`save-exact`, no `--force`, no `--legacy-peer-deps`), with the resolved set in design 5.3.4 (eight packages). Measure the six gates. Run the standard verification separately (`npm ci`, `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`, `npm audit --omit=dev` and a full `npm audit`). Update `DEPENDENCIES.md` with every package, version, licence and reason. If any gate fails: revert the install, record the result, ship the CSS entrance, skip 4.5s, 4.5a to 4.5e           | your authorisation of Phase 4 | 4 h       |
| 4.1               | Realm config audio paths, `scene.tsx`, registration, hotspots (690,600), (930,620), (800,360) pass the layout test                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 1.x                           | 1.5 h     |
| 4.2a              | **Art brief and layer manifest** for your ChatGPT work: per layer the exact box, aspect ratio, pixels, alpha rule, what is allowed and forbidden in the picture (design 5.3.5 intake rules), file names and the manifest `content/layers.ts`; the Crypt palette including `wine-red`; a composite contact-sheet script (`.verify/crypt-composite.mjs`) that stacks whichever of SVG or WebP exists per layer and overlays the hotspot circles                                                                                                                                                                                            | 4.1                           | 3 h       |
| 4.2b              | **SVG placeholder layers and gothic overlays**: one vector placeholder per layer at the same box, taller Clockhouse silhouette, pointed windows, stained-glass panes, ironwork, wine-red banners, 5 curiosity sprites, lamps                                                                                                                                                                                                                                                                                                                                                                                                             | 4.2a                          | 8 h       |
| 4.2c              | **Painted-layer intake and integration**: validate each file you deliver (WebP, exact size, alpha present where required, budget), the layer loader (decode, swap over the placeholder, progressive order), `check-realm-budget.mjs` extension, up to two revision rounds with you per layer group, and the composite contact sheet with the real art                                                                                                                                                                                                                                                                                    | 4.2b, your art files          | 8 h       |
| 4.5s              | **Still-render harness**: a script that renders the watch and the portal at fixed times in headless Edge at 1366×768 and 1920×1080 and writes PNG stills to `.verify/crypt-stills/`                                                                                                                                                                                                                                                                                                                                                                                                                                                      | 4.0                           | 1.5 h     |
| 4.5b              | **Pocket watch** (design 5.3.3): case, bow, crown, chain, dial, raised numerals, hands, crystal, the sleepy face, engraving textures. Stills: closed (front, three-quarter), a face close-up, open                                                                                                                                                                                                                                                                                                                                                                                                                                       | 4.5s                          | 9 h       |
| 4.5c              | **Gear mechanism and portal geometry**: five instanced rings with spokes, teeth, rivets and brass and copper materials. Stills: the open mechanism with the rings separated, and the assembled portal. The motion between them is built later in 4.5d                                                                                                                                                                                                                                                                                                                                                                                    | 4.5b                          | 6 h       |
| **Checkpoint 4a** | **Mandatory visual gate. Requires your review of:** (1) the pocket watch stills, (2) the face design and its parameters, (3) the open gear mechanism, (4) the assembled portal, (5) the environment artwork as a layered composite with the hotspot circles drawn on top, at 1366×768, 1920×1080 and a 568×320 crop. If the generated art is not delivered yet, the composite shows the SVG placeholders and this item stays open. **Decisions:** keep, soften or remove the face; accept or change each layer; accept the resolution and format against the measured budget. **No later slot starts until all five items are approved** | 4.0 to 4.2c, 4.5b, 4.5c       |           |
| 4.3               | `Extrusion` hub gears (at most 6 turning), pendulum, platforms, steam, fog bands, waterfall shimmer, floating numerals; gears stay still at level 0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Checkpoint 4a                 | 8.5 h     |
| 4.4               | Tick-Tock: head turn up to 40°, eyes, wing plates, chest gears (unchanged)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Checkpoint 4a                 | 3 h       |
| 4.5               | CSS "Through the clockwork" transition (three gear faces, 2.2 s). It is the repeat-entry transition and the fallback for every case in REQ-R13-09                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Checkpoint 4a                 | 2 h       |
| 4.5a              | **Entrance engine and progress flag**: decision function (all fallbacks), lazy loader with the 2 s ready rule, the top-level `entranceSeen` progress property with its migration, pure `entranceTimeline.ts`, skip handling (press, key, Skip button), live region, lifecycle and disposal, one-context check, the `three` lint restriction, the Atlas-context wait. Files: `src/realms/ClockworkCrypt/entrance/`, `src/core/types/progress.ts`, `progressStore.ts`, `eslint.realmZones.js`                                                                                                                                              | Checkpoint 4a                 | 7 h       |
| 4.5d              | **Choreography**: ring separation and assembly motion, lighting, fog, dust, camera spline, brightness ramp, hand-off to the DOM valley, caption lines                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | 4.5a, 4.5c                    | 6 h       |
| 4.5e              | **Entrance tests and measurement**: timeline, face, fallbacks, skip, lifecycle, flag behaviour, colour-literal scan; `.verify/crypt-entrance-perf.mjs`, `.verify/crypt-entrance-luma.mjs`, memory peak                                                                                                                                                                                                                                                                                                                                                                                                                                   | 4.5d                          | 5 h       |
| 4.5f              | **World reveal and songbirds**: the 3 s reveal, six songbirds in three lanes both ways (one-time, first-entry only), perching, numerals fade-in, reuse of the bird in the finale                                                                                                                                                                                                                                                                                                                                                                                                                                                         | 4.2c, 4.3, 4.5a               | 6 h       |
| 4.6               | **Repair the Gears** (as approved)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 4.3                           | 5.5 h     |
| 4.7               | **Number Bridge** (as approved)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 4.3                           | 5 h       |
| 4.8               | **Balancing Machine** (as approved)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | 4.3                           | 5.5 h     |
| 4.9               | Finale per §5.3, soft wooden tick no more often than every 1.5 s (as approved)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | 4.5f                          | 3 h       |
| 4.10              | Music, two ambience layers, `realm.crypt.gear-lock`. No sound for the entrance. No third layer (as approved)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | 4.1                           | 1 h       |
| 4.11              | Hub tests and performance (animated and layer caps, hotspot layout, budgets, keyboard and DOM interaction)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 4.2c to 4.9                   | 3.5 h     |
| 4.12              | **Close-out**: the one steering sentence in `design-system.md` (design 5.3.8), `DEPENDENCIES.md` final figures, the protected-files allowed list, notes for `as-built.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                | 4.5e, 4.11                    | 1 h       |
|                   | **Phase 4 total**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |                               | **103 h** |

Subtotals: before Checkpoint 4a 41 h (4 + 1.5 + 3 + 8 + 8 + 1.5 + 9 + 6); after it 62 h. Check: 41 + 62 = 103.

**Scope notes (v0.6).** (1) Slot 4.5a also builds the optional **"Watch the entrance again"** control (REQ-R13-25, design 5.3.10) and slot 4.5e tests it, including the 18% chrome measurement. The work is expected to fit inside those slots and inside the stated 90 to 120 h range, so the approved 103 h and 407 h stand. If it does not fit, it is reported as a variance and not absorbed silently. (2) Slot 4.2c checks every delivered layer for genuine alpha and for halos, rectangular edges and seams, and Checkpoint 4a shows those checks (D39).

**What is authorised now (v0.6).** Only the slots needed to produce the review materials without installing anything: 4.2a, 4.2b, the SVG-and-composite part of 4.2c, and the hotspot and palette data of 4.1. The watch and portal stills (4.5s, 4.5b, 4.5c) need Three.js, which 4.0 installs, so they wait for your authorisation to install. Checkpoint 4a cannot close until those stills exist.

**Conditions that apply to every Phase 4 slot (your conditions, recorded):**

- The approved gameplay, activity requirements, restoration states, Tick-Tock, hotspots and audio plan are preserved.
- Interaction stays DOM-based and keyboard accessible. Hotspots, the tray, activities, Tick-Tock and the birds are DOM or SVG elements above the layers. The Three.js canvas is `aria-hidden`, exists only during the entrance and never holds focus or input.
- The CSS fallback stays complete and is tested on its own.
- No budget (asset, bundle, memory or performance) is exceeded without your explicit approval. A slot that would exceed one stops and asks. Budgets in design 5.3.5 and REQ-R13-12 are hard limits, not targets.
- No other kingdom and no completed phase is modified. The protected-files check (1.0) is extended to hash the five other realm folders and all Phase 1 and Phase 2 files, and fails on any change outside the A8 allowed list.

**Acceptance for the amended Phase 4 (in addition to the approved criteria):**

- All gates of 4.0 pass and are recorded, `DEPENDENCIES.md` is updated, or the CSS entrance ships and no dependency is added.
- A first entry plays the cinematic for about 7 s (6.5 to 7.5 s). Skipping by press, key or the 44 px Skip button reaches the interactive valley within one frame. A repeat entry plays the 2.2 s CSS transition. Every condition of REQ-R13-09 plays the CSS transition and never loads `three`.
- `entranceSeen` is a top-level progress property. `RealmProgress` and `RealmActivityProgress` are unchanged (a type test compares their keys with the baseline). Saves from Spec 01, 02, 03 and Phase 1 and 2 of this spec load with `entranceSeen` defaulted to false for all six realms and every older field intact. Tests cover first entry, a subsequent visit, a skip, an aborted or fallback entry (flag not set), a reload mid-entrance (plays again), reset (plays again), garbage values (sanitised) and the other five realms ignoring the flag.
- The songbird crossing happens only in the first-entry reveal (flag false at entry), never in Still scene or under reduced motion, never on repeat entries and never as continuous ambient motion. After it the birds perch.
- No flash, no region over 10% changing brightness by more than 20% faster than 0.3 Hz, hands at most 1 revolution per second, no roll beyond 1.2°.
- The watch face passes the child-safety checklist and the face-parameter test. No skull, tomb, burial, red eye or horror imagery in any Crypt asset.
- Decoded art at most 36 MB, total art transfer at most 2.5 MB, first-frame art at most 450 kB, entrance chunk at most 180 kB gzip, in one lazy chunk that no other bundle imports. Atlas, Opening and Society bundles unchanged.
- Entrance median 45 fps and 5th percentile 30 fps at 1366×768 (headless Edge, 4× throttle). Real-device result **Requires your review**.
- One WebGL context at a time. Ten mount, play and end cycles leave listener, timer and context counts at baseline.
- Every painted layer has a same-box SVG placeholder. The hotspot layout test, the 18% chrome cap, the 60 and 16 animated and composited caps and all accessible names still pass. The activities are playable by keyboard alone.
- Wine-red appears only on decoration (scan and review). Birds are small brass songbirds. Numerals are `aria-hidden` and carry no answers.
- **Requires your review:** Checkpoint 4a (all five items), the full entrance on your machine, the final painted valley, and the finale.

#### Phase 4 progress and as-built notes

These notes feed `as-built.md`, which is written at the end of the phase (task 4.12).

**Task 4.1: approved by you (28 November 2026).** The hub screenshot `.verify/crypt-stills/hub/hub-level0-1366x768.png` after the review fix below is the visual baseline: composition, palette, the eight layers, the activity markers, the numeral positions, the plaque behaviour and the hotspot placements are not changed without a genuine defect. The Crypt hub runs inside `RealmShell` at `/realm/clockwork-crypt`. No registration file changed: `realmLoaders.ts` and `realmRegistry.ts` already pointed at the Crypt.

| Item        | State                                                                                                                                                                                                                             |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scene.tsx` | Renders `RealmShell` with `clockworkCryptSpec` (it was `RealmPlaceholder`)                                                                                                                                                        |
| Realm spec  | `clockworkCryptSpec.ts`: the three activities with the approved hotspots (690,600), (930,620), (800,360), hit diameter 132, focus zoom 1.18, lighting, palette, five curiosities, `successGlyph: "star"`                          |
| Text        | `content/lines.ts`: greeting, activity titles, hooks, instructions, hotspot labels, reveal captions, finale captions. Scanned by the scene test. Not yet reviewed by an educator (REQ-R19)                                        |
| Layout      | `content/layout.ts` adds `FOCUS_ZOOM`, `TICK_TOCK_AT` (940, 470) and `CHARACTER_BUTTON_OFFSET`. The hotspots and Tick-Tock's button pass `hotspotLayoutProblems` together, clear of the L6 foreground; no curiosity overlaps them |
| Environment | The existing `CryptEnvironment` and `components/environment/*` are used unchanged: eight layers, restoration levels 0 to 3 by activity set, five curiosities, motion caps                                                         |
| Audio paths | **Not done in 4.1.** `realm.config.ts` keeps its old `.mp3` paths, which play as silence. No Crypt music or ambience file exists yet, and task 4.10 creates them and sets the paths at the same time                              |

**Stand-ins (each marked with a `// Spec 4:` comment in the code):**

| Stand-in                                            | File                           | What it does now                                                                                        | Replaced by                                                                |
| --------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `StandInCharacter`                                  | `components/standIns.tsx`      | Draws nothing. The shell's character button still carries the name "Tick-Tock" and repeats the greeting | **4.4** Tick-Tock                                                          |
| `StandInTransition`                                 | `components/standIns.tsx`      | A 0.4 s fade from the night-deep veil                                                                   | **4.5** "Through the clockwork" (and 4.5a for the first-entry cinematic)   |
| `WakingMachine` view, used for all three activities | `challenges/WakingMachine.tsx` | A close-up that says "This machine is still waking up. Come back soon!" and asks nothing of the child   | **4.6** Repair the Gears, **4.7** Number Bridge, **4.8** Balancing Machine |
| `StandInFinale`                                     | `components/standIns.tsx`      | Draws nothing; `FinaleLayer` shows the two captions and caps the length                                 | **4.9** the Clockhouse finale                                              |

**Checks (28 November 2026).** Logs are in `.verify/c41-*`.

| Check                                      | Result                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx vitest run src/realms/ClockworkCrypt` | 3 files, 70 tests passed                                                                                                                                                                                                                                                                                                                                                                                                               |
| `npm run lint`                             | Exit 0                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `npx tsc -b`                               | Exit 0                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `npm test` (full)                          | 1,311 of 1,313 passed; 3 files reported failed. All three pass when rerun alone (29 tests): `atlasAssets.test.ts` failed only because the run started from a lower-case `c:` path, which breaks its asset glob, and the two 5 s timeouts (`desktopLayout` at 1280 × 720, `realmRoute` "opens whispering-wilds") came from load during the parallel run. No Crypt test failed                                                           |
| `npm run build`                            | Exit 0. The Crypt scene is its own lazy chunk (`scene-*.js`, 52.4 kB, 12.7 kB gzip). The main bundle changed by +0.04 kB gzip (163.70 to 163.74 kB): one more lazy chunk name in the chunk map                                                                                                                                                                                                                                         |
| Protected-files check                      | Fails, with the same eight entries as before task 4.1, none from 4.1: `src/core/audio/audioManager.ts`, `src/core/audio/soundscape.ts`, `src/core/audio/audioManager.gain.test.ts` (new), `src/realms/MidnightAthenaeum/index.ts`, `src/realms/MidnightAthenaeum/realm.config.ts` (Phase 3 audio work), and `package.json`, `package-lock.json`, `DEPENDENCIES.md` (the approved task 4.0 install). Task 4.12 updates the allowed list |
| Browser screenshot                         | `.verify/crypt-stills/hub/hub-level0-1366x768.png` (headless Edge, app build, first visit, level 0). One h1, 8 layers, 51 images, 9 hotspots of 106 to 113 CSS px, 3 tray buttons, 36 running animations (cap 60), no page errors                                                                                                                                                                                                      |

**Review fix (after the first screenshot).** Three changes, nothing else in the environment touched:

- **Floating numerals.** A pure keep-out check (`components/environment/keepOut.ts`) covers each numeral's whole rise against the hotspots, the bridge area, the banners, the curiosities, Tick-Tock's button, the activity markers, the central column and the top and bottom HUD rows. Numerals 2, 4, 5 and 9 moved into the sky over the valley sides (they crossed the wind-up key, banner 5, the brass bird and banner 4). All eight digits stay.
- **Number plaque.** The "1" on the bridge in the first screenshot was the number-plaque curiosity, not a floating numeral. The plaque now shows no digit at rest and turns through 1 to 9 from the first tap, so no number sits on the bridge as a possible hint.
- **Activity markers.** One small static brass marker at the edge of each activity's hit circle (`components/environment/ActivityMarkers.tsx`, positions in `geometry.ts`): a glowing gear below the stopped machine (the existing gear sprite), a lantern on a post at the left end of the bridge gap, and a balance badge under the scale's left pan. They are `aria-hidden`, have no pointer events, add no animation and sit at play depth (0.3) with the hotspot buttons, which stay the only controls.

Browser check at 1366×768 (`.verify/crypt-stills/hub/hub-level0-1366x768.json`): no overlap between any marker or numeral and the greeting bubble, Back, the title, the lanterns, Still scene, the tray or another hotspot; no plaque digit at rest; running animations unchanged at 36. Crypt tests: 3 files, 79 tests passed. **Requires your review:** the look of the hub and the markers, and all Crypt text.

**Task 4.2 (amendment A8 slots 4.2a, 4.2b, 4.2c): implemented as far as it can run without your painted art, waiting for your review.** A8 replaces the original 4.2 slot with these three.

| Slot                                       | State                                                                                                                                                                                                    |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.2a art brief, manifest, composite script | Done before Checkpoint 4a (`crypt-art-brief.md`, `content/layers.ts`, `content/palette.ts`, `.verify/crypt-composite.mjs`). Not changed                                                                  |
| 4.2b SVG placeholders and gothic overlays  | Done before Checkpoint 4a (8 layers and 14 sprites in `src/assets/scenes/realms/clockwork-crypt/`). Not changed                                                                                          |
| 4.2c intake and integration                | Built: header checks, alpha checks, loader, budget-script extension, intake runner. **Open:** no WebP has been delivered, so the two revision rounds and the composite with real art wait for your files |

What 4.2c adds (no dependency; Node built-ins only):

| Part               | File                                                                       | What it does                                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WebP header reader | `src/core/realm/webpHeader.ts` (+ test)                                    | Width, height and alpha from VP8, VP8L and VP8X headers. Pure and import-free                                                                                                                                                                                                                                                                                       |
| Intake rules       | `src/realms/ClockworkCrypt/content/intake.ts` (+ test)                     | Exact manifest pixel size, alpha where required, the three REQ-R13-12 totals (decoded raster 36 MB, total transfer 2.5 MB, first frame 450 kB, with L0, L1 and L4 as first-frame layers), and an alpha report from decoded pixels for D39: genuine alpha, rectangular edges on open sides, light or dark halo fringes. Type-only imports, so Node loads it directly |
| Layer loader       | `components/environment/paintedLayers.ts` (+ test), `CryptEnvironment.tsx` | A relative glob of delivered `*.webp` (empty today). First-frame layers decode together with `img.decode()`, the rest one at a time after them; lite loads only L0, L1 and L4. Each decoded WebP replaces its SVG at the same box, instantly; a failed decode keeps the SVG silently. Nothing blocks input                                                          |
| Budget script      | `scripts/check-realm-budget.mjs`                                           | WebP decoded sizes from the header (all realms); the Crypt is checked against REQ-R13-12 in place of the 400 kB hub-art figure; the entrance chunk (any chunk with Three.js) must be lazy, reached only by dynamic import and at most 180 kB gzip; today it reports "none in this build yet (task 4.5a)"                                                            |
| Intake runner      | `.verify/crypt-intake.mjs`                                                 | Checks every delivered file (header, then pixels in headless Edge) and prints accept or return with reasons, plus the totals. `--self-test` encodes three synthetic WebP files in Edge and checks that each gets the expected verdict                                                                                                                               |

Checks (28 November 2026, logs in `.verify/c42-*`): Crypt and WebP tests 6 files, 99 passed; `npx tsc -b` exit 0; ESLint on `src/realms/ClockworkCrypt` and `src/core/realm` exit 0; intake with no files: "no painted layers delivered yet", art transfer 25.1 kB of SVG; intake self-test passed (good L4 accepted; opaque L3 returned for missing and fake alpha and a hard top edge; L2 at 1600×900 returned, needs 1600×700); `npm run build` exit 0; the hub screenshot at 1366×768 is unchanged from the approved baseline, no overlaps, 36 running animations.

**Open budget finding, waiting for your decision (D37: nothing was changed to make it pass).** `check-realm-budget.mjs` fails one figure: the Crypt's estimated decoded images, 92.8 MB against the Spec 03 limit of 40 MB. It is not caused by 4.2c and has been there since task 4.1 wired the hub, which was not budget-checked then. The task 1.12 estimator counts every SVG file at its viewBox size at a 2× pixel ratio, and the Crypt draws its placeholders as `<img>` SVG files (the Wilds and the Athenaeum draw inline SVG, which counts 0). Measured in the browser from the build, as displayed size × pixel ratio² × 4 bytes over the hub's 52 images: **22.8 MB at 1366×768 and 45.0 MB at 1920×1080** (pixel ratio 1). So the hub's placeholder images are inside 40 MB on a 1366×768 laptop and over it at 1080p. The other 4.2c figures pass: decoded raster 0 MB, transfer 18.8 kB, first frame 18.8 kB.

**Budget finding resolved by your rule (owner decision recorded with the Phase 4 instruction).** The 40 MB decoded-image limit stays a hard limit. It is measured at 1920×1080 and a device pixel ratio of 1, counting the image elements the hub actually renders, not every SVG file at its viewBox at 2×. The task 4.2 vignette fix (L7 drawn as CSS gradients) took the browser figure at 1920×1080 from 45.0 MB to 37 MB over 51 images. `content/renderedImages.ts` computes the same count from the manifest, and `check-realm-budget.mjs` now uses it for the Crypt only. Every other limit and every other realm's estimate is unchanged. A test also checks the worst case with all six painted layers delivered at their manifest pixel sizes.

#### Phase 4 tasks 4.2 to 4.12: as-built (implementation agent)

The owner instructed that all remaining Phase 4 work be carried out without intermediate approvals. **Checkpoint 4a was not signed off item by item.** Items 1 to 4 (watch, face, mechanism, portal stills) exist in `.verify/crypt-stills/entrance/`. Item 5 (the painted environment) stays **open**, because no painted WebP has been delivered. Everything below is built on the approved 4.1 hub without changing its layers, palette, markers, numeral positions, plaque behaviour or hotspots.

| Slot | State                                                         | What was built (files under `src/realms/ClockworkCrypt/` unless named)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 4.2c | Built, **open on art**                                        | Intake, loader and budget tooling as before. The two revision rounds and the composite with real art wait for your WebP files. Until then the approved SVG placeholders show, at the same boxes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 4.3  | Done (already in the 4.1/4.2 environment)                     | Six hub gears (80 s, still at level 0), pendulum (5 s, ±8°), platform (8 s), up to 3 steam puffs, two fog bands, waterfall shimmer at level 3, eight floating numerals. The hub gears stay vector sprites. Design 5.3.2 says "`Extrusion` where kept", so no `Extrusion` was added, to keep the approved look                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 4.4  | Done                                                          | `characters/TickTock.tsx`: head turn up to 40° toward the look target, glass eyes with moving amber irises and a lid-plate blink every 5 s, wing plates open 20° on happy or celebrate, chest gears at 60 s (8 s thinking), a wing-tip point at hint step 3, a small hop. Inline SVG, so it adds no decoded images. No motion under Still scene                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 4.5  | Done                                                          | `components/ThroughTheClockwork.tsx`: three gear faces with a thin extrusion turn 60° in 0.9 s and draw apart while the view travels in (zoom 1.5 → 1.06 → 1), 2.2 s in all; a 0.4 s cross-fade in Still scene                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 4.5a | Done                                                          | `components/CryptEntrance.tsx` (the Crypt's `Transition`), `components/CinematicEntrance.tsx`, `entrance/player.ts`, `components/ReplayEntrance.tsx`, `components/cryptSession.ts`, `decideCryptEntry` in `entrance/entranceDecision.ts`. Covers the decision with every REQ-R13-09 fallback (WebGL is probed only when nothing earlier rules the cinematic out), the 2 s ready rule, skip by press, key or the 44 px Skip button, polite captions, pause when hidden, end after 3 s hidden, context-loss and slow-frame abort (downscale on the first slow window, abort on the third), disposal on every path, `entranceSeen` written only when a first-entry cinematic was on screen, "Watch the entrance again", and the `three` lint zones in `eslint.realmZones.js`. The shell cap for the Crypt is 9.5 s (`entryMaxMs`) |
| 4.5d | Done                                                          | The pure timeline (`entrance/entranceTimeline.ts`) drives the approved stage through `player.ts`. The chain still sways by rolling the whole watch, with no separate chain pivot                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 4.5e | Unit tests done; **browser measurements not run**             | `entrance/entrance.test.ts`, `entrance/entranceSeen.test.ts`, `entrance/threeImports.lint.test.ts`, `components/CryptEntrance.test.tsx`. `.verify/crypt-entrance-perf.mjs`, `.verify/crypt-entrance-luma.mjs` and the memory peak were **not written or run** in this pass (see open items)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 4.5f | Done                                                          | `components/environment/Songbirds.tsx` and `useReveal.ts`. The 3 s reveal (layers L0 to L3 rise in order, window glow fades up, numerals fade in one by one from 1.2 s). Six songbirds cross once in three lanes, three each way, 5 to 8 s each (three in lite), only after a first-entry cinematic, never in Still scene, never on a replay or a repeat entry. They cross and leave the view; the hub's perched brass bird remains the perched state, so no new permanent sprites were added to the approved hub                                                                                                                                                                                                                                                                                                              |
| 4.6  | Done                                                          | `challenges/RepairTheGears/`: 6 machines per tier, a gap button, gears shown by size, dots and (tiers 2–3) numerals. Exact fit, with any pair summing to the gap at tier 3; hint steps 2 and 3; the machine runs at 8 s per turn when repaired                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 4.7  | Done                                                          | `challenges/NumberBridge/`: 6 bridges per tier, computed from start and step. Forward, backward, by 2, 5 and 10, two or three gaps and crossing tens at tier 3. `PlacementBoard`, jump labels at step 2, two extra planks leave at step 3, the bridge extends per plank                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 4.8  | Done                                                          | `challenges/BalancingMachine/`: `balanceDelta`, tilt in proportion capped at 14°, the every-third-move `notYet` rule, 6 setups per tier (all proven solvable by test), "Take it back" on every pan item, the tilt also said in words, a "Level!" caption with a line glyph and a lamp, and a 0.8 s pause                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 4.9  | Done                                                          | `components/CryptFinale.tsx`: "tok" at 1 s, gears glow in a wave near to far, six birds lift off in three arcs at 4 s, the clock face lights from the centre at 5 s and Tick-Tock spreads his wings (5.0 to 6.5 s). Wooden ticks at 1.0, 5.6 and 7.2 s, at least 1.5 s apart (tested), and none after the finale. The ticks reuse `realm.crypt.gear-lock`, because no new SFX event may be added                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 4.10 | Done, **sound requires your review**                          | Recipes in `scripts/generate-placeholder-audio.mjs` wrote `public/audio/music/clockwork-crypt.wav` (20 s), `ambience/clockwork-crypt/gears-turning.wav` (14 s) and `ambience/clockwork-crypt/steam-and-hum.wav` (16 s). 3 written, 41 existing files skipped. No ticking layer, no steady beat, no third layer. `realm.config.ts` audio paths now point at these WAV files                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 4.11 | Unit and DOM tests done; **browser performance pass not run** | Activity, entrance, finale, Tick-Tock, songbird and budget tests (see checks). `content/renderedImages.ts` and the budget-script change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 4.12 | Done except the as-built file                                 | The design 5.3.8 sentence was added to `design-system.md`. The protected-files allowed list in `.verify/spec04-protected-check.mjs` gained the A8 entries. `DEPENDENCIES.md` final figures and the as-built notes are below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

**Files the agent could not delete** (the tool refused file deletion). Each is unused, imports nothing that matters and is in no bundle: `challenges/WakingMachine.tsx`, `components/standIns.tsx`, `challenges/boardKit.tsx` (an empty module left after a rename to `BoardParts.tsx`). **Please delete these three.**

**Known gaps, not hidden:**

- The Atlas sea's context counter (`activeSeaContexts`) lives in `src/scenes/Atlas`. Realms may not import it (lint zone 3), and Atlas files may not change. So the entrance relies on the Atlas releasing its context when it unmounts, which happens before the realm route renders. It does not run the 300 ms wait in code. `activeEntranceContexts()` counts the entrance's own contexts.
- Not run: the entrance performance measurement (median 45 fps and 5th percentile 30 fps at 1366×768 with 4× throttle), the luma check, the GPU memory peak, the entrance chunk size in a real build with the engine, real-device and screen-reader checks, and a fresh browser screenshot of the hub with Tick-Tock.

**Requires your review:** Checkpoint 4a items 1 to 5; the full entrance on your machine; Tick-Tock's look; the three activity boards; the finale; the three new sounds; all Crypt maths content and text (not yet reviewed by an educator, REQ-R19).

### Phase 5 — Thornveil Conservatory (44.5 h)

| Slot         | Specific work                                                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 5.1 (1.5 h)  | Hotspots (800,650), (680,420), (930,430); names: Madame Wisteria Thorne and Fennel (provisional)                                                                                     |
| 5.2 (7.5 h)  | Glasshouse nave, iron ribs, plants, ponds, terrariums, statue wall, 5 curiosity sprites. **T1:** the outdoor garden around the glasshouse with the three destinations (design 5.4.1) |
| 5.3 (5.5 h)  | Plant growth parts, petal rotation, glass domes, butterflies (3 depths), droplets                                                                                                    |
| 5.4 (3.5 h)  | Keeper and Fennel with the animations in §7.4                                                                                                                                        |
| 5.5 (2 h)    | "The glasshouse doors open". **T1:** replaced by the thorn-gate entrance cinematic (design 5.4.1)                                                                                    |
| 5.6 (6 h)    | **Grow the Moonflower**: need model (soil, water, light, care check), plant state machine, 6 sets per tier                                                                           |
| 5.7 (5.5 h)  | **Perfect Habitat**: animal and habitat data (`habitatsFor`), reasons text, multiple valid habitats                                                                                  |
| 5.8 (5 h)    | **Shadow Experiment**: shadow geometry function (simple, tested), rail stops, lamp notches, target coverage tolerance                                                                |
| 5.9 (3 h)    | Finale per §5.4                                                                                                                                                                      |
| 5.10 (1.5 h) | Music, two ambience layers (`birdsong`, `water-gentle`), `realm.conservatory.water`. `night-bloom-shimmer` only if all four conditions of design 9.1 hold, otherwise two layers      |
| 5.11 (3.5 h) | Tests and perf                                                                                                                                                                       |

Extra acceptance: shadow geometry property tests (monotonic: nearer the lamp is larger; higher lamp is shorter); no plant dies; each science statement is tested to exist in a reviewed data file; **Requires your review: educator check of all science statements.**

#### Phase 5 progress and as-built notes

These notes feed `as-built.md` at the end of the phase (task 5.11).

**Amendment T1: approved by you (1 December 2026).** The hub is an outdoor botanical garden around the Grand Conservatory, and its entry is the thorn-gate cinematic (design 5.4.1). The three activity ids, their hotspot positions and the keeper's names are unchanged.

| Destination                  | Activity id           | Hotspot    |
| ---------------------------- | --------------------- | ---------- |
| The Ancient Seed Vault       | `grow-the-moonflower` | (800, 650) |
| The Whispering Pond          | `perfect-habitat`     | (680, 420) |
| The Curious Plant Laboratory | `shadow-experiment`   | (930, 430) |

_Superseded: the slot table, checks and open items below record the hub-foundation state of 1 December 2026 and are kept for history. The current state is in "Phase 5 completion notes" after them._

**Slot state.** "Built" means the code exists and its tests pass; it is not a checkpoint approval. Checkpoint 5 has not been held.

| Slot | State                           | What exists now                                                                                                                                                                                                                                                                                                                                           |
| ---- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1  | Built                           | `thornveilConservatorySpec.ts` inside `RealmShell` (`scene.tsx` no longer shows `RealmPlaceholder`); `content/layout.ts` (the three hotspots, hit diameter 132, zoom 1.18, the keeper at (656, 630), the five curiosities, lighting); `content/lines.ts` (keeper name, greeting, titles, hooks, instructions, hotspot labels, reveal and finale captions) |
| 5.2  | Built (T1 composition approved) | The outdoor garden in code-drawn SVG, layers L0 to L7 (`components/ThornveilEnvironment.tsx`, `components/environment/*`); the three destinations as physical structures; the five curiosity sprites with their reactions; restoration flags from progress (`world.ts`)                                                                                   |
| 5.3  | Partly built                    | Butterflies at three depths, fog, pollen motes, level-3 pond fireflies. **Not built:** plant growth parts, petal-rotation plants in the hub, terrarium glass domes and water droplets (they come with tasks 5.6 to 5.8)                                                                                                                                   |
| 5.4  | **Not started (stand-in)**      | `StandInKeeper` in `components/standIns.tsx` draws nothing. The shell's character button still carries "Madame Wisteria Thorne" and the greeting. Fennel does not exist yet. **Keeper artwork pending**                                                                                                                                                   |
| 5.5  | Built (T1)                      | The thorn-gate entrance: `components/ThornveilEntrance.tsx`, `components/entrance/*`, `entrance/entranceTimeline.ts`. Full (about 9.9 s), repeat (about 4.4 s) and Still (1.8 s) versions; Skip; live region; `entranceSeen` written only when a full cinematic ends or is skipped; entry cap 10.9 s                                                      |
| 5.6  | **Not started (stand-in)**      | **Grow the Moonflower** is not implemented. The Ancient Seed Vault opens `challenges/WakingGarden.tsx`, which says "This place is still waking up. Come back soon!", asks nothing and never completes a round                                                                                                                                             |
| 5.7  | **Not started (stand-in)**      | **Perfect Habitat** is not implemented. The Whispering Pond opens the same `WakingGarden` stand-in                                                                                                                                                                                                                                                        |
| 5.8  | **Not started (stand-in)**      | **Shadow Experiment** is not implemented. The Curious Plant Laboratory opens the same `WakingGarden` stand-in                                                                                                                                                                                                                                             |
| 5.9  | **Not started (stand-in)**      | `StandInFinale` draws nothing; `FinaleLayer` would show the two approved captions. With the stand-in views no activity can be completed, so the finale cannot play yet. **Finale pending**                                                                                                                                                                |
| 5.10 | **Not started**                 | `realm.config.ts` keeps its `.mp3` paths, which have no files and play as silence. No Thornveil music, ambience or `realm.conservatory.water` use yet; the entrance's only cue is the shared `realm.reveal`. **Audio pending**                                                                                                                            |
| 5.11 | Partly built                    | Focused tests (below). **Not done:** the browser frame-time measurement and the as-built document                                                                                                                                                                                                                                                         |

**Every activity is pending.** No Thornveil activity can be played or completed in the app. The restoration states were checked only with saved progress set by tests and by the screenshot script.

**Checks (1 December 2026).** Logs are in `.verify/tv-*.log`; screenshots at 1366×768 are in `.verify/thornveil-shots/` (`shots.json` records the measured page state for each frame).

| Check                                                                                    | Result                                                                  |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `npx vitest --run src/realms/ThornveilConservatory src/core/routing/realmRoute.test.tsx` | 5 files, 80 tests passed                                                |
| `npx tsc -b`                                                                             | Exit 0                                                                  |
| `npm run lint`                                                                           | Exit 0; 0 errors, the 10 existing Clockwork Crypt Fast Refresh warnings |
| `npm run build`                                                                          | Exit 0; `WakingGarden` is its own lazy chunk                            |
| Full `npm test`                                                                          | Not run for this phase yet                                              |

**Open items.**

- **Educator review (REQ-R19):** none of the Thornveil lines, and none of the future science content, has been reviewed by an educator. **Requires your review.**
- **The tray shows through.** When the gate opens, the bottom of the opening reaches the screen edge, so a slice of the shell's activity tray is visible during the reveal. Fixing it would change the shared HUD, so it is left for your decision.
- **A stale code comment.** `entryMaxMs` in `src/core/realm/types.ts` still says only the Crypt raises the entry cap; Thornveil now does too. The comment is unchanged (documentation-only change).
- **Skip position.** Thornveil's Skip sits at `top-[72px]`, below the toolbar row, because the toolbar shows through once the gate opens. The Crypt's Skip is unchanged.

#### Phase 5 completion notes (implementation finished, waiting for Checkpoint 5)

Every implementable slot is built and tested. "Built" is not an approval: Checkpoint 5 has not been held, and the items marked **Requires your review** are open. The decisions that interpret or depart from approved text are in design 5.4.2.

| Slot | State                                     | What exists now                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1  | Built                                     | As in the foundation notes. The greeting is now the approved §7.4 line, "Welcome to my garden. The moonflower is sleepy." (the foundation had an invented line)                                                                                                                                                                                                                                                                                                                              |
| 5.2  | Built (T1 approved)                       | Unchanged, plus: the moonflower on the vault's crown (a tall glowing bud after Grow the Moonflower, open from level 2), a nesting bird at the pond, and the keeper's temporary watering-can marker removed (she now carries her own can)                                                                                                                                                                                                                                                     |
| 5.3  | Built                                     | Plant growth in five states with roots in cutaway, petal rotation (the finale's bloom, the gate flower), glass habitat domes as ellipse gradients with edge highlights, droplets falling for 3 s, butterflies at three depths                                                                                                                                                                                                                                                                |
| 5.4  | Built, **artwork requires your review**   | `characters/WisteriaThorne.tsx`: Madame Wisteria Thorne (silvery-lavender coat with leaf embroidery, wide-brimmed hat with a moonflower bud that brightens once the moonflower has grown, kind eyes that follow the focus, lantern-shaped watering can) and Fennel (seedling in a teacup on root-feet, leaf-ears that droop at rest and perk up). Poses per §7.4 (`keeperPose.ts`). Code-drawn SVG, no painted art                                                                           |
| 5.5  | Built (T1)                                | Unchanged                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 5.6  | Built, **content requires review**        | `challenges/GrowTheMoonflower/*`: soil, water, light (moon mirror, arrow keys, 5 steps) and care check; 6 sets per tier; plant states never go down; visible caption with the approved "It's not happy here. Let's try another." and the reason; hint steps 2 to 4; Show me how                                                                                                                                                                                                              |
| 5.7  | Built, **content requires review**        | `challenges/PerfectHabitat/*`: rustling leaves, the stepping stone with the creature's name, glass domes with names and shape badges (tap, Enter or drag), `habitatsFor` with several valid habitats, the reason as a caption, creature behaviours; 6 sets per tier                                                                                                                                                                                                                          |
| 5.8  | Built, **content requires review**        | `challenges/ShadowExperiment/*`: lamp (3 notches, `L` or buttons), rail (5 stops, arrow keys or buttons), turning and the shelf (star, tree, bird, teapot, hat), the dotted outline that fills gold, the notebook; the geometry in `rules.ts`; 6 targets per tier. The size tolerance and the "Check the shadow" button are in design 5.4.2                                                                                                                                                  |
| 5.9  | Built                                     | `components/ThornveilFinale.tsx`: bloom petal by petal (1 s), ring of light and glows (3 s), 12 butterflies and pollen (4.5 s), the keeper and Fennel look up and smile (6 s, `characters/keeperSession.ts`); Still shows the end state with no butterflies. Captions at 1 s and 5 s (design 5.4.2). The camera glide is not drawn (design 5.4.2)                                                                                                                                            |
| 5.10 | Built, **listening requires your review** | `scripts/generate-placeholder-audio.mjs` recipes (seeds 1061 to 1063, run without `--force`; 3 files written, 44 existing files skipped): `music/thornveil-conservatory.wav` (harp and celesta, 20 s loop), `ambience/thornveil-conservatory/birdsong.wav` (night garden, 16 s), `water-gentle.wav` (14 s). `realm.config.ts` points at the WAVs; `realm.conservatory.water` plays when watering and when a creature settles. `night-bloom-shimmer` is not added (needs your listening test) |
| 5.11 | Built, except the real-device check       | Tests below; the realm budget check; a headless frame-time sample; this note. `as-built.md` is written at the end of the phase from these notes                                                                                                                                                                                                                                                                                                                                              |

**Files.** New under `src/realms/ThornveilConservatory/`: `content/science.ts`; `challenges/board.ts`, `challenges/BoardParts.tsx`; `challenges/GrowTheMoonflower/{content.ts, rules.ts, MoonflowerScene.tsx, GrowTheMoonflower.tsx}`; `challenges/PerfectHabitat/{content.ts, rules.ts, HabitatParts.tsx, PerfectHabitat.tsx}`; `challenges/ShadowExperiment/{content.ts, rules.ts, ShadowScene.tsx, ShadowExperiment.tsx}`; `characters/{WisteriaThorne.tsx, keeperPose.ts, keeperSession.ts}`; `components/{ThornveilFinale.tsx, finaleBeats.ts}`; tests `challenges/thornveil.activities.test.tsx`, `thornveil.keeper-finale.test.tsx`. Changed: `content/lines.ts`, `realm.config.ts`, `thornveilConservatorySpec.ts`, `components/environment/Destinations.tsx`, `thornveil.content.test.ts`, `ThornveilConservatory.scene.test.tsx`, `components/ThornveilEntrance.test.tsx` (unchanged in behaviour). Deleted: `challenges/WakingGarden.tsx`, `components/standIns.tsx`. Outside the realm: `scripts/generate-placeholder-audio.mjs` (three recipes added), three new WAVs under `public/audio/`, `src/ui/FinaleLayer/FinaleLayer.tsx` (the shared finale fix, design 5.4.2) and its new `FinaleLayer.test.tsx`.

**Missing artwork.** None is required by the design: the Conservatory, unlike the Crypt (A8), has no painted-layer amendment, and every part is code-drawn SVG. The keeper, Fennel, the creatures and the three close-ups are first versions that need your visual review.

**Educator review (REQ-R19): not done.** `content/science.ts` holds every science statement (soils, water, light, needs, 14 animals and their habitats, six shadow facts) with `EDUCATOR_REVIEWED = false`, and a test keeps it false until a real review happens. All lines in `content/lines.ts` are also unreviewed.

### Phase 6 — Peculiar Atelier (58 h with PA1; was 45.5 h)

| Slot         | Specific work                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.1 (1.5 h)  | Hotspots (700,640), (920,600), (810,350); names: Barnaby Fizzwick and Whistle (provisional)                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 6.2 (7.5 h)  | Sky of airships and islands, workshop, observatory, tools, 5 curiosity sprites, component and creature part art                                                                                                                                                                                                                                                                                                                                                                                                  |
| 6.3 (5 h)    | Rotating machines, airships, self-assembling machine, paint motes                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 6.4 (3.5 h)  | Barnaby and Whistle                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 6.5 (2 h)    | "The invention activates" (PA1: repeat entries only)                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 6.5a (3 h)   | PA1 entrance engine: pure `entranceTimeline.ts`, first-entry decision, `entranceSeen`, Skip, Still/reduced-motion fade, `entryMaxMs` 7.5 s, live-region lines, hidden-kingdom veil and doorway hole, cleanup                                                                                                                                                                                                                                                                                                     |
| 6.5b (3 h)   | PA1 brushes: 3 shapes, crooked handles, twitching bristle groups, scurry/pause/turn/hop/vanish choreography inside the edge band and size limits (design 5.5.1)                                                                                                                                                                                                                                                                                                                                                  |
| 6.5c (3 h)   | PA1 paint: SVG stroke, dry-brush, splatter and drip library; splash growth; the painted doorway; camera travel through it                                                                                                                                                                                                                                                                                                                                                                                        |
| 6.5d (1.5 h) | PA1 audio: `realm.atelier.chuckle`, `bristle`, `splash`, `drip` in `soundCatalog.ts`; placeholder recipes (soft synthesised chuckle, no imitation child voice); cue scheduling with `realm.reveal`, every cue ending by 6.5 s; the additive `audioManager.playSfxHandle(event)` returning `{ stop() }` (design 5.5.1, Cleanup), used only by the Atelier entrance; every handle stopped at once on Skip, ending press or key, leaving the kingdom and unmount. Built and tested (see "PA1 implementation notes") |
| 6.5e (2 h)   | PA1 tests and review build: timeline limit tests (size, edge band, scale, splash growth, brightness rate), colour scan, flag and skip tests, mount/unmount stress, `playSfxHandle` unit tests, entrance-audio cleanup tests for Skip, key, press, route change and unmount, the isolation test, a playable build and 1366×768 stills for your tone review                                                                                                                                                        |
| 6.6 (6.5 h)  | **Impossible Invention**: part verbs table, behaviour composition (pure), turntable, snap points, save to shelf                                                                                                                                                                                                                                                                                                                                                                                                  |
| 6.7 (6 h)    | **Peculiar Creature**: part anchors, 4-step build, name list, wake-up reactions, save to shelf (cap 12)                                                                                                                                                                                                                                                                                                                                                                                                          |
| 6.8 (4.5 h)  | **Colour Alchemy**: `mix(a,b)` table, colour names and patterns, paintable parts, request prompts                                                                                                                                                                                                                                                                                                                                                                                                                |
| 6.9 (3 h)    | Finale per §5.5 and the default invention and creature when none are saved                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 6.10 (1 h)   | Music, two ambience layers (`mechanical-whirrs`, `magic-sparkles`), `realm.atelier.snap`. No third layer                                                                                                                                                                                                                                                                                                                                                                                                         |
| 6.11 (5 h)   | Tests and perf, including saving and loading creations                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

Extra acceptance: every combination of up to 6 parts produces a valid behaviour (exhaustive test over the 9 parts' combinations of up to 3 by sampling, plus a full pass for 2 parts); the mix table is symmetric and total (test over all pairs); creations never exceed 12 per kind; no text input anywhere; saved recipes with unknown ids load as defaults; **Requires your review: look and feel of the creator tools.**

PA1 acceptance (design 5.5.1):

- **Kingdom hidden.** No hub pixel is visible before the doorway opens at 5.2 s.
- **Brushes.** They have no face, limbs, teeth or claws. They stay in the edge band, are at most 270 artboard units tall, and grow by at most 10%.
- **Motion and brightness.** Splashes grow over at least 150 ms, with no flash and no change faster than about 0.3 Hz.
- **Palette.** Only the five approved Atelier colours and black.
- **Entry rules.**
  - First entry only.
  - Skip within one frame.
  - Still scene and reduced motion get the 0.4 s fade and write no flag.
  - Leaving part-way writes nothing, and no timer, listener or scheduled cue survives unmount.
- **Audio.**
  - The five cues are unchanged. Every cue is at most 2 s long, peaks at or below the music level, and finishes by 6.5 s.
  - The entrance is complete with audio muted.
  - The chuckle stays the approved temporary synthesised placeholder. A recorded or licensed sound may replace it later at `sfx/realm/atelier-chuckle.wav`.
- **Entrance audio stops at once.**
  - Skip, an ending key or pointer press, leaving the kingdom, and unmount each stop every playing entrance sound immediately, with no fade.
  - Tests confirm that no entrance sound id is still playing, and that no cue fires later, after each of these events and after every mount/unmount stress run.
- **Audio isolation.**
  - `playSfxHandle` is additive, and `playSfx` and its tests are unchanged.
  - Only `src/realms/PeculiarAtelier/` calls `playSfxHandle`, and a test checks this.
  - No other kingdom's audio, and no Opening or Atlas audio, changes.
  - There are no per-channel volume controls, no unrelated audio refactor and no new dependency.
- **Limits.** CSS and SVG only, with no new dependency, and the realm's lazy chunk stays within its 60 kB budget.
- **Requires your review at the first playable build:** the 60/40 tone, animation, timing, darkness, sound and overall atmosphere.

**Release condition (REQ-R19), pending:** an educator and child-development review of the PA1 entrance tone for children aged 5 to 8, together with the Atelier's lines and activities. It does not block implementation. It is not yet done, and nothing in the app or the documents says otherwise.

### Estimate note (PA1)

PA1 adds slots 6.5a to 6.5e: 3 + 3 + 3 + 1.5 + 2 = 12.5 h. Phase 6 becomes 45.5 + 12.5 = **58 h**. The project total becomes 407 + 12.5 = **419.5 h**. The plan table, the summary of effort and the estimate reviews keep their approved figures until you approve the complete Atelier specification. They are updated then. (Updated: you authorised the whole of Phase 6, so the plan table, the Phase 6 heading and the summary of effort now show 58 h and 419.5 h. The earlier estimate reviews are history and keep their figures.) The hours do not include a recorded or licensed chuckle, or your review time.

**Audio stop capability (added 1 December 2026), not yet counted.**

- **Estimate.** The `playSfxHandle` method and its cleanup and isolation tests are estimated at about 1 h more: 0.5 h in 6.5d and 0.5 h in 6.5e.
- **Not yet added.** As instructed, the slot hours and the figures above are not changed. If you accept the estimate, 6.5d becomes 2 h, 6.5e becomes 2.5 h, PA1 becomes 13.5 h, Phase 6 becomes 59 h and the project total becomes 420.5 h.
- **Still to do.** This audio-manager change has not been implemented or tested yet. It is done in Phase 6, after you approve the complete Atelier specification. (Superseded: it is now implemented and tested; see "PA1 implementation notes".)

### PA1 implementation notes (1 December 2026)

Built on your instruction to implement the PA1 entrance. Waiting for your tone review at this first playable build.

| Slot               | State                                                                                                                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.5 (repeat entry) | Built: "The invention activates", 1.9 s. On the black veil, bellows squeeze, a wheel makes a quarter turn and a lever flips, then the shutter rolls up. It is silent, because 5.5 specifies no sound for it                                                                               |
| 6.5a               | Built: pure `entrance/entranceTimeline.ts`, the first-entry decision, `entranceSeen`, Skip, the 0.4 s Still and reduced-motion fade, a 7.5 s cap, five live-region lines, the hidden-kingdom veil with the doorway hole, and cleanup                                                      |
| 6.5b               | Built: five brushes (three in lite) in three shapes, with crooked handles, a copper rim, a ferrule, a bristle tuft and 5 to 7 long strands. The strands sit in two groups that twitch on their own in CSS. The choreography is data in `entrance/brushes.ts`                              |
| 6.5c               | Built: `entrance/paint.ts` generates tapered loaded strokes with dry-brush tails, irregular splats with teardrop spatter, and drips that stretch and bead, as seeded SVG paths. The doorway uses nine strokes. The camera travels through it at scale 1 → 7                               |
| 6.5d               | Built: four new cues, `realm.atelier.chuckle`, `bristle`, `splash` and `drip`, plus the existing `realm.reveal`. The placeholder recipes use seeds 1071 to 1074 and were written without `--force`, so no existing file changed. `audioManager.playSfxHandle(event)` returns `{ stop() }` |
| 6.5e               | Built: pure limit tests, the hex scan, flag and skip tests, `playSfxHandle` unit tests, entrance-audio cleanup tests and the isolation test, a 10-run mount/unmount stress test, and 1366×768 stills from the app build (`.verify/atelier-shots/pa1/`)                                    |

**Where it differs from the specification.** Your decision is needed on each of these.

- **It plays over the placeholder.** The workshop hub (6.1 to 6.4) is not built. `scene.tsx` therefore mounts the shared `RealmPlaceholder` with the entrance on top. The entrance runs through the same `RealmTransitionShell` and cap that the realm shell uses, so the doorway opens onto the placeholder page for now. When the hub is built, `AtelierEntrance` becomes the spec's `Transition`, `ATELIER_ENTRY_MAX_MS` becomes its `entryMaxMs`, and the temporary host goes away.
- **The bristle scratches are not panned.** The design text says "panned with each brush". Panning would need a pan option in `audioManager`, which is outside the approved narrow change, so I did not add it.
- **The haze sits inside the camera layer.** It lies over the black frame so the doorway's hole cannot be seen before the paint forms it. It fades out as the doorway opens. The element count is unchanged.
- **The chuckle placeholder is a musical motif.** It is a short "heh-heh-heh-hee" on soft reed-like tones with a light echo, 1.7 s long. It does not imitate a child's voice. A recorded or licensed sound can replace it at `sfx/realm/atelier-chuckle.wav`.

**Changed outside the realm.**

- `src/core/audio/audioManager.ts`: the additive `playSfxHandle`. `playSfx` keeps its signature and behaviour, and both now share one private Howl lookup.
- `src/core/types/audio.ts`: the `SfxHandle` type and four `SfxEvent`s. `playSfxHandle` is deliberately not in `AudioManagerInterface` or `useAudio`.
- `src/core/audio/soundCatalog.ts`: four entries.
- `src/core/realm/audio.realm.test.ts`: it now covers 20 realm events instead of 16, and the four new files are in its format, peak and determinism checks.
- `scripts/generate-placeholder-audio.mjs`: four recipes.
- `public/audio/sfx/realm/atelier-{chuckle,bristle,splash,drip}.wav`.
- New test: `src/core/audio/audioManager.handle.test.ts`.
- `audioManager.ts` and the Atelier `scene.tsx` will show in the protected-files check. Both are approved by the PA1 decisions.

**Review round 1 (not approved): diagnosis and fixes, 1 December 2026.**

- **What the recording showed.** Your browser already had `entranceSeen['peculiar-atelier']` set, so it played the repeat-entry transition, not the cinematic. Reproduced in headless Edge with the flag set:
  - Its shutter slats, drawn as 3-unit hairlines, were the horizontal lines.
  - Its bellows, wheel and lever were the "primitive shapes".
  - The shutter lifts at 1.1 to 1.8 s, which uncovered the placeholder page.
  - With a clean state the cinematic played, but see the next point.
- **A real timing defect in the cinematic.**
  - Framer Motion starts its beats on the first painted frame after mount. That frame came 0.7 s after mount in the build and up to 1.7 s on the dev server.
  - The captions, sounds and the 6.5 s end were timers started at mount, so they ran ahead of the picture. The end could cut the camera travel short, and the placeholder popped in.
  - **Fix:** `AtelierEntrance` now starts that schedule on the first animation frame. Skip and key listeners still work from mount, and the shell's 7.5 s cap still runs from mount.
- **Repeat shutter.** The boards are now dim filled slats with grooves, a copper rail and a pull handle. The approved design and colours are unchanged.
- **Verification.**
  - Stills at 0, 0.5, 1.5, 2.5, 3.5, 4.5, 5.2, 5.8 and 6.5 s, from the build and the dev server. Each page freezes itself at the target time before capture (`.verify/pa1-stills.mjs`, `.verify/atelier-shots/stills/`).
  - Measured in both: the veil stays at 1 until 5.2 s, the camera starts at 5.21 s, the entrance ends at 6.52 to 6.53 s, and camera opacity reaches 0.03 by 6.5 s.
- **To watch the cinematic again in a browser that has seen it,** run this in the browser console. It clears only the Atelier's seen flag:
  `const k='nevermore-progress';const s=JSON.parse(localStorage.getItem(k));s.state.entranceSeen['peculiar-atelier']=false;localStorage.setItem(k,JSON.stringify(s));location.reload()`

**Open items.**

- Your tone, timing, darkness and sound review.
- The chuckle replacement.
- Bristle panning, if you want it.
- A real-device frame-time check.
- **Release condition (REQ-R19):** the educator review is still pending.

### Phase 6 completion notes (implementation finished, waiting for Checkpoint 6)

Built on your instruction to complete the whole of Phase 6. "Built" is not an approval: Checkpoint 6 has not been held, and the items marked **Requires your review** are open. The decisions that interpret or depart from approved text are in design 5.5.2. PA1 (6.5a to 6.5e and the repeat entry) is kept exactly as built and reviewed; only its host changed.

| Slot      | State                                     | What exists now                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.1       | Built                                     | `content/layout.ts`: the approved hotspots (700,640), (920,600), (810,350), the five curiosities at their §5.5 positions, the lighting rig. Barnaby at (800,610) (design 5.5.2). `peculiarAtelierSpec.ts` wires the realm into `RealmShell`; `scene.tsx` renders only the shell. The temporary `RealmPlaceholder` host is removed                                                                                      |
| 6.2       | Built, **artwork requires your review**   | `components/hub/*`: L0 sky, L1 floating islands and far airships, L2 the observatory dome and pipes, L3 mid airships and the Grand Inventorium, L4 the workshop (workbench, creature pod, colour-bottle shelf), L5 side walls with the mural, sketches and easel (read as the "Strange Art District", design 5.5.2), L6 foreground, L7 vignette. Component and creature part art in `components/art/*`. Code-drawn SVG |
| 6.3       | Built                                     | Hub gears at 70 s per turn, running machines at 8 s per turn (A1), drifting airships, bobbing islands, colour motes, the vane sway; all stopped under reduced motion and Still                                                                                                                                                                                                                                         |
| 6.4       | Built, **artwork requires your review**   | `characters/BarnabyFizzwick.tsx` with Whistle, poses in `barnabyPose.ts`. The §7.5 lines are in `content/lines.ts`                                                                                                                                                                                                                                                                                                     |
| 6.5       | Built (PA1)                               | Unchanged; now lifts onto the real hub                                                                                                                                                                                                                                                                                                                                                                                 |
| 6.5a–6.5e | Built (PA1)                               | Unchanged. `AtelierEntrance` is the spec's `Transition`, with `entryMaxMs` 7.5 s                                                                                                                                                                                                                                                                                                                                       |
| 6.6       | Built, **content requires review**        | `challenges/ImpossibleInvention/*`: 3 bases, 9 components, 6 snap points, 2/3/4 parts needed per tier, the lever, a 3 s performance (3 still frames under reduced motion), turntable by arrow keys or buttons, optional save with a name from a list. Behaviour composition is pure (`rules.ts`). Hint steps 2 to 4 with Whistle                                                                                       |
| 6.7       | Built, **content requires review**        | `challenges/PeculiarCreature/*`: 4 rounds (body and eyes; ears, wings and tail; colour and decoration; name), 3/4/all choices per tier, "none" for ears, wings and tail, arrow-key carousels, wake-up, poke and name reactions, eyes that follow the pointer, the shelf with remove buttons (cap 12). Unknown ids load as defaults                                                                                     |
| 6.8       | Built, **content requires review**        | `challenges/ColourAlchemy/*`: 5 bottles, `mix(a,b)` symmetric and total, colour names and patterns (`content/colours.ts`), 4 paintable parts, 6 requests per tier (tier 3's sixth is an open round where any colour is welcome), a 2 s swirl. Hint steps 2 to 4 (recipe glow, dimming, Whistle pours)                                                                                                                  |
| 6.9       | Built                                     | `components/AtelierFinale.tsx`, `finaleBeats.ts`: shudder 1 s, 8 pieces with soft clicks from 2.5 s, airships rise 4 s, paper shapes and dome 5.5 s, hat toss 6.5 s. Captions at 1 s and 5 s. Still shows the end state. Default invention and creature when none is saved (`components/hub/world.ts`)                                                                                                                 |
| 6.10      | Built, **listening requires your review** | Recipes in `scripts/generate-placeholder-audio.mjs` (seeds 1075 to 1077, without `--force`): `music/peculiar-atelier.wav` (16 s, peak 0.28), `ambience/peculiar-atelier/mechanical-whirrs.wav` (14 s, 0.12), `magic-sparkles.wav` (12 s, 0.10). Only the first bed plays (9.1). `realm.atelier.snap` plays on each snap. No third layer                                                                                |
| 6.11      | Built, except the real-device check       | Tests below, the realm budget check (27.9 kB of 60 kB), a headless browser journey with frame times (`.verify/p6-journey.mjs`), these notes                                                                                                                                                                                                                                                                            |

**Restoration.** Level 0 is muted with tethered grey airships. Impossible Invention floats the child's last invention above the workshop; Peculiar Creature makes their creature peek from a crate; Colour Alchemy colours the tethered airship and the mural wall with the last colour mixed. From level 2 the Grand Inventorium runs; at level 3 the dome opens and paper shapes drift.

**Saving.** Inventions and creatures are stored in the existing `creations` list (12 per kind). Invention parts are `"snap:part"` strings; unknown ids are skipped and bare part ids fill the next free snap, so damaged or older saves still load. The last unsaved build and last colour live only for the visit (`characters/atelierSession.ts`). No progress-store change and no migration.

**Files.** New under `src/realms/PeculiarAtelier/`: `content/{colours.ts, parts.ts, lines.ts, layout.ts}` (and `palette.ts` rewritten); `challenges/{board.ts, BoardParts.tsx}`; `challenges/ImpossibleInvention/{rules.ts, content.ts, ImpossibleInvention.tsx}`; `challenges/PeculiarCreature/{rules.ts, draftMemory.ts, PeculiarCreature.tsx}`; `challenges/ColourAlchemy/{rules.ts, content.ts, ColourAlchemy.tsx}`; `characters/{atelierSession.ts, barnabyPose.ts, BarnabyFizzwick.tsx}`; `components/{AtelierEnvironment.tsx, AtelierFinale.tsx, finaleBeats.ts}`; `components/hub/{world.ts, Backdrop.tsx, Workshop.tsx, Curiosities.tsx, Framing.tsx, PaperShapes.tsx}`; `components/art/{Pattern.tsx, InventionArt.tsx, CreatureArt.tsx}`; `peculiarAtelierSpec.ts`; tests `atelier.content.test.ts`, `PeculiarAtelier.scene.test.tsx`. Changed: `scene.tsx`, `realm.config.ts` (WAV paths), `index.ts`, `components/AtelierEntrance.test.tsx` (now runs over the real hub). Outside the realm: `scripts/generate-placeholder-audio.mjs` (three recipes) and three new WAVs under `public/audio/`. No shared code, other kingdom, the Opening or the Atlas changed.

**Missing artwork.** None is required by the design. The hub, Barnaby, Whistle, the invention parts and the creature parts are first code-drawn versions that need your visual review.

**Open items.**

- Your visual, listening and tone review of the whole Atelier.
- **The "Strange Art District" has no specification.** It is read as the L5 art edge (design 5.5.2); please define it if you meant more.
- The finale camera lift (not drawn, design 5.5.2).
- A real-device frame-time check.
- **Release condition (REQ-R19): the educator review is not done.** It covers the PA1 tone, every Atelier line and the three activities. Nothing in the app or the documents says otherwise.

### Phase 7 — Hollow Hearth (45.5 h)

| Slot         | Specific work                                                                                                                                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7.1 (1.5 h)  | Hotspots (700,600), (920,640), (810,380); names: Tobias, Mabel, Wren, Ferris and Dame Hester (provisional)                                                                                                        |
| 7.2 (7.5 h)  | Street, houses with window interiors, mansion, square, fountain, 5 curiosity sprites                                                                                                                              |
| 7.3 (5.5 h)  | Window glows, opening doors, fireplace, floating lanterns, walking villagers, 4 restoration sets                                                                                                                  |
| 7.4 (5 h)    | Tobias and four villagers, the shared `ExpressionRig`                                                                                                                                                             |
| 7.5 (2 h)    | ~~"The lantern lights the street"~~ **Superseded (owner decision B3):** replaced by "The Awakening Lanterns" (`hollow-hearth-entrance-awakening-lanterns.md`, revision 4). Kept for history; the 2 h is unchanged |
| 7.6 (6 h)    | **What Are They Feeling?**: scene scripts (6 per tier, spread over villagers), plausible-feelings model with an explanation per feeling                                                                           |
| 7.7 (5.5 h)  | **Walk in Their Shoes**: situation strips, two perspectives, thought and response lanterns                                                                                                                        |
| 7.8 (4 h)    | **Kindness Choice**: problems with different outcomes per response                                                                                                                                                |
| 7.9 (3 h)    | Finale per §5.6                                                                                                                                                                                                   |
| 7.10 (1 h)   | Music, two ambience layers (`fireplace`, `village-wind`), `realm.hearth.glow`. No third layer                                                                                                                     |
| 7.11 (4.5 h) | Tests and perf                                                                                                                                                                                                    |

Extra acceptance: every scene has at least one plausible feeling and every offered token has a kind response (test); no response in any activity is cruel or labelled good, bad, right or wrong (copy scan); villager cast covers mixed ages and genders with feelings spread (distribution test); no situation includes fear, harm, bullying or family conflict (review checklist); **Release condition (REQ-R19): educator and child-development review of every scene, line and response. Not yet reviewed, and nothing in the app or the documents says otherwise.**

#### Phase 7 visual revision (after your screenshot review)

You found the first village and entrance not acceptable. Rebuilt in code, not only in the documents:

- **One illustrated kit** in `src/realms/HollowHearth/components/art/`: `VictorianHouse` (stone foundations, half-timber framing, fish-scale shingle roofs with carved barge boards and finials, brick chimneys, framed, shuttered and arched windows with sills and flower boxes, arched plank doors with fanlights, dormers, iron balconies, hanging signs, seeded ivy), `MansionArt` (wings with mansard roofs and dormers, round turrets with conical caps, the central gable with the clock, belfry and spire, a porch on columns, steps), `Scenery` (twisted trees, iron railings and gates, a bench, a signpost, Victorian gas lamps, flower beds), hand-laid perspective cobbles, and textures (shingles, stone courses, cobbles, bricks, planks). Two ink sets draw the same art in the hub's dusk colours and the entrance's four approved colours.
- **The village** (`components/environment/*`): a starry sky with a haloed moon and clouds; the mansion on its hill (the same drawing as the entrance's); far rooftops with chimney smoke and a stone bridge; fog bands between the layers; the square with a cobbled plaza, an ornate tiered fountain, the bakery, the two houses and their path, a bench, flower beds, railings with the garden gate, a signpost and twisted trees; the hand-laid street with kerbs and puddles; tall crooked houses leaning in on both sides with a balcony, a sign, ivy and the cat's window; gas lamps and flower boxes in front; moonlight and a vignette. Hotspots, curiosities, restoration states and data hooks are unchanged.
- **The entrance** (`components/entrance/*`, `entrance/entranceTimeline.ts`): now 14 s (HH1 15 s); eight detailed gothic lanterns floating freely (no posts), with halos, beams through the fog, lit fog, spreading pools and shimmering reflections, and a distinct awakening each; the village and the mansion drawn in teal and navy; double doors that swing open onto green-blue light only. The changed numbers that need your confirmation are in the entrance spec §15.
- **Still not verified:** how it actually looks. No browser could be run (no dev or preview server is among the allowed commands), so the new art has only been checked by tests and code review. **Requires your review** with fresh screenshots.

#### Phase 7 completion notes (implementation finished, waiting for Checkpoint 7)

Built on your instruction to implement Phase 7 with the approved entrance "The Awakening Lanterns" (`hollow-hearth-entrance-awakening-lanterns.md`, revision 4). "Built" is not an approval: Checkpoint 7 has not been held. **Estimates are unchanged:** the plan table still shows 45.5 h for Phase 7, and the 18 h entrance estimate (slots 7.5a to 7.5f in the entrance spec §11) remains a proposal until you review the task breakdown.

| Slot     | State                                   | What exists now                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7.1      | Built                                   | `content/layout.ts`: the approved hotspots (700,600), (920,640), (810,380), Tobias at (680,510), the five curiosities (the fountain moved from (1000,620) to (1080,600) because its hit circle overlapped Walk in Their Shoes), the lighting rig. `hollowHearthSpec.ts` wires the realm into `RealmShell`; `scene.tsx` no longer shows `RealmPlaceholder`                                                                                                                                     |
| 7.2      | Built, **artwork requires your review** | `components/environment/*`: L0 sky, L1 the mansion on its hill with its clock tower, L2 far houses, chimneys and the bridge, L3 the square (fountain, garden beds, the bakery with its fireplace, the two houses with the path, the bench, the lamp post and notice board), L4 the street and villagers, L5 near houses, L6 lamp posts and flower boxes, L7 vignette and the arrival wash. Code-drawn SVG                                                                                     |
| 7.3      | Built                                   | Window glows (6 breathing, 3 in lite), the bakery door and fire (3 flame parts), chimney smoke, motes, walking villagers (3, 1 in lite, 30 s per trip), rising lanterns at level 3; four restoration sets from progress (`environment/world.ts`). Nothing moves under Still scene                                                                                                                                                                                                             |
| 7.4      | Built, **artwork requires your review** | The shared `ExpressionRig` (`src/ui/ExpressionRig/`: the tested seven-feeling table and `ExpressionFace`), `characters/cast.ts` (Tobias, Mabel, Wren, Ferris, Dame Hester: mixed ages and looks), `VillagerFigure.tsx`, `Tobias.tsx` (the shell character, his lantern pole points at hint step 3)                                                                                                                                                                                            |
| 7.5      | **Superseded**                          | "The lantern lights the street" is not built (owner decision B3)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 7.5 (B3) | Built                                   | "The Awakening Lanterns": `entrance/entranceTimeline.ts` and `entrance/dismissal.ts` (pure), `components/HearthEntrance.tsx`, `components/entrance/*`, `components/arrival.ts` and `environment/ArrivalWash.tsx` (the threshold dissolve and identity bloom)                                                                                                                                                                                                                                  |
| 7.6      | Built, **content requires review**      | `challenges/WhatAreTheyFeeling/*`: 18 moments (6 per tier), look closer (face, body, situation), feeling tokens with face, name and glyph, the heart-lantern, "I'm not sure", the optional "Could it be another feeling too?", hint steps 2 to 4                                                                                                                                                                                                                                              |
| 7.7      | Built, **content requires review**      | `challenges/WalkInTheirShoes/*`: 18 situations, the strip, both pairs of shoes, thought lanterns (2 at tier 1, 3 after), three kind responses; nothing is judged                                                                                                                                                                                                                                                                                                                              |
| 7.8      | Built, **content requires review**      | `challenges/KindnessChoice/*`: 18 problems, tap to hear each friend, response lanterns with pictograms, "Try another way"; tier 3 needs a second kind way                                                                                                                                                                                                                                                                                                                                     |
| 7.9      | Built                                   | `components/HearthFinale.tsx`: villagers walk in (1 s), Mabel's rolls (3 s), lanterns window by window (4.5 s), the mansion glows and Dame Hester waves (6 s); captions at 1 s and 5 s. Still shows the end state. The opening camera drift is not drawn (the shell gives finales no camera)                                                                                                                                                                                                  |
| 7.10     | **Not done (blocked)**                  | Creating WAV files needs `node scripts/generate-placeholder-audio.mjs`, which is not in the commands you allowed. `realm.config.ts` keeps its `.mp3` paths (no files, so silence), with `village-wind` now listed first so the shell's one bed is never the fireplace (B4). The entrance uses existing cues only: `realm.note-1` to `note-5` for the lantern chimes and `realm.hearth.glow` for the light from the door. The approved door hush, wind and distant-village beds need new files |
| 7.11     | Partly done                             | Tests below. **Not done:** browser stills, the luminance and frame-time measurements and the real-device checks (they need a running app, which the allowed commands do not start)                                                                                                                                                                                                                                                                                                            |

**Changed outside the realm.** `src/core/tokens/tokens.ts` (the four approved lines; the IDE's formatter also rewrote the file's quote and semicolon style, values unchanged), `src/ui/index.ts` (barrel line), new `src/ui/ExpressionRig/`, `src/core/audio/audioManager.handle.test.ts` (the isolation test now also allows `realms/HollowHearth/components/HearthEntrance.tsx`, and requires it). No other kingdom, shared runtime, Opening or Atlas file changed. No dependency changed.

**Checks (Phase 7).** Each run separately; logs in `.verify/p7-*.log`.

| Check                                 | Result                                                                                                                                                                                                                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                            | 133 files, 2718 tests passed. An earlier full run had two timeouts in existing first tests (`realmRoute.test.tsx` "opens whispering-wilds", `AtlasScene.test.tsx` first test, both near their 5 s limit at baseline); both passed when re-run alone and in the final full run |
| `npm run lint`                        | 0 errors; the 10 existing Clockwork Crypt Fast Refresh warnings                                                                                                                                                                                                               |
| `npx tsc -b`                          | Passed                                                                                                                                                                                                                                                                        |
| `npm run build`                       | Passed; the existing "chunks larger than 500 kB" notice (main bundle and the Crypt's Three.js player) is unchanged in kind                                                                                                                                                    |
| `node scripts/check-realm-budget.mjs` | Passed; Hollow Hearth initial JS 15.9 kB of 60 kB, no hub art files                                                                                                                                                                                                           |
| `npm audit --omit=dev`                | 0 vulnerabilities                                                                                                                                                                                                                                                             |
| `npm ci`                              | Not run: you did not list it for Phase 7, and no dependency changed                                                                                                                                                                                                           |

**Edited existing tests (protected-file allowance).** `src/core/realm/contrast.test.ts`: its byte hash of `tokens.ts` is replaced by an exact list of every token and value (the baseline plus the four approved ones), so any other token change still fails; the `tailwind.config.ts` and `global.css` hashes are unchanged. `audioManager.handle.test.ts` as above. The editor's formatter rewrote the quote style of every `.ts` file that was edited (including these two tests and `tokens.ts`); no value changed.

**Educator review (REQ-R19): not done.** Every feeling moment, situation, problem, response, caption and line is unreviewed.

---

## Phase 8 — Integration, performance, accessibility, final verification

### 8.1 Cross-realm integration

**Depends on:** Checkpoint 7 · **Files:** `src/core/routing/realms.integration.test.tsx`

**Acceptance:** all six ids render through the real route table; Atlas to realm to Atlas 10 times leaves listener, timer and Howl counts at baseline; every realm's activities are reachable from the tray; completing all 18 in one test run yields six finales exactly once each; a Spec 01 save loads with all realms working; no realm file imports another (lint plus test).
**Traces:** REQ-R10-02, R17-x, R09-08 · **Est.** 4 h

### 8.2 Performance report

**Depends on:** 8.1 · **Files:** `.kiro/specs/04-playable-realms/perf-report.md` (written now, at implementation time)

Aggregates the per-realm measurements already taken in each realm phase with the same script, fixes any shortfall and re-measures. Per realm: frame medians and 5th percentiles (hub and each activity) at throttle 1×, 4× and 6×; lite switch; bundle and art budgets from the script; memory growth after 10 navigations.

**Acceptance:** all budgets in REQ-R09 met or listed with fixes applied and re-measured. Real-device results marked **Requires your review**.
**Traces:** REQ-R09-x · **Est.** 4 h

### 8.3 Accessibility pass

**Depends on:** 8.1 · **Est.** 5 h

Keyboard-only run of all 18 activities; reduced-motion run; 200% zoom at 1366×768; contrast re-check of all HUD pairs; focus order; live-region content; colour-blind simulation screenshots; touch target measurement at the three stages.

**Acceptance:** each item recorded pass or fail with fixes applied for fails; items that need a real screen reader or device are marked **Requires your review**.
**Traces:** REQ-R08-x

### 8.4 Accessibility and safety audit

**Depends on:** 8.3 · **Files:** `.kiro/specs/04-playable-realms/audit.md` (written now, at implementation time)

Walk `child-safety.md` line by line against all six realms (visual, mechanics, features, language, audio, privacy). List remaining accessibility gaps honestly, especially for visually driven tasks (REQ-R08-09).

**Acceptance:** each safety rule has a pass or a named exception for you to decide; forbidden-word, 12-word and no-text-input scans pass; no network request in any realm (test with a fetch spy).
**Traces:** REQ-R04-x, R18-x · **Est.** 4 h

### 8.5 Steering decisions finalised

**Depends on:** 8.4 · **Files:** `.kiro/steering/realm-authoring.md` (reduced A7), and `.kiro/steering/design-system.md` only if you approve A3 after the Wilds gate

Document what was actually built, with no speculative conventions. Apply the reduced A7: structure (`scene.tsx`, the realm spec, `content/`), the loader step, the barrel exception, the cross-realm rule, and one sentence that placeholder audio is WAV. Promote A3 (the stage rules) only with the values the Wilds measurements confirmed and only if you approve it. Nothing else changes.

**Acceptance:** the steering files agree with the built code; no rule text is removed; the protected-files check lists exactly the files you approved. **Est.** 1 h

### 8.6 Full verification

**Depends on:** 8.1 to 8.5

Run each separately, reading each exit code: `npm ci`, `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`, `npm audit --omit=dev`, `node scripts/check-realm-budget.mjs`, and the protected-files check.

**Acceptance:** every check exits 0; `package.json`, `package-lock.json` and `DEPENDENCIES.md` unchanged; Opening, SocietyIntro and Atlas hashes unchanged ; `public/audio` pre-existing files unchanged; `tokens.ts`, `tailwind.config.ts`, `global.css` and the steering files changed only as you approved.
**Traces:** REQ-R17-05 · **Est.** 3 h

### 8.7 As-built note and close-out

**Depends on:** 8.6 · **Files:** `.kiro/specs/04-playable-realms/as-built.md`

List every deviation from this spec, the owner decisions made during implementation, and what is still open (real devices, a real screen reader, educator reviews, final art and audio). Each content area is listed as "not yet reviewed" unless you have recorded a named review. No document claims approval.

**Acceptance:** each deviation has a reason and a decision owner. **Est.** 3 h

### Checkpoint 8 — final sign-off

**Requires your review:** a full play-through of all six realms; the perf report; the audit; the as-built note; the educator reviews; the list of open items.

---

## Summary of effort

| Phase                          | Hours     |
| ------------------------------ | --------- |
| 1 Foundation                   | 47        |
| 2 Whispering Wilds             | 53        |
| 3 Midnight Athenaeum           | 44.5      |
| 4 Clockwork Crypt (A8)         | 103       |
| 5 Thornveil Conservatory       | 44.5      |
| 6 Peculiar Atelier (with PA1)  | 58        |
| 7 Hollow Hearth                | 45.5      |
| 8 Integration and verification | 24        |
| **Total**                      | **419.5** |

Phase 6 and the total include PA1 (12.5 h, see "Estimate note (PA1)"). If you accept the 1 h audio-stop estimate, they become 59 h and 420.5 h.

Totals are the sums of each phase's task slots. The plan table above now agrees with them (Phase 4 103 h, Phase 5 44.5 h; the Phase 5 slots themselves are unchanged). See "Estimate review (v0.5)" at the end for the reconciliation.

## Estimate review (v0.2)

I looked for duplicated work, overengineering and unnecessary complexity in every phase. The eight phases, the 18 games, the visual direction and the Wilds gate are unchanged.

| Finding                                                                                                           | Change                                                                       | Effect                                  |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------- |
| Per-channel `SoundMixer` duplicated what `audioManager` already does and nothing in the realm experience needs it | Removed                                                                      | 1.9 −1 h                                |
| Copies of `detailLevel` and `seededRandom` duplicated working code and would have split the lite-mode state       | Replaced by a no-logic adapter                                               | 1.3 −0.5 h                              |
| Framer `drag` added a second pointer path and an amendment                                                        | Small `useDragPiece` hook instead                                            | 1.9 +0.5 h                              |
| A bubble that must avoid the board, hotspots, toolbar and the audio corner needs real placement logic             | `placeBubble` and tests added                                                | 1.9 +0.5 h                              |
| Catalog and config audio paths pointed to files that do not exist                                                 | Corrections and four feedback placeholders                                   | 1.7 +0.5 h                              |
| Stricter lint rule needs a shared zones module and real-path tests                                                | Scoped properly                                                              | 1.11 +0.5 h                             |
| Global tokens in three files were not needed                                                                      | Palette files and contrast tests instead                                     | 1.5 unchanged                           |
| Steering amendments drafted in full before they were reviewed                                                     | Only approved items applied                                                  | 1.13 −0.5 h                             |
| A third ambience layer for every realm added nothing for four of them                                             | Two layers each, a third only in two realms if it sounds clear               | 3.10, 4.10, 6.10, 7.10 −0.5 h each      |
| Performance measurement was planned twice, per realm and again in phase 8                                         | Per-realm runs use the Wilds script, phase 8 only aggregates and re-measures | 8.2 −2 h                                |
| Accessibility pass partly repeated per-realm accessibility tests                                                  | Phase 8 only verifies and fixes                                              | 8.3 −1 h                                |
| Curiosity art was budgeted at 8 sprites per realm, the design lists 5                                             | Aligned to 5                                                                 | included in art slots, no hours changed |
| Net                                                                                                               |                                                                              | **−5 h (350 to 345)**                   |

Considered and kept: separate `Cuboid` and `Extrusion` primitives (different geometry, both small); one lazy chunk per activity (needed for the art budget); the `RealmError` view (covers offline chunk failures without a class component); the content-authoring effort (6 items per tier per game is where most hours go and cannot shrink without hurting the games); the Wilds gate (it is the main protection against rework in phases 3 to 7).

The estimate is not reduced further. The largest risks are art volume and content authoring, not architecture. Phases 3 to 7 will be recalibrated at Checkpoint 2.

## Estimate review (v0.5): amendment A8, Clockwork Crypt

The approved Crypt (Phase 4) assumed CSS 3D and code-drawn SVG only. A8 adds an entrance, painted layers, more detail and a mandatory visual gate. Hours below are engineering and integration. **They do not include producing the generated painted artwork** (you work on it with ChatGPT, D34), nor real-device testing, which is yours.

### 1. Reconciling the original Phase 4 figure, and the project total

I added the task-slot hours of every phase from this file and compared them with the plan table. All figures are hours.

| Phase                                   | Plan table | Sum of its task slots                                                  | Difference |
| --------------------------------------- | ---------- | ---------------------------------------------------------------------- | ---------- |
| 1 Foundation                            | 47         | 0.5 + 2 + 3 + 5.5 + 3 + 1.5 + 2 + 4.5 + 6 + 8 + 6 + 2 + 2.5 + 0.5 = 47 | 0          |
| 2 Whispering Wilds                      | 53         | 2.5 + 9 + 6 + 4 + 2 + 6 + 5 + 6 + 3.5 + 2 + 4 + 3 = 53                 | 0          |
| 3 Midnight Athenaeum                    | 44.5       | 1.5 + 7 + 5 + 3.5 + 2 + 5.5 + 5 + 6.5 + 3 + 1 + 4.5 = 44.5             | 0          |
| 4 Clockwork Crypt (approved, before A8) | 41.5       | 1.5 + 7 + 5 + 3 + 2 + 5.5 + 5 + 5.5 + 3 + 1 + 3.5 = **42**             | **+0.5**   |
| 5 Thornveil Conservatory                | 44         | 1.5 + 7.5 + 5.5 + 3.5 + 2 + 6 + 5.5 + 5 + 3 + 1.5 + 3.5 = **44.5**     | **+0.5**   |
| 6 Peculiar Atelier                      | 45.5       | 1.5 + 7.5 + 5 + 3.5 + 2 + 6.5 + 6 + 4.5 + 3 + 1 + 5 = 45.5             | 0          |
| 7 Hollow Hearth                         | 45.5       | 1.5 + 7.5 + 5.5 + 5 + 2 + 6 + 5.5 + 4 + 3 + 1 + 4.5 = 45.5             | 0          |
| 8 Integration                           | 24         | 4 + 4 + 5 + 4 + 1 + 3 + 3 = 24                                         | 0          |
| **Total**                               | **345**    | **346**                                                                | **+1**     |

Table total: 47 + 53 + 44.5 + 41.5 + 44 + 45.5 + 45.5 + 24 = 345. Slot total: 47 + 53 + 44.5 + 42 + 44.5 + 45.5 + 45.5 + 24 = 346.

The 0.5 h differences are in Phase 4 and Phase 5 only. The files do not record why. I believe the plan table rows were trimmed in the v0.2 estimate review while the slot rows kept their values, but I can't confirm that. **I treat the task slots as authoritative**, because they are the work items, so the original total was 346 h, not 345 h. Phase 5's slots and plan row are not edited; only the arithmetic in the summary table below uses its slot sum.

### 2. Phase 4 with A8

| Group                                                                                | Slots         | Hours   |
| ------------------------------------------------------------------------------------ | ------------- | ------- |
| Three.js install and gates                                                           | 4.0           | 4       |
| Art brief, manifest, composite script                                                | 4.2a          | 3       |
| SVG placeholders and gothic overlays                                                 | 4.2b          | 8       |
| Painted-layer intake and integration                                                 | 4.2c          | 8       |
| Still-render harness                                                                 | 4.5s          | 1.5     |
| Pocket watch                                                                         | 4.5b          | 9       |
| Gear mechanism and portal geometry                                                   | 4.5c          | 6       |
| Entrance engine and progress flag                                                    | 4.5a          | 7       |
| Choreography                                                                         | 4.5d          | 6       |
| Entrance tests and measurement                                                       | 4.5e          | 5       |
| World reveal and songbirds                                                           | 4.5f          | 6       |
| Hub environment motion (gears, pendulum, platforms, steam, fog, waterfall, numerals) | 4.3           | 8.5     |
| Registration and hotspots                                                            | 4.1           | 1.5     |
| Tick-Tock                                                                            | 4.4           | 3       |
| CSS transition (repeat entry and fallback)                                           | 4.5           | 2       |
| The three activities                                                                 | 4.6, 4.7, 4.8 | 16      |
| Finale, audio                                                                        | 4.9, 4.10     | 4       |
| Hub tests and performance                                                            | 4.11          | 3.5     |
| Close-out                                                                            | 4.12          | 1       |
| **Phase 4 total**                                                                    |               | **103** |

Sum check: 4 + 3 + 8 + 8 + 1.5 + 9 + 6 + 7 + 6 + 5 + 6 + 8.5 + 1.5 + 3 + 2 + 16 + 4 + 3.5 + 1 = 103.

Changes since the first A8 draft (98.5 h): +1 h for the `entranceSeen` migration and its tests (4.5a, now 7 h); +1.5 h for the still-render harness (new slot 4.5s) that the visual gate needs; +1 h for the composite contact-sheet script (4.2a, now 3 h); +1 h for intake and revision of your generated layers (4.2c, now 8 h). 98.5 + 1 + 1.5 + 1 + 1 = 103.

Increase over the approved Phase 4: 103 − 42 = **+61 h** (slot basis) or 103 − 41.5 = +61.5 h (plan-table basis).

### 3. Project total

| Phase                          | Hours (slot basis) |
| ------------------------------ | ------------------ |
| 1 Foundation                   | 47                 |
| 2 Whispering Wilds             | 53                 |
| 3 Midnight Athenaeum           | 44.5               |
| 4 Clockwork Crypt (A8)         | 103                |
| 5 Thornveil Conservatory       | 44.5               |
| 6 Peculiar Atelier             | 45.5               |
| 7 Hollow Hearth                | 45.5               |
| 8 Integration and verification | 24                 |
| **Total**                      | **407**            |

47 + 53 = 100; 100 + 44.5 = 144.5; 144.5 + 103 = 247.5; 247.5 + 44.5 = 292; 292 + 45.5 = 337.5; 337.5 + 45.5 = 383; 383 + 24 = 407.

Reconciliation to the earlier figures: original slot total 346 − 42 + 103 = 407. Original plan-table total 345 − 41.5 + 103 = 406.5, which is 0.5 lower only because the Phase 5 plan row says 44 while its slots sum to 44.5. The previous A8 draft said 402 h; the difference of 5 h is 4.5 h of A8 additions (103 − 98.5) plus 0.5 h of the Phase 5 slot correction.

### 4. Range, and if the spike fails

I put the Phase 4 total at 90 to 120 h. The widest uncertainty is the watch (4.5b), the portal (4.5c) and the number of revision rounds on generated art (4.2c).

**If any gate in 4.0 fails**, the entrance work is dropped, and the dependency is not kept. Slots removed: 4.5s (1.5), 4.5a (7), 4.5b (9), 4.5c (6), 4.5d (6), 4.5e (5) = 34.5 h. The 4 h of 4.0 are already spent. Phase 4 becomes 103 − 34.5 = **68.5 h**, and the project total 407 − 34.5 = **372.5 h**. The approved CSS entrance, the painted layers, the gothic detail, the songbirds and the reveal still ship.

### 5. Optional cost cuts (not applied)

Drop the Roman numerals and filigree on the watch (about 2 h); two gear rings instead of five (about 2 h); no ghost trail on the hands (about 1 h); four birds instead of six (about 1 h). I'd keep all of them unless the schedule needs it.
