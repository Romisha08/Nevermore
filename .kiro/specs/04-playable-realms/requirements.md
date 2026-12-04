# Spec 04 — The Six Playable Realms: Requirements

## Nevermore: The Curious Children's Society

**Version:** 0.6 (amendment A8 approved by the owner; only the pre-Checkpoint-4a work is authorised)
**Status:** Final decisions applied (v0.3). Specification only. No code, art or audio has been created, and no dependency, steering file or `eslint.config.js` has been touched. Phase 1 starts only on your explicit go-ahead.

**Revision 0.6 (A8 approved, final decisions):** You approved v0.5 with four final decisions. A small optional "Watch the entrance again" control is added (REQ-R13-25, D38). Genuine alpha transparency is preferred for painted layers, with soft CSS gradient masks only where appropriate, and halos, rectangular edges and seams are checked at Checkpoint 4a (REQ-R13-22, R13-23, D39). The task-slot estimates are authoritative: Phase 4 is 103 h and the project 407 h (D40). The plan table is aligned. Only the work needed to produce the Checkpoint 4a review materials is authorised; no dependency is installed and `package.json` and the lockfile stay untouched (D41).

**Revision 0.5 (A8 revised after your review; approved in 0.6):** Applies D32 to D37. `@types/three` is chosen over hand-written types, and its six transitive dev packages are inspected and documented (design 5.3.4; REQ-R13-19). `entranceSeen` becomes a top-level progress property, not a field of `RealmActivityProgress`, with migration and behaviour tests (REQ-R13-17, R13-21). Generated painted layers come from you under an intake process (REQ-R13-22). The songbird crossing is a one-time first-entry exception (REQ-R13-20). Checkpoint 4a is a mandatory visual gate with a fixed list of what you will see (REQ-R13-23). Your conditions are recorded as REQ-R13-24. No code, asset, dependency, steering or `DEPENDENCIES.md` change has been made.

**Revision 0.4 (amendment A8, drafted, superseded by 0.5 where they differ):** Clockwork Crypt visual direction. Applies your ten decisions (D22 to D31, section 1.5). Adds a Three.js first-entry cinematic to the Crypt only (a narrow exception to D1, REQ-R06-02, the non-goals and the WebGL rule), painted raster layers for the Crypt valley (a narrow exception to REQ-R09-06), a wine-red decorative accent, a more gothic Clockhouse, small mechanical songbirds, floating numerals and a changed Crypt budget. Amended items are marked "(A8)". The other five realms, the approved Crypt gameplay, restoration states, Tick-Tock, sound and the rendering architecture are unchanged. No code, asset, dependency, steering or `DEPENDENCIES.md` change has been made for A8. See `design.md` section 5.3.1 and `tasks.md` Phase 4.

**Revision 0.3:** Final decisions. A1 approved narrowed (linear timing only for constant-rate mechanical rotation; its one sentence goes into `design-system.md` in task 1.13). A2 rejected. A3 deferred until after the Wilds gate. A4 rejected. A5 approved (Still scene toggle, REQ-R02-09). A6 approved narrowed (REQ-R06-11). A7 approved reduced (documented at Phase 8 from the code as built). Q8 rejected: no move of Atlas or Opening utilities and no task 1.14. Q9 conditional third ambience layers (REQ-R07-02). Q10 deferred to a future settings spec. Q11 approved: task 1.4 may change the one stale routes assertion.

**Revision 0.2:** Applied your decisions: finale at any 2 of 3 activities (D2), provisional character names (D7), no read-aloud (D8), educator review as a release requirement (D11, REQ-R19), reset control deferred (D12), stricter cross-realm import rule recorded as a Phase 1 task (D13), audio paths corrected to files that exist and no regeneration of existing audio (D14), ambience layers only where they add value (D15), no new mixer (D16), no copied utilities (D17), realm-scoped palettes instead of new global tokens (D18), a dedicated `SpeechBubble` (D19). Steering amendments A1–A7 were reviewed one by one and none has been applied (D10, design section 9.6). Removed: the `SoundMixer`, the copied utilities, the 19 global tokens and the music dip in finales.

**Depends on:** Spec 01 Foundation (frozen), Spec 02 Opening Experience (approved, untouched), Spec 03 Enchanted Atlas (implemented, untouched)

**Routes covered:** `/realm/:realmId` for the six ids in `REALM_IDS`

---

## 1. Feature Specification

### 1.1 Purpose

Spec 04 turns the `/realm/:realmId` stub into six playable kingdoms. Each kingdom is a layered 2.5D place with its own look, music, character, three activities and a finale. Every activity changes something visible in the world. The child can enter any kingdom and start any activity in any order.

The product must feel like a small fantasy game that happens to teach, not a quiz with decoration.

### 1.2 Goals

1. Six kingdoms that look and play differently, while sharing one navigation, progress and accessibility foundation.
2. Eighteen activities, each with its own core mechanic. No activity is a re-skinned multiple-choice question.
3. Progress means the world changes. There is no score, timer, life, streak, ranking or lock.
4. Everything a child needs to understand an activity is visible without sound.
5. Smooth on an ordinary Windows laptop without a dedicated GPU, with lighter fallbacks (lite and still) for weaker devices and reduced-motion users.
6. No change to the Opening Experience, the Society hall or the Enchanted Atlas.

### 1.3 Non-goals

- Final illustrated artwork, final mastered music and recorded voice. This spec uses code-drawn placeholder art and generated placeholder audio, as Specs 02 and 03 did. Final assets replace them at the same paths.
- Real 3D rendering (WebGL scenes, Three.js, React Three Fiber) for the realm scenes. See D1. **(A8) One exception:** the Clockwork Crypt's first-entry cinematic may use Three.js in a single temporary canvas (D22, REQ-R13-07 to R13-16). The Crypt valley, all gameplay and the other five realms stay non-WebGL. React Three Fiber stays out of scope.
- Accounts, backend, cloud save, multiplayer, analytics, AI services, parent dashboard, settings screen.
- Free-text input of any kind (see REQ-R18-04).
- Changes to the Atlas (it keeps showing visited status only).
- Any claim of educator approval or certification. Educator review is a release requirement (REQ-R19), and nothing in the app or the documents may state or imply that it has happened.
- Read-aloud of any kind (no browser speech synthesis, no online voices). Recorded audio may be considered in a later spec.
- A reset-progress control. `resetProgress` exists in the store only. A parent-gated reset is a future spec.
- A per-channel sound mixer, per-channel volume controls and a parent-gated reset. They belong to a future settings specification. The existing global `AudioControls` stays the only sound control.
- New global design tokens. **(Phase 7) One owner-approved exception:** four Hollow Hearth entrance tokens in `tokens.ts` (`COLOR_REALM_HEARTH_EMERALD`, `_BLUE`, `_TEAL`, `_NAVY`), used only by "The Awakening Lanterns" and the hub's arrival wash. No other token changes, and D18 stands for everything else.

### 1.4 Findings from inspecting the project

| Area              | What exists today                                                                                                                                                                                                                                                                                                                                                                                               | Consequence for Spec 04                                                                                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route             | `/realm/:realmId` renders `RealmStub` ("Coming in Spec 4") for any id. `routes.test.tsx` asserts that text. `SocietyIntroScene.test.tsx` asserts that `RealmStub` is still exported.                                                                                                                                                                                                                            | Replace the route element. Keep the `RealmStub` export. One assertion in `routes.test.tsx` must change (see Conflict C1).                                         |
| Realm folders     | Six `src/realms/<Name>/` folders exist with `realm.config.ts`, `index.ts` and empty `components/`, `challenges/`, `characters/`.                                                                                                                                                                                                                                                                                | Fill these folders. Add a few sibling folders (section 3 of the design).                                                                                          |
| Registry          | `realmRegistry` imports the six `realm.config` files statically. The Atlas reads names and colours only from it.                                                                                                                                                                                                                                                                                                | Realm scene code must never be reachable from `realm.config.ts` or the registry, or the Atlas would download realm code.                                          |
| Progress          | `progressStore` persists `{ realms, hasSeenOpening }` under `nevermore-progress` (version 0, shallow merge). Per realm: `visited`, `challengesCompleted: string[]`, `unlockedAt`. No per-activity state, no finale flag. The Atlas test forbids Atlas files from reading `challengesCompleted`.                                                                                                                 | Extend the same store additively with new top-level fields. Do not change `RealmProgress`. No second progress store.                                              |
| Audio             | Real files today, all WAV: Atlas (3), intro (2), opening (6), `sfx/ui` (4: begin-adventure, button-click, realm-enter, realm-select), `sfx/characters` (1: morrow-chime). No realm music or ambience exists. Realm configs list `.mp3` music, ambience and SFX files that do not exist. `soundCatalog.ts` has 9 `.mp3` entries with no `.mp3` file (4 of them, the `feedback.*` events, are needed by Spec 04). | New files are WAV and are created by the task that references them. The config path strings are corrected. Existing audio is never regenerated or replaced (D14). |
| Global audio UI   | `AudioControls` (one global mute button, fixed bottom right, `z-index: 50`) is mounted once in `App.tsx`. `audioManager` already implements per-category volume and mute, so only a UI for it is missing.                                                                                                                                                                                                       | Realm UI keeps that corner clear. No mixer is built (D16).                                                                                                        |
| Shared UI         | `Button`, `DialogBox` (parchment-pale card, 36 px close button), `Modal` (no focus trap), `Morrow`, `Transition`, `AudioControls`.                                                                                                                                                                                                                                                                              | `DialogBox` is not used in realms: it is a flat pale card and its close button is under 44 px. Realms get a themed `SpeechBubble`.                                |
| Atlas hand-off    | The Atlas calls `markVisited(id)`, plays `ui.realm-enter`, fades to `night-deep` over 600 ms, then navigates to `/realm/<id>`.                                                                                                                                                                                                                                                                                  | A realm must open from a `night-deep` veil. It must not repeat `markVisited` or the enter sound.                                                                  |
| Performance tools | The detail level (`full`/`lite`), the frame monitor and a seeded random generator live inside `src/scenes/Atlas` and `src/scenes/Opening`. `SocietyIntro` already imports the generator from the Opening folder.                                                                                                                                                                                                | Realms reuse them through one adapter. Nothing is copied (D17).                                                                                                   |
| Tokens            | `tokens.ts`, `tailwind.config.ts` and `global.css` hold the global palette. Realm configs may use only token colours.                                                                                                                                                                                                                                                                                           | Realm configs keep their colours. The extra art colours become realm-scoped palettes, not new global tokens (D18).                                                |
| Fonts             | Cinzel Decorative, Lora and Nunito are declared but not loaded. System fallbacks are active.                                                                                                                                                                                                                                                                                                                    | Layout must work with the fallbacks. No realm may depend on a specific font's metrics.                                                                            |
| Characters        | Only Morrow has final art.                                                                                                                                                                                                                                                                                                                                                                                      | All realm characters are code-drawn SVG placeholders.                                                                                                             |
| Stack             | React 19, Framer Motion 12.23.6, Zustand 5, Howler 2.2.4, Router 7. No 3D library.                                                                                                                                                                                                                                                                                                                              | CSS 3D transforms and layered SVG only. Zero dependency changes.                                                                                                  |

### 1.5 Decisions

Decisions D2, D7, D8, D10 to D21 were made by you. D1, D3 to D6 and D9 are the design's own and stay unless you say otherwise.

| #   | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Why                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | The "3D" look is built from CSS 3D transforms (perspective, `translateZ`, cuboids) and layered SVG. No WebGL and no new library.                                                                                                                                                                                                                                                                                                                                                | The brief allows real 3D only if the existing dependencies can do it without hurting performance. They cannot do it safely on integrated GPUs. |
| D2  | **Approved.** A realm finale unlocks after any 2 of the realm's 3 activities. All three activities stay open at all times. The third is optional and is never presented as required, as "one more to go", or as a goal.                                                                                                                                                                                                                                                         | A finale needs a trigger. The child must feel free to stop, continue or explore.                                                               |
| D3  | An activity is "complete" after its required rounds (4 or 5). Completed activities can be replayed forever with fresh content. Completion is permanent.                                                                                                                                                                                                                                                                                                                         | No punishment, no loss.                                                                                                                        |
| D4  | The scene shown on entry is derived from stored completions, so the world looks the way the child left it.                                                                                                                                                                                                                                                                                                                                                                      | The main reward is a transformed world.                                                                                                        |
| D5  | No free-text input. Names for creations are chosen from a fixed list of friendly names.                                                                                                                                                                                                                                                                                                                                                                                         | Child safety and privacy.                                                                                                                      |
| D6  | Creations are stored as tiny recipes inside the existing progress store, capped at 12 creatures and 12 inventions.                                                                                                                                                                                                                                                                                                                                                              | The brief says "save locally if practical".                                                                                                    |
| D7  | **Approved provisionally.** Madame Wisteria Thorne and Fennel (Thornveil Conservatory); Barnaby Fizzwick and Whistle (Peculiar Atelier); Tobias, Mabel, Wren, Ferris and Dame Hester (Hollow Hearth). They may be revisited during visual character development.                                                                                                                                                                                                                | The brief names only Salem, Professor Quill and Tick-Tock.                                                                                     |
| D8  | **Approved.** No read-aloud in this spec: no browser speech synthesis, no online voice service. Written text, pictures and numerals carry every instruction. Recorded audio may be considered later.                                                                                                                                                                                                                                                                            | Privacy and no speech assets.                                                                                                                  |
| D9  | Activities open inside the realm scene as a camera move to a close-up board. There is no separate route per activity.                                                                                                                                                                                                                                                                                                                                                           | Keeps the environment on screen and the Atlas hand-off simple.                                                                                 |
| D10 | **Decided.** A1 approved narrowed (linear only for constant-rate mechanical rotation). A2 rejected. A3 deferred until after the Wilds gate. A4 rejected. A5 approved (Still scene). A6 approved narrowed (contrast of text, focus and outlines; primaries not used for outlines if they fail). A7 approved reduced (documented at Phase 8 from the code as built). Steering files change only as design 9.6 states: the A1 sentence in task 1.13 and the A7 update at task 8.5. | Each change had to earn its place.                                                                                                             |
| D11 | **Approved.** Educator review of word lists, literacy content, science facts and emotional and social scenarios is a release requirement. No approval is claimed or implied anywhere.                                                                                                                                                                                                                                                                                           | Content accuracy and trust.                                                                                                                    |
| D12 | **Approved.** The parent-gated reset is deferred to a future spec. No reset control in this scope.                                                                                                                                                                                                                                                                                                                                                                              | Needs a design of its own (parent gate, wording).                                                                                              |
| D13 | **Approved.** A stricter cross-realm import rule, built on the `import/no-restricted-paths` rule of the plugin already installed, with a verification test. It is recorded as Phase 1 task 1.11. `eslint.config.js` is not touched until then.                                                                                                                                                                                                                                  | The current rule only catches `../*/realm.config`.                                                                                             |
| D14 | **Approved.** Audio references point only to files that exist or that the same task creates, always WAV. Existing audio is never regenerated or replaced.                                                                                                                                                                                                                                                                                                                       | Several config and catalog paths are `.mp3` files that do not exist.                                                                           |
| D15 | **Approved conditionally.** Two ambience layers per realm. The Wilds and the Conservatory may get a third only if it improves the atmosphere, does not obscure gameplay sounds, creates no confusing combination, and passes listening and performance tests.                                                                                                                                                                                                                   | Sound clarity and performance come first.                                                                                                      |
| D16 | **Approved.** No `SoundMixer`. The existing audio manager already supports per-category volume and mute, but nothing in the realm experience needs a per-channel UI.                                                                                                                                                                                                                                                                                                            | Avoid duplicating existing audio features.                                                                                                     |
| D17 | **Decided.** No copies of `detailLevel`, the frame monitor or `seededRandom`, and no move of them. Realms use one adapter over the existing modules. The optional refactor (former task 1.14) is rejected.                                                                                                                                                                                                                                                                      | One source of truth, with Atlas and Opening untouched.                                                                                         |
| D18 | **Approved.** Colours unique to one environment are realm-scoped palettes. Only five colours shared by two or more realms go in a shared core palette. No new global design tokens.                                                                                                                                                                                                                                                                                             | Keeps the global design system focused.                                                                                                        |
| D19 | **Approved.** A dedicated `SpeechBubble` for realm characters (design section 3.12).                                                                                                                                                                                                                                                                                                                                                                                            | `DialogBox` is a flat pale card with a 36 px close button.                                                                                     |
| D20 | **Approved.** Task 1.4 may change the one `routes.test.tsx` assertion that expects the old realm stub text. `RealmStub` stays exported.                                                                                                                                                                                                                                                                                                                                         | The assertion is stale once the route is real.                                                                                                 |
| D21 | **Deferred.** Per-channel volume controls and the parent-gated reset belong to a future settings specification.                                                                                                                                                                                                                                                                                                                                                                 | Out of scope for the realms.                                                                                                                   |
| D22 | **(A8) Approved.** Approach A: Three.js is used for the Clockwork Crypt's cinematic entrance only. The valley, gameplay, hotspots, Tick-Tock and the restoration system stay on the existing layered architecture. D1 is amended for that one entrance only.                                                                                                                                                                                                                    | The entrance needs real 3D (a lit, engraved watch and a gear portal). Everything else does not.                                                |
| D23 | **(A8) Approved in principle.** `three` is added only after the exact version, bundle size, compatibility and performance are checked (task 4.0) and `DEPENDENCIES.md` is updated. If the checks fail the gates in design 5.3.4, the entrance falls back to the CSS version and no dependency is added.                                                                                                                                                                         | Dependency policy.                                                                                                                             |
| D24 | **(A8) Approved.** Amendments to D1, REQ-R06-02, the matching non-goal and the WebGL rule are narrow and Crypt-only. The rendering architecture of the six kingdoms is not changed.                                                                                                                                                                                                                                                                                             | Limit the blast radius.                                                                                                                        |
| D25 | **(A8) Decided.** The pocket watch is an engraved antique golden watch with a sleepy, curious face, warm amber eyes and a subtle smile. Mysterious and slightly eerie, never demonic or frightening. No skulls, red eyes or horror imagery.                                                                                                                                                                                                                                     | Child safety (REQ-R06-10).                                                                                                                     |
| D26 | **(A8) Approved.** Wine-red is a Crypt-scoped decorative accent for banners, selected architectural details and a few ornaments. It never carries meaning or text.                                                                                                                                                                                                                                                                                                              | Moodboard direction.                                                                                                                           |
| D27 | **(A8) Approved.** The Clockhouse and its neighbours become more gothic (taller towers, pointed windows, ornate detail, dramatic silhouettes). The wide mechanical valley composition stays, and the Clockhouse stays the dominant focal point. The valley must not become a cathedral.                                                                                                                                                                                         | Keeps the approved composition.                                                                                                                |
| D28 | **(A8) Approved.** The Crypt environment uses detailed painterly or generated artwork as separate raster layers, together with independent SVG/CSS interactive elements. No single flat background. Gears, bridges, machinery, birds and interactive objects stay independently controllable. Resolution and format are fixed only after the budget check (design 5.3.5).                                                                                                       | Detail without losing control.                                                                                                                 |
| D29 | **(A8) Approved.** The entrance lasts about 7 s on first entry, can be skipped at once, and never blocks interaction. Reduced-motion and low-power fallbacks stay.                                                                                                                                                                                                                                                                                                              | Child agency.                                                                                                                                  |
| D30 | **(A8) Approved.** Mechanical birds are small, friendly brass songbirds that cross the scene in both directions at different depths during the world reveal.                                                                                                                                                                                                                                                                                                                    | Child safety.                                                                                                                                  |
| D31 | **(A8) Approved.** The Crypt identity stays dark teal, navy, bronze, brass, copper-rust and lantern-amber, with added gothic detail, stained glass, ornate ironwork, fog, warm windows and intricate machinery.                                                                                                                                                                                                                                                                 | Brand consistency.                                                                                                                             |
| D32 | **(A8) Approved.** Use `@types/three` for the types (not hand-written). Its six transitive dev dependencies are inspected before installation, the audit is confirmed, and every package is documented in `DEPENDENCIES.md` (design 5.3.4).                                                                                                                                                                                                                                     | Strict TypeScript needs types.                                                                                                                 |
| D33 | **(A8) Approved.** `entranceSeen` is a top-level progress property. `RealmProgress` and `RealmActivityProgress` are not changed. Existing saves migrate safely. First entry, subsequent visits and replay behaviour are tested.                                                                                                                                                                                                                                                 | Least change to existing structures.                                                                                                           |
| D34 | **(A8) Decided.** The painted environment art is generated by you with ChatGPT, as separate layers. Interactive machinery, birds, Tick-Tock and hotspots stay independent DOM/SVG elements. No single flat image of the world.                                                                                                                                                                                                                                                  | Control and accessibility.                                                                                                                     |
| D35 | **(A8) Approved.** The songbird speed exception applies to a one-time cinematic world reveal only. It never becomes continuous ambient movement and it respects reduced motion and Still scene.                                                                                                                                                                                                                                                                                 | Calm motion rules stay intact.                                                                                                                 |
| D36 | **(A8) Approved.** Checkpoint 4a is a mandatory visual gate. Before further implementation you see the watch stills, the face design, the open gear mechanism, the assembled portal and the environment artwork.                                                                                                                                                                                                                                                                | You approve the look before more is built.                                                                                                     |
| D37 | **(A8) Decided.** Conditions: preserve gameplay and activity requirements; preserve keyboard accessibility and DOM interaction; keep the CSS fallback; do not exceed an asset or performance budget without your explicit approval; do not modify other kingdoms or completed phases.                                                                                                                                                                                           | Scope control.                                                                                                                                 |
| D38 | **(A8) Approved.** A small optional "Watch the entrance again" control (REQ-R13-25). It must not clutter gameplay or break the 18% chrome limit, replays only on explicit selection, and respects reduced motion and Still scene.                                                                                                                                                                                                                                               | Replay on request.                                                                                                                             |
| D39 | **(A8) Decided.** Painted layers prefer genuine alpha. Soft CSS gradient masks only where appropriate. Halos, rectangular edges and seams are checked at Checkpoint 4a, and poor masking means the artwork is revised.                                                                                                                                                                                                                                                          | Quality of the layered look.                                                                                                                   |
| D40 | **(A8) Approved.** The task-slot estimates are authoritative: Phase 4 is 103 h and the project 407 h. The Three.js fallback is 68.5 h for Phase 4 and 372.5 h overall. The plan table is aligned (Phase 4 103 h, Phase 5 44.5 h).                                                                                                                                                                                                                                               | One consistent estimate.                                                                                                                       |
| D41 | **(A8) Decided.** Only the pre-Checkpoint-4a work needed for the visual review materials is authorised. No dependency is installed, and `package.json` and the lockfile are not modified. Checkpoint 4a stays a mandatory gate.                                                                                                                                                                                                                                                 | Staged approval.                                                                                                                               |

---

## 2. Requirements

EARS notation. Numbering: `REQ-R<group>-<item>`. "The realm" means any of the six realm scenes. "Activity" means one of the 18 games.

### REQ-R01 — Route, loading and entry

**REQ-R01-01** WHEN the route is `/realm/<id>` and `<id>` is one of `REALM_IDS`, the app SHALL render that realm's scene inside the shared `Transition`.

**REQ-R01-02** WHEN `<id>` is not in `REALM_IDS`, the app SHALL redirect to `/atlas` with `replace`.

**REQ-R01-03** Each realm's scene code, art and audio SHALL load lazily, in its own chunk. The Opening, Society hall and Atlas bundles SHALL NOT grow by more than 2 kB gzip in total because of this spec.

**REQ-R01-04** WHILE a realm chunk loads, the app SHALL show a `night-deep` loading view tinted with the realm's `colorPalette.primary` and a small glowing mark with an accessible name "Opening the kingdom". There SHALL be no blank or white frame between the Atlas fade and the realm.

**REQ-R01-05** The realm SHALL NOT call `markVisited` again or play `ui.realm-enter`. The Atlas already did both. Arriving by typing a URL directly SHALL call `markVisited` once.

**REQ-R01-06** `RealmStub` SHALL stay exported from `RouteStubs.tsx`, marked legacy and test-only, and no application file other than `RouteStubs.tsx` SHALL render it. A test SHALL enforce this, as Spec 03 did for `AtlasStub`.

**REQ-R01-07** Realm entry SHALL play the realm's own transition (design section 8) in at most 2.5 s from the first realm frame to the child being able to act. Any pointer press or key press during the transition SHALL finish it at once. **(A8) Exception:** the Clockwork Crypt's first-entry cinematic MAY last about 7 s (REQ-R13-08). The 2.5 s limit still applies to every repeat entry and to all other realms, and the child is never forced to wait in any case. _(Text above kept for history; later approved exceptions follow.)_ **(T1, PA1) Exceptions:** the Thornveil Conservatory (10.9 s cap) and the Peculiar Atelier (7.5 s cap) entrances, as recorded in design 5.4.1 and 5.5.1. **(HH1) Exception, owner-approved in Phase 7:** the Hollow Hearth's entrance "The Awakening Lanterns" plays on every entry and lasts at most 14 s (shortened from 25 s after the owner's visual review), with an entry cap of 15 s for that realm only (`hollow-hearth-entrance-awakening-lanterns.md`). Skip and Escape end it at once; Tab never ends it; the press that unlocks browser audio does not end it; stray presses in its first 0.8 s are ignored; any later key or press ends it. Every other realm's cap is unchanged.

**REQ-R01-08** The realm's character SHALL greet the child with one short line (at most 12 words) after the transition. The greeting SHALL NOT block interaction. It SHALL play on the first entry only. On later entries the character SHALL show a short silent gesture instead.

**REQ-R01-09** Phase 1 SHALL change only the one `routes.test.tsx` assertion that expects the old realm stub text, and SHALL keep the `RealmStub` export. No other routing test SHALL be weakened or edited. New tests SHALL cover a valid realm id, an unknown id redirecting to `/atlas`, and the legacy stub export.

### REQ-R02 — Shared realm experience

**REQ-R02-01** Every realm SHALL show a full-screen layered environment with a wide establishing composition, a clear focal point, foreground objects that create depth, and a background that extends past the playable area.

**REQ-R02-02** Every realm SHALL show its character, three activity hotspots, and additional discoverable objects (at least four per realm) that react when touched but are never required.

**REQ-R02-03** The three activity hotspots SHALL sit inside the realm's central column (x 592–1008, y 250–760 on the 1600×900 artboard), so they remain visible on portrait phones as well as desktops. Their hit diameter SHALL be at least 124 world units (44 CSS px on the smallest supported stage).

**REQ-R02-04** The realm SHALL also offer an "activity tray": three buttons, one per activity, reachable by keyboard and always visible, so no activity depends on finding a spatial hotspot.

**REQ-R02-05** The realm SHALL show a "Back to the Atlas" button at all times, at least 44×44 px, top left, which navigates to `/atlas`. Pressing Escape inside an activity SHALL return to the realm view. Pressing Escape on the realm view SHALL NOT leave the realm.

**REQ-R02-06** The realm SHALL show a quiet progress indicator: three small lanterns, one per activity. A lantern is dim when untried, softly outlined when discovered, and lit with a visible flame shape when complete. The indicator SHALL NOT show numbers, percentages, bars or "remaining" counts. Its accessible text SHALL read, for example, "Two lanterns are lit."

**REQ-R02-07** WHEN the realm view is the current view, UI chrome (toolbar, tray, lanterns) SHALL occupy no more than 18% of the viewport area at 1366×768, so the environment is the most prominent element.

**REQ-R02-08** The bottom-right 68×68 px corner SHALL stay free of realm UI, because the global `AudioControls` sits there.

**REQ-R02-09** Every realm SHALL offer a user-controlled "Still scene" toggle in its toolbar. It SHALL default to on when `prefers-reduced-motion: reduce` is set. When on, it SHALL stop or strongly reduce non-essential continuous animation (ambient loops, drifting particles, pointer parallax, camera drift), SHALL keep every interaction working, and SHALL keep the visual feedback that carries meaning (it appears as short opacity changes). The toggle is session-scoped. The realm SHALL NOT add its own volume or mute controls: sound is controlled by the existing global `AudioControls`. The Opening and the Atlas are not changed by this requirement.

**REQ-R02-10** The realm SHALL NOT contain external links, advertising, purchases, chat, sharing or any element that leaves the app other than the route back to `/atlas`.

**REQ-R02-11** No child-facing text, lantern state, tray label, caption or accessible name SHALL state or imply the finale threshold. In particular it SHALL NOT use "2 of 3", "one more", "almost there", "finish", "complete them all", "remaining" or similar. Lanterns describe what is lit, never what is missing. The third activity SHALL be offered exactly like the other two.

### REQ-R03 — Activity framework and interactions

**REQ-R03-01** Each activity SHALL be started by choosing its hotspot, or its tray button. The camera SHALL move to a close-up of the activity board in at most 0.7 s (opacity-only under reduced motion).

**REQ-R03-02** Every activity SHALL show, at all times, a "Show me how" control that replays a short wordless demonstration, an instruction line of at most 12 words, and an "Exit" control that returns to the realm view without losing progress.

**REQ-R03-03** Every activity SHALL work with a mouse, a touch screen and the keyboard alone. Any action that can be done by dragging SHALL also be doable by selecting a piece and then selecting a destination, and by keyboard.

**REQ-R03-04** Dragging SHALL use pointer events with a single pointer and no path-dependent gesture. A piece released outside a valid place SHALL glide back to where it came from.

**REQ-R03-05** Every activity SHALL be a state machine with the states `intro`, `playing`, `feedback`, `roundComplete` and `complete`, and SHALL be testable without a browser pointer.

**REQ-R03-06** Every activity SHALL have 4 or 5 required rounds, arranged in three gentle tiers (design section 3.9). Content for each tier SHALL contain at least 6 distinct items so replay is fresh.

**REQ-R03-07** The 18 activities SHALL use these 18 different core mechanics: environmental sequence puzzles, memory sequence, clue deduction (Wilds); letter placement, word-picture matching, story ordering (Athenaeum); quantity counting and repair, number-line sequencing, balance and comparison (Crypt); cause-and-effect growth, habitat matching, light-and-shadow experiment (Conservatory); open construction, creature building, colour mixing (Atelier); emotion recognition, perspective exploration, social problem exploration (Hearth).

**REQ-R03-08** No activity SHALL be a plain "pick the right answer from a list" screen as its whole mechanic. Where a choice among options exists, it SHALL be embedded in a manipulation of the scene (placing, building, mixing, balancing, ordering, lighting).

**REQ-R03-09** An activity SHALL never present more than 4 choices at once in tier 1 and 6 in tier 3, except open construction activities, which present a bounded palette of at most 9 components.

**REQ-R03-10** Hotspots, pieces and slots SHALL show these states visibly (not by colour alone): rest, hover or focus (lift, outline, glow), selected (raised, thicker outline, a "held" tag shape), done (fixed in place, with a small flame or tick glyph).

**REQ-R03-11** Character speech SHALL appear in a dedicated `SpeechBubble`: solid dark fill, a thin realm-accent border, `parchment-light` body text at least 16 px, at most 12 words, one line at a time, and no more decoration than one static corner flourish. It SHALL NOT use `DialogBox` or any pale card.

**REQ-R03-12** A `SpeechBubble` SHALL be placed next to its speaker so that it never overlaps the activity board, an activity hotspot, the toolbar, the activity tray, the activity frame or the reserved 68×68 px bottom-right corner of `AudioControls`. If no free position exists it SHALL dock under the activity title bar at no more than 40% of the viewport width.

**REQ-R03-13** A line SHALL stay until it is replaced or dismissed. It SHALL NOT disappear on a timer. It SHALL be dismissible by tap, click, Enter on its dismiss button (at least 44×44 px) or Escape. Pressing the speaking character SHALL repeat the last line. A new line SHALL NOT move keyboard focus.

**REQ-R03-14** Under reduced motion or Still scene, a `SpeechBubble` SHALL appear with a 150 ms opacity change only. Its text SHALL also reach assistive technology through the realm's single polite live region, not through a second region of its own.

### REQ-R04 — Feedback, language and retry

**REQ-R04-01** Feedback SHALL be positive first. A try that is not yet right SHALL be answered with a gentle line that names something the child did well or noticed, then invites another look. Copy SHALL come from one reviewed list (`feedbackCopy`), with the forbidden-word test of REQ-R04-06.

**REQ-R04-02** A try that does not fit SHALL never produce a buzzer, red flash, shake, screen dim, lost piece, lost progress, reduced score, or locked content. The piece glides back. A soft low tone MAY play. A visible caption and a small gentle glyph SHALL always accompany any sound.

**REQ-R04-03** Hints SHALL escalate in four steps without ever ending an activity: (1) encouragement, (2) soft highlight of the relevant area, (3) the character points and one distractor leaves the board, (4) the character and child finish the round together ("Let's do this one together"). Step 4 SHALL always count as a completed round.

**REQ-R04-04** A child SHALL always be able to choose "Try a different one" for a round, at no cost, after one unsuccessful try.

**REQ-R04-05** No timer, countdown, progress-draining bar, "hurry" cue, flashing urgency or limited number of tries SHALL appear anywhere in the realm. Nothing in the realm SHALL change because the child waited.

**REQ-R04-06** A test SHALL scan every child-facing string in realm content and feedback copy and fail if it contains any of: "wrong", "incorrect", "fail", "failed", "mistake", "bad", "lose", "lost" (as a verb), "game over", "hurry", "quick", "time's up", "punish", "stupid", "dumb", "no!". The word "lost" is allowed only as an adjective describing story objects (for example "the lost paths").

**REQ-R04-07** Instruction and speech lines SHALL be at most 12 words and use words a 5-year-old knows. Morrow-style warmth applies to all realm characters: a kind, curious friend, never a teacher or judge.

**REQ-R04-08** Success SHALL be shown by shape, motion and text together: a lit glyph, a visible change in the scene and a caption. Colour alone SHALL NOT signal success or "not yet".

### REQ-R05 — Progression and persistence

**REQ-R05-01** Realm progress SHALL be stored in the existing `useProgressStore`. No second progress store SHALL be created. `RealmProgress` and the existing actions SHALL keep their current shape and behaviour.

**REQ-R05-02** The store SHALL gain additive top-level state: per realm, the activities discovered, rounds completed per activity, and whether the finale has been seen; and a bounded list of saved creations. Existing saves without these fields SHALL load without error and without data loss.

**REQ-R05-03** Completing an activity SHALL call the existing `completeChallenge(realmId, activityId)`. The activity ids are listed in design section 3.5.

**REQ-R05-04** Resetting progress SHALL clear the new state too.

**REQ-R05-05** The restoration level of a realm (0 to 3) SHALL be derived from `challengesCompleted` only. The realm SHALL render the matching world state on entry with no replay of past reveals.

**REQ-R05-06** WHEN a child completes the second activity of a realm for the first time, the finale SHALL start once, after the activity's own reward has finished. After it, `finaleSeen` SHALL be true and the finale SHALL not replay automatically. A "Watch the finale again" control SHALL be available from the realm view once seen.

**REQ-R05-07** Partial rounds SHALL be saved at round boundaries only. Leaving mid-round SHALL resume at the start of that round.

**REQ-R05-08** Progress SHALL be saved to `localStorage` only. Nothing SHALL be transmitted.

**REQ-R05-09** The realm SHALL NOT show streaks, daily rewards, scores, rankings, badges for speed, "come back tomorrow" messages, or any comparison between children.

**REQ-R05-10** The Atlas SHALL keep reading only `visited`. No Atlas file SHALL change.

**REQ-R05-11** The finale SHALL be described to the child as the world waking up, never as a reward or goal. It SHALL start automatically once, after the second activity of a realm is first completed, whichever two they are. Completing the third activity SHALL only add the level-3 touch of design section 4.4.

### REQ-R06 — Visual design and 2.5D rendering

**REQ-R06-01** Each realm SHALL be built from at least 6 and at most 9 depth layers on the 1600×900 artboard (design section 4), each with a numeric depth.

**REQ-R06-02** Depth SHALL come from layered SVG, CSS perspective and `translateZ`, parallax from pointer position, scale and blur-free shading (gradients), and CSS 3D cuboids and rings for rotating objects. No `<canvas>`, WebGL, Three.js or video SHALL be used. **(A8) Single exception:** the Clockwork Crypt's first-entry cinematic MAY use one temporary Three.js canvas under REQ-R13-07 to R13-16. After it ends, the canvas, its WebGL context and all its GPU resources SHALL be released, and the Crypt valley and every other realm stay free of canvas and WebGL.

**REQ-R06-03** Pointer parallax SHALL move layers by at most 24 px at 1600 px stage width and tilt by at most 1.2°. Camera moves (arrival settle, activity focus) SHALL last at most 1.6 s and 0.7 s, use zoom of at most 1.35, and never rotate more than 1.2°.

**REQ-R06-04** Every realm SHALL use its own lighting scheme, silhouette language and dominant material (design sections 5.x), so six screenshots are distinguishable at thumbnail size.

**REQ-R06-05** Every interactive object SHALL be visibly distinct from scenery through light: a warm rim glow, a golden or realm-accent outline on hover and focus, and a slight lift. Important objects SHALL NOT all animate at once. At most 3 objects SHALL have attention animation at the same time.

**REQ-R06-06** Ambient animation SHALL use only `transform` and `opacity` (design-system rule 1), except the single hovered or selected object, which MAY use a `drop-shadow` filter, as the Atlas does. SVG art files SHALL contain no `<filter>` elements and no `<foreignObject>`.

**REQ-R06-07** No element SHALL flash more than 3 times in any one second, and no region larger than 10% of the stage SHALL change brightness by more than 20% faster than 0.3 Hz (design-system WebGL rule 5, applied here too).

**REQ-R06-08** Scene art that replaces a placeholder SHALL keep the same artboard, crop and safe area.

**REQ-R06-09** Characters SHALL be built from separate SVG parts so they can animate (head, eyes, tail, wings, and so on), with an idle, a thinking, a pointing and a happy pose each.

**REQ-R06-10** Nothing in a realm SHALL be frightening: no sudden appearance, no looming faces, no grasping shapes, no eyes in darkness without a warm light source, no realistic danger. Gothic elements SHALL read as cosy and curious (child-safety.md).

**REQ-R06-11** Colours unique to one realm's art SHALL live in that realm's own `content/palette.ts`. Colours shared by two or more realms SHALL live in one shared `core/realm/palette.ts` (five entries). No colour SHALL be added to `tokens.ts`, `tailwind.config.ts` or `global.css`. Functional text SHALL reach 4.5:1 (large text 3:1). Focus indicators, interactive outlines and control boundaries SHALL reach 3:1 against their background. A realm's primary colour SHALL NOT be used for an interactive outline or focus indicator if it fails that ratio; the realm accent or `lantern-amber-light` is used instead. Decorative realm colours MAY stay decorative: they are exempt from contrast rules, SHALL NOT carry text, and SHALL NOT be the only boundary of a control. Automated contrast checks SHALL cover these rules.

**REQ-R06-12** `linear` animation timing SHALL be used only for constant-rate mechanical rotation (for example continuously turning gears, wheels and propellers), never as a general default. All other animation keeps the existing timing conventions. Hub rotation SHALL take 60–90 s per turn and a running machine 8 s or slower.

### REQ-R07 — Audio

**REQ-R07-01** Each realm SHALL claim a soundscape through `useSoundscape`: one music loop and up to three ambience loops, read from the realm's `RealmConfig.audio`. Entering from the Atlas SHALL crossfade, and leaving SHALL crossfade back.

**REQ-R07-02** Each realm SHALL use two ambience loops. The Whispering Wilds and the Thornveil Conservatory MAY receive a third "restored" loop (from the realm's scene spec, starting at restoration level 2 on channel 2) only if all of these hold after listening and measurement: it gives a meaningful atmospheric improvement; it does not obscure gameplay sounds or other audio cues; it creates no unpleasant or confusing combination with the other layers; and it passes the listening test and the performance check. Otherwise the realm keeps two layers. No third layer SHALL be added merely to satisfy this specification.

**REQ-R07-03** All new SFX SHALL be named `SfxEvent`s listed in `soundCatalog.ts`. No component SHALL use a raw audio path.

**REQ-R07-04** All SFX SHALL peak at or below the realm's ambient music level. Incorrect-try feedback SHALL be a soft low tone. There SHALL be no buzzers, alarms, screams, creaks, groans, heartbeat-like thumps, sudden silence followed by noise, or sharp cracks. Ticking SHALL be at most one soft wooden tick every 1.5 s.

**REQ-R07-05** Every audio cue SHALL have a visual counterpart. No instruction or state SHALL be conveyed by audio alone.

**REQ-R07-06** The realm SHALL be fully playable with all audio muted.

**REQ-R07-07** Missing audio files SHALL fail silently, as today.

**REQ-R07-08** Placeholder audio SHALL be generated as WAV files by appending recipes to `scripts/generate-placeholder-audio.mjs`, and checked by tests for existence, format, loop-point trimming and peak level, as Spec 03 did. Existing audio files SHALL NOT be regenerated, replaced or modified. Hash comparison of `public/audio` before and after SHALL prove it.

**REQ-R07-09** No path in a realm config, spec, catalog entry or test SHALL refer to a file that does not exist, unless the same task creates that file. Realm config audio strings SHALL be corrected to WAV paths. The two unused SFX fields SHALL point to the existing `realm-select.wav` and `realm-enter.wav`.

**REQ-R07-10** The finale and every other realm feature SHALL leave the child's music, ambience and SFX volume and mute settings alone. Nothing in a realm SHALL call `setVolume`.

**REQ-R07-11** No realm SHALL use a ticking ambience layer. (The Clockwork Crypt finale clock is a scheduled soft SFX at most once every 1.5 s, REQ-R07-04.) The configured "ticking" ambience layers of the Midnight Athenaeum and the Clockwork Crypt SHALL be replaced by a room-tone layer and a steam-and-hum layer.

### REQ-R08 — Accessibility

**REQ-R08-01** All realm screens SHALL meet WCAG 2.1 AA: text contrast of at least 4.5:1 (3:1 for large text), visible focus ring on every interactive element, targets of at least 44×44 px, and `lang="en"` on the document.

**REQ-R08-02** Every image, SVG and character SHALL have an accurate `aria-label` or `alt`, or be hidden with `aria-hidden="true"` if purely decorative. Each realm SHALL have one `h1`, the realm name.

**REQ-R08-03** The realm view SHALL be a landmark region labelled with the realm name. The activity board SHALL be a labelled region. Feedback and character lines SHALL be announced through one polite live region per realm.

**REQ-R08-04** Keyboard focus order on the realm view SHALL be: Back button, activity tray, character, discoverable objects, toolbar controls. On opening an activity, focus SHALL move to the activity heading. On exit, focus SHALL return to the control that opened it.

**REQ-R08-05** `prefers-reduced-motion: reduce` SHALL produce the still form: no parallax, no ambient loops, no camera motion, opacity-only transitions, and one-off beats replaced by short opacity changes. Activities SHALL stay fully playable.

**REQ-R08-06** Memory activities SHALL show each cue with a shape, a number and a light (not colour alone). Cue timing SHALL be slow (at least 0.9 s per cue), repeatable at will, and the child's answer SHALL never be timed.

**REQ-R08-07** Text SHALL be at least 16 px (UI labels at least 14 px) at 100% zoom, remain readable at 200% zoom on a 1366×768 window, and use the `display`, `body` and `ui` font roles per the design system.

**REQ-R08-08** Pointer targets SHALL NOT rely on hover. Information shown on hover SHALL also be reachable by focus and touch.

**REQ-R08-09** Activities SHALL give a non-visual way to understand state through live-region text (for example "Fern slot 2 holds the blue mushroom"), even where the core task is visual. This is a best-effort support, not a claim that every visual task is fully accessible without sight. Remaining gaps are listed in the audit (task 8.4).

**REQ-R08-10** No colour pair that depends on red/green discrimination SHALL be the only cue in any activity. Colour-mixing and colour-matching tasks SHALL also show names and a pattern or glyph per colour.

### REQ-R09 — Performance

**REQ-R09-01** On a 2019-class laptop with integrated graphics at 1366×768, a realm in full mode SHALL hold a median of at least 50 fps and a 5th-percentile of at least 30 fps during idle ambience and during each activity. Measured as in Spec 03's perf report. Real-device confirmation is **Requires your review**.

**REQ-R09-02** A realm SHALL decide `full` or `lite` once per page session using the existing Atlas detail module (same signals: `deviceMemory <= 2`, `hardwareConcurrency <= 2`, `saveData`) and the existing one-way frame monitor, both reached through a single adapter, not copied. A switch to lite made on the Atlas therefore carries into the realm. Lite SHALL flatten 3D (no `preserve-3d`), disable pointer parallax, cut particles to a third, and drop all but one attention animation.

**REQ-R09-03** Concurrent animated elements SHALL not exceed 60 in full and 20 in lite. DOM particles SHALL not exceed 24 (hub) plus 12 (activity) in full and 8 in lite. Composited layers in a stage SHALL not exceed 16.

**REQ-R09-04** The "Still scene" toggle, reduced motion and a hidden page SHALL all pause ambient CSS animation (`animation-play-state: paused` through a data attribute on the stage root).

**REQ-R09-05** Per realm: initial JS at most 60 kB gzip beyond the shared foundation; shared realm foundation at most 45 kB gzip; initial art for the realm view at most 400 kB gzip transferred; each activity's close-up art loads when the activity first opens and is at most 150 kB gzip; decoded images at most 40 MB (Spec 03 budget). A new script `scripts/check-realm-budget.mjs` SHALL check these.

**REQ-R09-06** Realm art SHALL be vector. Any raster addition requires owner approval and follows the Spec 03 raster rules. **(A8) Approved for the Clockwork Crypt only** (D28): painted raster layers in WebP, under the budget of REQ-R13-12. REQ-R09-05's 400 kB initial-art figure is replaced for the Crypt by the budget in REQ-R13-12.

**REQ-R09-07** Event handlers that track the pointer for parallax SHALL write CSS variables in `requestAnimationFrame` and SHALL NOT trigger React re-renders.

**REQ-R09-08** Leaving a realm SHALL stop all timers, listeners and animation frames. Navigating Atlas to realm and back 10 times SHALL not grow the number of listeners or Howl instances.

### REQ-R10 — Architecture and code rules

**REQ-R10-01** No dependency SHALL be added, removed or changed. `package.json`, `package-lock.json` and `DEPENDENCIES.md` stay untouched. **(A8) Single exception (D23):** `three` (and its type declarations, see design 5.3.4) MAY be added in task 4.0, only after you approve the spec and only if the gates of design 5.3.4 pass. Versions are exact, `DEPENDENCIES.md` is updated and the full verification is re-run. Nothing else changes.

**REQ-R10-02** Shared logic SHALL live in `src/core/realm/`, shared UI in `src/ui/`, and each realm's own scene, characters, activities and content in `src/realms/<Name>/`. A file in one realm SHALL NOT import from another realm.

**REQ-R10-03** The cross-realm rule SHALL be strengthened, using `import/no-restricted-paths` from the plugin already installed (no new dependency), so that it resolves aliases and relative paths alike. Files under `src/realms/<A>/` SHALL NOT import `src/realms/<B>/` through `@realms/B`, `@/realms/B` or any relative path. Files under `src/core`, `src/ui`, `src/hooks` and `src/scenes` SHALL import realm code only through each realm's `realm.config.ts` or `scene.tsx`. Realms SHALL NOT import `src/scenes` directly. The shared imports `@core`, `@ui`, `@/hooks`, `@assets` and the realm's own folder SHALL remain allowed. Tests SHALL prove both a passing and a failing case for each part. `eslint.config.js` SHALL be changed only in task 1.11.

**REQ-R10-04** Realm scenes SHALL be reachable only through a loader map in `src/core/routing/` that uses dynamic `import()` of a `scene` entry file in each realm folder. Nothing statically imported by `realm.config.ts`, `realmRegistry.ts` or the realm `index.ts` SHALL import scene code.

**REQ-R10-05** Code SHALL follow `coding-standards.md`: strict TypeScript, no `any`, named exports (default exports only for the lazy scene entry), `<Name>Props`, barrels, import order, no `TODO`, `// Spec N:` for deferred work, components near 150 lines or fewer, co-located tests.

**REQ-R10-06** Existing tests SHALL keep passing, except the single `routes.test.tsx` assertion of REQ-R01-09 (approved, Q11). No other Spec 01–03 test is edited.

**REQ-R10-07** The `Opening`, `SocietyIntro` and `Atlas` source files SHALL be byte-identical after this spec, verified by a protected-files check (task 1.0).

**REQ-R10-08** Activity logic (rules, rounds, hints, scoring of "fit") SHALL be separate from rendering, in pure functions or reducers that can be tested without a DOM.

**REQ-R10-09** `detailLevel`, the frame monitor and `seededRandom` SHALL NOT be copied, moved or refactored in Spec 04. Realms SHALL reach them only through one adapter file in `src/core/realm/`. The Atlas and Opening modules stay exactly as they are.

**REQ-R10-10** `src/core` SHALL NOT gain further imports from `src/scenes` beyond that one adapter.

### REQ-R11 — The Whispering Wilds

**REQ-R11-01** The realm SHALL deliver the environment, character Salem, transition and finale in design section 5.1, and the three activities in sections 6.1 to 6.3.

**REQ-R11-02** Lost Forest Paths SHALL let the child restore a broken stone path by completing sequences, odd-one-out, footprint and missing-piece puzzles with draggable stone pieces. Success SHALL light the path and reveal a hidden forest place.

**REQ-R11-03** The Firefly Sequence SHALL show a light-and-note sequence of 2 to 6 fireflies and let the child repeat it, with unlimited replays, no timing on the answer, and a miss answered by a gentle replay of the sequence so far.

**REQ-R11-04** The Ancient Tree's Riddles SHALL give 1 to 3 picture clues and let the child examine scene objects to find the one that fits all clues, with ruled-out objects dimming and showing a short reason.

**REQ-R11-05** WHEN the realm reaches level 2, the finale SHALL wake the Whispering Tree (branches unfold, golden leaves, forest lights, Salem celebrates) and add the "awakened forest" scene state.

### REQ-R12 — The Midnight Athenaeum

**REQ-R12-01** The realm SHALL deliver the environment, character Professor Quill, transition and finale in design section 5.2, and the three activities in sections 6.4 to 6.6.

**REQ-R12-02** Letter Hunt SHALL let the child place floating letters into the gaps of words, with an illustration for every word, 3- to 5-letter words, and the finished word releasing a small object from the book.

**REQ-R12-03** Words Come Alive SHALL match a glowing word to one of the illustrated objects, and the matched word SHALL transform into a small animated 3D-style object.

**REQ-R12-04** The Broken Storybook SHALL let the child order 3 to 4 picture panels into a story and then play the story back as a short animated sequence.

**REQ-R12-05** The realm SHALL show letters in a clear rounded face, with both upper and lower case available, and SHALL never require the child to read more than the word being worked on.

### REQ-R13 — The Clockwork Crypt

**REQ-R13-01** The realm SHALL deliver the environment, character Tick-Tock, transition and finale in design section 5.3, and the three activities in sections 6.7 to 6.9.

**REQ-R13-02** Repair the Gears SHALL present machine problems as countable objects (and numerals at higher tiers), with numbers up to 5 in tier 1, up to 10 in tier 2 and up to 20 in tier 3.

**REQ-R13-03** The Number Bridge SHALL ask for missing tiles in counting sequences forward, backward and by 2, 5 or 10, with the bridge extending as tiles lock in.

**REQ-R13-04** The Balancing Machine SHALL tilt in proportion to what is on each pan and SHALL let the child add or remove items until it is level, with the result also shown by a level-indicator shape and text.

**REQ-R13-05** The realm SHALL contain no tombs, skeletons or burial imagery. The word "Crypt" in the realm name SHALL be treated as "a hidden vault of machines".

**REQ-R13-06** There SHALL be no ticking countdown anywhere. The finale clock MAY tick at most once every 1.5 s, as a soft wooden tone.

#### (A8) Clockwork Crypt visual direction

**REQ-R13-07 Cinematic entrance.** On the child's first entry to the Crypt, and only when full detail is available (REQ-R13-09), the realm SHALL play a Three.js cinematic. A giant antique golden pocket watch hangs in darkness. Its hands turn backwards. It opens to show concentric rotating brass and copper gear rings. The rings separate and assemble into a circular mechanical portal. The camera travels through the centre into the valley. The cinematic SHALL be lit by warm light, SHALL NOT approach or loom toward the camera, and SHALL NOT use any sudden appearance, flash or sharp change of brightness.

**REQ-R13-08 Duration and skipping.** The cinematic SHALL last about 7 s. Any pointer press or key press, or a visible "Skip" button of at least 44×44 px, SHALL end it within one frame and show the valley, fully interactive, with at most a 0.2 s opacity fade. The child SHALL never be required to wait before interacting. The sequence SHALL start at the first rendered frame (no mandatory wait for "ready"). If its assets are not ready 2 s after the realm route mounts, the CSS version of REQ-R13-09 SHALL play instead. On every later entry the shorter 2.2 s CSS "Through the clockwork" transition SHALL play (a stored `entranceSeen` flag, REQ-R13-17).

**REQ-R13-09 Fallbacks.** The realm SHALL use the CSS "Through the clockwork" transition of design 5.3, and SHALL NOT create a WebGL context or download Three.js, when any of these is true: `prefers-reduced-motion: reduce` or Still scene is on; the detail level is `lite`; the device is low-powered or `saveData` is set; WebGL2 is unavailable, software-rendered, blocked or lost; the page is hidden at the start; or the entrance assets are not ready in time. A failure during playback SHALL switch to the valley without an error message, within one frame.

**REQ-R13-10 The watch.** The watch SHALL be an engraved antique golden watch (filigree on the case, engraved numerals, crown, bow, chain). Its face SHALL be mysterious and slightly eerie but kind: two small amber-lit sub-dials act as sleepy, half-lidded eyes, and a subtle engraved smile curves under the arbor. It SHALL NOT have skulls, teeth, slit pupils, red or glowing-red eyes, bleeding or horror imagery, or any frightening expression. Its eyes SHALL always sit in a warm light (REQ-R06-10). Light trails behind the hands SHALL be amber, never red.

**REQ-R13-11 World reveal.** As the camera emerges the realm SHALL reveal, over about 3 s and without blocking input, the Grand Clockhouse and mechanical valley with foreground, middle-ground and distant architecture; several small brass mechanical songbirds crossing once, in both directions at three depths, in the first-entry reveal only (REQ-R13-20); floating glowing numerals (decoration only, `aria-hidden`, never showing an answer); and the brass machinery, suspended bridges, clock towers, giant gears, steam pipes and mechanical waterfall of design 5.3. The approved restoration states (level 0 is still, birds perched after the reveal, and so on) SHALL be unchanged.

**REQ-R13-12 Asset and bundle budget.** The Crypt SHALL meet all of these, checked by `scripts/check-realm-budget.mjs`: decoded raster art at most 36 MB (inside the 40 MB scene limit); total art transfer at most 2.5 MB (inside Spec 03's 3.5 MB limit); art needed for the first interactive frame (SVG placeholders, L0, L1, L4) at most 450 kB transferred, with the remaining layers loading progressively without blocking input; the entrance chunk (Three.js plus entrance code) at most 180 kB gzip, in its own lazy chunk that no other bundle imports; the Atlas, Opening and Society bundles unchanged (REQ-R01-03). Raster files SHALL be WebP, each layer authored at 1.0 px per world unit (the Clockhouse at up to 1.5), with an SVG placeholder at the same box that shows until the raster decodes. Every figure in this requirement is a hard limit. If any asset, bundle, memory or performance figure would be exceeded, work SHALL stop and ask for your explicit approval (REQ-R13-24).

**REQ-R13-13 Three.js performance.** The entrance SHALL render at most 1,000,000 pixels (device-pixel ratio capped at 1.25), use at most 250,000 triangles, 100 draw calls, 4 lights and 48 MB of GPU texture memory, hold a median of at least 45 fps and a 5th percentile of at least 30 fps at 1366×768 on integrated graphics, and downscale then abort to the CSS version when frames run slow. It SHALL pause when the page is hidden and SHALL release the renderer, geometries, materials, textures and the WebGL context on end, skip or unmount. Only one WebGL context SHALL exist at any time (including the Atlas sea).

**REQ-R13-14 Accessibility of the entrance.** The canvas SHALL be `aria-hidden`. A polite live region SHALL describe the beats in one short line each ("A golden watch opens into the Clockwork Crypt."). The Skip button SHALL be reachable by keyboard and meet contrast and 44 px rules. Nothing SHALL depend on the entrance (no instruction or state appears only in it), and it SHALL have no audio of its own beyond the realm's normal music crossfade.

**REQ-R13-15 Safety limits.** During the entrance no region larger than 10% of the stage SHALL change brightness by more than 20% faster than 0.3 Hz, nothing SHALL flash, and the only full-frame brightness change SHALL be one slow monotonic ramp. Hands SHALL turn at most one revolution per second. No camera shake.

**REQ-R13-16 Gothic and decorative detail.** The environment SHALL add gothic detail (pointed windows, stained glass, buttresses, pinnacles, ornate ironwork, wine-red banners) while the Clockhouse remains the dominant focal point and the mechanical valley (gears, bridges, pipes, workshops) remains the main composition. Wine-red SHALL be used only for decoration (D26) and SHALL NOT carry meaning or text. No tomb, skeleton, burial, coffin or skull shape SHALL appear (REQ-R13-05).

**REQ-R13-17 Entrance flag.** A top-level progress property `entranceSeen` SHALL record whether a child has seen the cinematic, as specified in REQ-R13-21. `RealmProgress` and `RealmActivityProgress` SHALL NOT change.

**REQ-R13-18 Preserved items.** The approved Crypt environment composition, hotspot positions, Tick-Tock's design and reactions, the three activities and their requirements, the restoration states, the finale beats, the audio plan and every gameplay rule SHALL stay as approved. Where this amendment adds visual detail it SHALL NOT change a hotspot circle, a hit target, an activity board or an accessible name.

**REQ-R13-19 Three.js types and dependency record.** The types SHALL come from `@types/three` at the same exact version as `three` (0.187.0). Before installation, task 4.0 SHALL confirm that the resolved tree is exactly eight packages (`three`, `@types/three`, `@types/webxr`, `@types/stats.js`, `fflate`, `meshoptimizer`, `@tweenjs/tween.js`, `@dimforge/rapier3d-compat`), that none has an install script that runs on a registry install, and that `npm audit` and `npm audit --omit=dev` report no vulnerabilities. `DEPENDENCIES.md` SHALL list each package with its version, licence, role and the reason it is present, and SHALL state that every package except `three` is a dev dependency used for type declarations only. No code SHALL import `three/addons`, `three/examples`, `three/webgpu` or `three/tsl`, enforced by lint, so none of the five addon-only packages can enter a bundle, and a build check SHALL confirm that no bundle contains `rapier`, `fflate`, `meshopt` or `tween` strings.

**REQ-R13-20 Songbird crossing.** The birds' crossing in the world reveal SHALL happen once, only in the reveal that follows a first-entry cinematic or its skip (flag false at entry), SHALL NOT play under `prefers-reduced-motion` or Still scene (birds appear perched), SHALL NOT play on repeat entries, and SHALL NOT repeat as ambient motion. Its speed exception (crossings of 5 to 8 s) applies to this beat only and to the approved finale. After it the birds perch (REQ-R13-18 level-0 state). In `lite` three birds cross once.

**REQ-R13-21 Entrance flag behaviour and migration.** `entranceSeen: Record<RealmId, boolean>` SHALL be a top-level property of the persisted progress state with default false for all six realms, persisted with the existing store (same key, `version` unchanged). The action `markEntranceSeen(realmId)` SHALL be called only when the cinematic has played to its end or has been skipped after it started. It SHALL NOT be called when the CSS version plays for any reason of REQ-R13-09, or when the cinematic aborts before it is shown. `resetProgress` SHALL clear it. A pure `mergeProgress` step SHALL add the key with defaults when an older save lacks it, drop unknown realm ids, coerce non-boolean values to false, and never throw. Saves from Spec 01, 02, 03 and the first phases of this spec SHALL load with every older field intact. Tests SHALL cover: first entry plays the cinematic and then sets the flag; a skip sets it; a subsequent visit plays the 2.2 s CSS transition and never loads `three`; a fallback or abort leaves it false so the cinematic can still play later; a reload during the cinematic leaves it false; after `resetProgress` the cinematic plays again; the other five realms ignore it. The only way to see the cinematic again on request is the optional control of REQ-R13-25.

**REQ-R13-22 Generated art intake.** The painted layers SHALL be supplied by the owner as separate files, one per layer of design 5.3.2, not a single image of the world. Each delivered file SHALL be checked for: WebP format; the exact pixel size from the manifest; an alpha channel where the manifest requires one; the budget of REQ-R13-12; no baked text, letters, numerals or watermarks; no faces, figures or creatures other than the approved sprites (REQ-R06-10); no skull, tomb, burial, red or glowing-red eye, or horror imagery; a warm light source near every dark area; consistent light direction and palette with the other layers; the safe area and hotspot circles left clear. Files that fail SHALL be returned with the reason. Interactive machinery (hub gears, pendulum, platforms, bridge sections, planks), birds, numerals, lamps, Tick-Tock and the hotspots SHALL be drawn as separate SVG/CSS or sprite elements above the layers, never painted into them. The painted layers SHALL contain no object that the child can mistake for an activity target. **Transparency:** layers that sit over others (L1 to L5) SHALL have genuine alpha transparency wherever it is available. Where it is not, a soft CSS gradient mask (`mask-image`, no filter) MAY be used on that layer only where it suits the picture (for example a fog fade at a base). Each layer SHALL be inspected for halos (a light or dark fringe around cut-out shapes), rectangular edges and visible seams where layers meet. If a mask looks poor, the artwork SHALL be revised, not the mask tuned until it hides the problem.

**REQ-R13-23 Checkpoint 4a content.** Before any slot after Checkpoint 4a starts, the owner SHALL be shown, and SHALL approve, all of: stills of the closed and open pocket watch; the face design with its parameters; the open gear mechanism (rings separated); the assembled portal; and the environment artwork as a layered composite with the hotspot circles drawn on top, at 1366×768, 1920×1080 and a 568×320 crop (with the SVG placeholders shown for any layer not yet delivered, and that item left open). These are stills made by a script, not an interactive build. The layered composite SHALL be inspected at 100% and 200% for halos, rectangular edges and visible seams between layers, with each layer also shown alone on mid-grey and on a light background; any finding is listed against its layer.

**REQ-R13-24 Conditions on all Phase 4 work.** (a) The approved gameplay, activity requirements, restoration states, Tick-Tock, sound and hotspots SHALL be preserved. (b) Interaction SHALL stay DOM-based and keyboard accessible, and the Three.js canvas SHALL never receive focus or input. (c) The CSS fallback SHALL stay complete, be tested on its own and be what plays whenever REQ-R13-09 applies. (d) No asset, bundle, memory or performance budget SHALL be exceeded without the owner's explicit approval. (e) No other kingdom and no completed phase SHALL be modified, verified by the protected-files check.

**REQ-R13-25 Optional replay control.** The Crypt toolbar SHALL offer one small control, "Watch the entrance again", that replays the entrance only when the child or parent explicitly selects it. It SHALL be hidden until `entranceSeen` is true for the Crypt, hidden while an activity close-up or the finale is open, at least 44×44 px, reachable by keyboard with an accessible name, and SHALL keep the realm chrome within the 18% limit of REQ-R02-07 (a test measures it). It SHALL NOT play automatically, SHALL NOT change `entranceSeen`, SHALL NOT replay the songbird crossing (REQ-R13-20), and SHALL NOT change the world state. Under `prefers-reduced-motion` or Still scene it plays the 0.4 s cross-fade only, never the cinematic. When any condition of REQ-R13-09 applies (lite, `saveData`, no WebGL2, software renderer) it plays the 2.2 s CSS transition. It is skippable at once like the first entry. No other realm gets this control.

### REQ-R14 — The Thornveil Conservatory

**REQ-R14-01** The realm SHALL deliver the environment, the garden keeper (Madame Wisteria Thorne) and companion (Fennel), transition and finale in design section 5.4, and the three activities in sections 6.10 to 6.12.

**REQ-R14-02** Grow the Moonflower SHALL let the child give a seed what it needs (water, light, soil) and see each addition change the plant, including a gentle "try something else" reaction when an unsuitable item is offered, and explore the item's effect.

**REQ-R14-03** The Perfect Habitat SHALL let the child place animals into habitats that suit them, with the habitat responding, and SHALL accept every reasonable habitat for animals that live in more than one.

**REQ-R14-04** The Shadow Experiment SHALL let the child move objects relative to a light source and match shadow shapes, with shadow size and direction following the object's position through simple geometry.

**REQ-R14-05** Facts shown SHALL be true and simple, reviewed by an educator before release (REQ-R19-01).

### REQ-R15 — The Peculiar Atelier

**REQ-R15-01** The realm SHALL deliver the environment, the inventor (Barnaby Fizzwick) and companion (Whistle), transition and finale in design section 5.5, and the three activities in sections 6.13 to 6.15.

**REQ-R15-02** The Impossible Invention SHALL let the child combine components freely into an invention that animates in a 3D-style preview. Every valid combination SHALL be accepted. There SHALL be no "correct" invention.

**REQ-R15-03** Design a Peculiar Creature SHALL let the child choose body, eyes, ears, wings, tails, colour and decoration, then see the creature animate and react, and save it to a shelf of up to 12.

**REQ-R15-04** The Colour Alchemy SHALL let the child combine two colours, see the named result, and paint a machine or object with it, which then visibly changes.

**REQ-R15-05** Completion of the Atelier activities SHALL depend on taking part (for example finishing and activating one invention), never on matching a target design.

### REQ-R16 — The Hollow Hearth

**REQ-R16-01** The realm SHALL deliver the environment, villagers (Tobias, Mabel, Wren, Ferris and Dame Hester), transition and finale in design section 5.6, and the three activities in sections 6.16 to 6.18.

**REQ-R16-02** What Are They Feeling? SHALL show expression and body language and let the child choose a feeling from 3 to 4 plausible options (plus "I'm not sure"), and each plausible choice SHALL receive a different, kind explanation. No choice that the scene supports SHALL be called wrong.

**REQ-R16-03** Walk in Their Shoes SHALL let the child see a situation from one character's side, then switch to the other's, and explore possible kind responses, with completion based on exploring both perspectives.

**REQ-R16-04** The Kindness Choice SHALL offer 3 or 4 thoughtful responses to a small village problem. Each response SHALL lead to a different, positive-or-gentle outcome that the characters react to. No response SHALL be labelled good, bad, right or wrong, and none SHALL be cruel.

**REQ-R16-05** Situations SHALL be everyday and low-stakes (being left out, an accident, sharing, nerves about something new). They SHALL avoid fear, harm, bullying, family conflict, loss and anything a child could take as describing their own home life.

**REQ-R16-06** Villager portrayals SHALL avoid stereotypes of gender, age, family form and ability. Emotional situations SHALL be spread across the cast.

**REQ-R16-07** The word "haunting" in the brief SHALL be read as "hushed and moonlit". No ghosts, no supernatural threat and no fear imagery.

### REQ-R17 — Testing and verification

**REQ-R17-01** Each activity SHALL have tests for: its reducer or rules (all tiers), hint escalation reaching guided completion, completion calling `completeChallenge` once, keyboard-only completion, and the absence of forbidden words.

**REQ-R17-02** Each realm SHALL have tests for: route rendering, registered activities, restoration levels 0–3, finale trigger once, reduced-motion form, lite form, and its accessible name structure.

**REQ-R17-03** The shared foundation SHALL have tests for: the progress extension and its migration from a Spec 01–03 save, the realm loader and unknown-id redirect, the placement state machine, hint ladder, adaptive tier, feedback copy, detail level, hotspot layout (hit size, no overlap, inside the central column), and cleanup on unmount.

**REQ-R17-04** Tests SHALL mock Howler, `matchMedia`, `ResizeObserver`, `requestAnimationFrame` and pointer layout, and SHALL NOT make real network or audio calls.

**REQ-R17-05** Each phase SHALL end with `npm test`, `npm run lint`, `npx tsc -b` and `npm run build` passing (each run separately, exit codes checked), plus the protected-files check. `npm ci` and `npm audit --omit=dev` SHALL pass at the final phase.

**REQ-R17-06** Checks that need a person (art, sound, real devices, a screen reader, educator review) SHALL be marked **Requires your review** and not reported as passed by automation.

**REQ-R17-07** Tests SHALL also cover: the cross-realm lint zones (REQ-R10-03), palette scoping and contrast (REQ-R06-11), the adapter's exports (REQ-R10-09), `SpeechBubble` placement and dismissal (REQ-R03-11 to R03-14), absence of finale-threshold wording (REQ-R02-11), WAV-only and existing-file checks for every audio path (REQ-R07-09), and unchanged existing audio (REQ-R07-08).

### REQ-R18 — Safety and privacy

**REQ-R18-01** All content SHALL follow `child-safety.md`: no jump scares, gore, horror, scary characters, punishment mechanics, time pressure, leaderboards, ads, purchases, chat, AI chat, user-generated sharing or external links.

**REQ-R18-02** No personal data SHALL be collected, and no analytics, trackers or network requests SHALL be added.

**REQ-R18-03** Saved creations SHALL stay in `localStorage` and be private. No export, share or upload control SHALL exist.

**REQ-R18-04** The realm SHALL contain no text input, no search box and no free-text name entry.

**REQ-R18-05** Characters SHALL speak only authored lines. No generated or open-ended dialogue SHALL be used.

### REQ-R19 — Release conditions

**REQ-R19-01** Before any public release, an educator SHALL review: all word lists and illustrations (Letter Hunt, Words Come Alive), all stories (Broken Storybook), all mathematical content, all science statements (Conservatory), all colour-mixing results, and every emotional and social scenario, line and response (Hollow Hearth). This is a release blocker, not a development task.

**REQ-R19-02** No file, screen, comment or document SHALL state or imply that any content has been reviewed, approved or certified unless a named reviewer has actually done so and that is recorded by you. Until then, the as-built note SHALL list each content area as "not yet reviewed".

**REQ-R19-03** Content SHALL be held as data (`content.ts`, `content/`) so reviewers' corrections do not need logic changes.

**REQ-R19-04** There SHALL be no read-aloud, no speech synthesis and no online voice service in this spec.

**REQ-R19-05** There SHALL be no reset-progress control in the realm or anywhere new in this spec.

---

## 3. Acceptance summary

The spec is met when, for each of the six realms: it loads lazily and opens from the Atlas fade; its transition, character, 3 activities and finale work as designed; its progress persists and its restoration state is correct on re-entry; it passes the shared and per-realm tests; it meets the budgets in REQ-R09; it passes keyboard, reduced-motion and lite checks; and the checks marked **Requires your review** are signed off. The educator review of REQ-R19-01 is a separate release condition and is not satisfied by any test.

## 4. Questions

All earlier questions are resolved: Q1 (D8), Q2 (D2), Q3 (D7), Q4 (D10), Q5 (D13), Q6 (D11), Q7 (D12), Q8 (D17, rejected), Q9 (D15, conditional), Q10 (D21, deferred), Q11 (D20, approved). Nothing blocks the start of Phase 1 apart from your go-ahead.

Items to revisit later, not blockers: A3 (promote only the stage values the Wilds gate proves); the third ambience layers (decided by listening in tasks 2.10 and 5.10); the provisional character names (during visual character development); the educator review (a release condition, REQ-R19).
