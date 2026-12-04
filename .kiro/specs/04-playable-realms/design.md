# Spec 04 — The Six Playable Realms: Design

## Nevermore: The Curious Children's Society

**Version:** 0.6 (amendment A8 approved by the owner; only the pre-Checkpoint-4a work is authorised)
**Status:** Final decisions applied (v0.3), plus amendment A8 for the Clockwork Crypt (v0.4, section 5.3.1 onward). Implements `requirements.md` v0.4. A8 changes nothing in the other five realms. The v0.3 status text follows: Specification only: no gameplay, assets, steering changes or dependencies have been created or changed. Phase 1 starts only on your explicit go-ahead.

**Amendment T1 (Thornveil Conservatory, approved by the owner, 1 December 2026):** The Conservatory hub is an outdoor botanical garden around a grand Victorian glasshouse, and its entry is a first-entry gate cinematic that reveals the real hub. The three hotspots keep their positions and now sit on three named destinations. See 5.4.1. The superseded 5.4 paragraphs are kept and marked. Nothing in the other five realms changes.

**Amendment PA1 (Peculiar Atelier, entrance direction approved by the owner, 1 December 2026; the complete Atelier specification awaits approval, and nothing is authorised for implementation):** The Atelier's first entry plays "The Living Brushes", a CSS and SVG cinematic of about 6.5 s. Living paintbrushes scurry through a black void and paint a doorway that the camera passes through into the real workshop. The tone is 60% spooky mystery and 40% mischievous whimsy. Repeat entries keep the approved "The invention activates" transition. The palette, hub, activities, characters, finale and the two ambience beds of 5.5 are unchanged. See 5.5.1. Nothing in the other five realms changes.

**Revision 0.6 (A8 approved, final decisions):** Adds the optional "Watch the entrance again" control (5.3.10, D38), the alpha-first rule with halo, edge and seam checks (5.3.11, 5.3.12, D39) and records that the estimates are authoritative (D40) and that only the pre-gate work is authorised (D41). Nothing else changes.

**Revision 0.5 (A8 revised after your review; approved in 0.6):** Section 5.3.4 now records the inspection of `@types/three` and its six transitive packages and the audit result. New sections 5.3.10 (the top-level `entranceSeen` property, migration and replay behaviour) and 5.3.11 (Checkpoint 4a, the mandatory visual gate). Section 5.3.5 gains the generated-art intake rules for your ChatGPT work and states that the budgets are hard limits. The songbird crossing is now a one-time first-entry exception (5.3.2, 5.3.6). No code, asset, dependency, steering or `DEPENDENCIES.md` change has been made.

**Revision 0.4 (A8, awaiting approval; superseded by 0.5 where they differ):** Clockwork Crypt visual direction. New sections 5.3.1 to 5.3.9: the amendment table, layer-by-layer detail, the 7 s Three.js entrance (first entry only, skippable, with CSS fallback), the Three.js dependency plan and its six gates, the painted-layer asset budget, the world reveal, the Crypt performance plan, the one steering sentence (applied in task 4.12, not before) and the A8 risks. Section 2.1 option D is still rejected for scenes and now has one narrow exception. Section 9.4 and 9.5 carry A8 notes. Nothing else in the design changes.

**Revision 0.3:** A1–A7 decided (9.6): A1 approved narrowed, A2 rejected, A3 deferred, A4 rejected, A5 approved, A6 approved narrowed, A7 approved reduced. Q8 rejected: the shared-utility move is gone and the adapter is final (3.11). Third ambience layers are conditional (9.1). Per-channel volume and reset are deferred to a future settings spec. The route-test change is approved.

**Revision 0.2:** Removed the `SoundMixer`, the copied `detailLevel` and `seededRandom`, the 19 global tokens and the music dip in finales. Added: the adapter for shared utilities (3.11), the `SpeechBubble` design (3.12), realm-scoped palettes (3.13), the cross-realm import rule design (3.14), the corrected audio plan (9.1), the one-by-one review of amendments A1–A7 (9.6), and the character names as provisionally approved.

**Contents**

1. Overview and design principles
2. Rendering approach (2.5D)
3. Shared architecture
4. The stage and its depth layers
5. The six realms (environment, lighting, layers, restoration, transition, finale)
6. The 18 activities
7. Characters
8. Transitions, reveals and finales (shared mechanics)
9. Cross-cutting: audio, progression, accessibility, performance, palettes, steering amendment review, conflicts
10. Testing strategy
11. Risks

---

## 1. Overview and design principles

### 1.1 What the child experiences

1. On the Atlas the child taps a kingdom. The Atlas fades to deep night (600 ms) and opens `/realm/<id>`.
2. The realm opens from that dark. Its own transition (section 8) draws the place in. A character says one short line.
3. The child sees one large painted-in-layers place with a focal point, three glowing things that look like they can be touched, a few small curiosities, and a quiet row of three lanterns.
4. Touching a glowing thing moves the camera in to a close-up where the game happens, right inside the scene.
5. Each finished game changes the world around the child. Two finished games wake the whole kingdom.
6. A "Back to the Atlas" button is always there. Nothing is lost by leaving.

### 1.2 Principles

| #   | Principle                    | In practice                                                                                                     |
| --- | ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| P1  | The world is the interface   | Hotspots are objects in the scene. The HUD is small, themed and never a white card.                             |
| P2  | One mechanic per game        | 18 distinct interactions (requirements REQ-R03-07). Shared code supports them without making them alike.        |
| P3  | Warm inside the dark         | Every dark scene has at least one warm light source near its focal point. Nothing looms.                        |
| P4  | Never stuck, never punished  | Four-step hint ladder ending in guided completion. "Try a different one" is always free.                        |
| P5  | Sound is a bonus             | Every cue has a visual twin. All 18 games are fully playable muted.                                             |
| P6  | Restraint                    | At most 3 attention animations at once. Ambient motion is slow and stops under reduced motion or "Still scene". |
| P7  | Each realm is its own module | A realm can be built, tested and removed without touching another realm.                                        |
| P8  | Don't build an engine        | A small set of primitives (stage, hotspot, placement, hints, feedback). No generic game framework.              |

---

## 2. Rendering approach (2.5D)

### 2.1 Options considered

| Option                                                       | Look                                                           | Performance on integrated GPU                                          | Dependencies         | Accessibility        | Verdict                                                                |
| ------------------------------------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------- | -------------------- | ---------------------------------------------------------------------- |
| A. Flat layered SVG, no 3D                                   | Storybook, little depth                                        | Excellent                                                              | none                 | Easy                 | Too flat for the brief                                                 |
| **B. Layered SVG + CSS 3D transforms + code-drawn 3D props** | Convincing miniature-diorama depth, rotating objects, parallax | Good if layers and particles are capped                                | none                 | DOM stays semantic   | **Chosen (D1)**                                                        |
| C. Canvas 2D or hand-written WebGL                           | Free-form particles and lighting                               | Risky, extra context beside the Atlas rules, harder to make accessible | none                 | Poor (opaque canvas) | Rejected for scenes. Spec 03's single WebGL sea rule stays Atlas-only. |
| D. Three.js / React Three Fiber                              | True 3D                                                        | Heavy on laptops without a GPU, large bundle                           | **New dependencies** | Poor                 | Not proposed. Needs approval and a separate spec if ever wanted.       |

**(A8) Narrow exception to the verdict on option D.** Three.js is still not used for any scene, any gameplay or any realm. Only the Clockwork Crypt's first-entry cinematic (about 7 s) uses it, in one temporary canvas in its own lazy chunk, after gates that can reject it (5.3.4). The option B architecture below remains the architecture of all six realms, including the Crypt valley.

### 2.2 How option B works

- **Stage.** One `ParallaxStage` per realm: a 1600×900 artboard scaled with `object-fit: cover` semantics (as Specs 02 and 03), inside an element with `perspective: 1200px`. A `camera` wrapper holds translate and scale from CSS variables. Layers sit inside it in DOM order (back to front). No numeric `z-index` is used for scenery. The stage creates its own stacking context at `z-base`.
- **Layers.** Each environment layer is an SVG file shown through `<img>` (as the Atlas does with `ArtImage`), positioned at the same box, with `data-depth` from 0 to 1. Pointer parallax moves a layer by `depth × 24 px` (at 1600 px stage width). Perspective depth is faked with `translateZ(-n)` plus a compensating `scale` so size stays the same.
- **Props with volume.** Cuboids (alphabet blocks, crates, books, number cubes), extruded discs (gears, coins, clock faces), rings and cylinders are built in CSS 3D by `Cuboid` and `Extrusion` primitives: faces are `div`s with gradient fills in three tones (top, front, side) chosen from the realm's light direction. A gear is three or four copies of one SVG offset along Z, each slightly darker, plus a thin rim highlight.
- **Shading without filters.** Soft shadows and ambient occlusion are baked radial gradients under objects. Rim light is a thin lighter stroke on the lit edge. Metal is a conic-gradient. Glass is a low-alpha gradient with an edge highlight. Water reflections are a flipped copy of the scenery at low opacity under a fading gradient. No SVG `<filter>`, no `mix-blend-mode` and no `backdrop-filter` in art. (The single hovered or selected object may use `drop-shadow`, as the Atlas does.)
- **Light.** Each realm has a `LightingRig`: ambient wash, two or three soft beams (skewed gradient quads at 8–16% opacity breathing over 6 s), warm point glows at light sources, and a rim colour. Interactive objects get a warm glow ring so lighting itself tells the child what can be touched.
- **Characters.** Inline SVG React components built from parts (section 7), so eyes, tails, wings and heads can move.
- **Particles.** `AmbientParticles` renders N small elements from a seeded random generator, each running one CSS keyframe (transform and opacity only). Counts are capped by detail level.

### 2.3 Detail levels

| Feature                              | `full`                     | `lite`                                | `still` (reduced motion, or "Still scene")   |
| ------------------------------------ | -------------------------- | ------------------------------------- | -------------------------------------------- |
| `preserve-3d` props                  | yes                        | no (flat gradient faces, no rotation) | no rotation; props drawn at their best angle |
| Pointer parallax and tilt            | yes                        | no                                    | no                                           |
| Ambient loops (sway, flicker, drift) | yes                        | only the 2 most important             | none; elements sit at their rest pose        |
| Particles                            | up to 24 hub + 12 activity | up to 8                               | none (a few static glints stay as shapes)    |
| Camera settle and focus              | eased (1.6 s, 0.7 s)       | eased                                 | opacity cross-fade                           |
| One-off beats (reveals, finale)      | full                       | shorter                               | short opacity changes plus a caption         |

`lite` is chosen once per page session (the Atlas's existing `detailLevel` module and one-way frame monitor, reused through one adapter, section 3.11). `still` is a user or system choice and is orthogonal to lite. Both may apply.

**Still scene toggle (approved, A5).** User-controlled, session-scoped, and on by default when `prefers-reduced-motion: reduce` is set. When on it stops or strongly reduces non-essential continuous animation: ambient loops, drifting particles, pointer parallax and camera drift. It never disables interaction. Visual feedback that carries meaning (feedback glyphs, captions, round dots, state changes) stays and appears as short opacity changes. The Opening and the Atlas are not changed.

### 2.4 Motion comfort rules

- No ambient layer moves faster than 24 px per second. No camera shake, spin or rotation beyond 1.2°.
- Arrival settle: zoom 1.06 → 1.0 over 1.6 s ease-out. Activity focus: at most zoom 1.35 over 0.7 s. Both written to CSS variables by Framer Motion's `animate()` (the Spec 03 approved pattern).
- Looping rotation (gears, wheels, propellers, clock hands) is slow in the hub (one turn per 60–90 s, the Spec 03 slow-gear exception) and at most one turn per 8 s when a machine is "running" after being repaired. Constant-rate mechanical rotation uses `linear` timing under the approved, narrowed amendment A1 (section 9.6). `linear` is not used for anything else.
- Nothing flashes. Candle flicker stays at 3 s per loop, glow pulse at 4 s.

### 2.5 Art production plan (placeholders now, final art later)

- **Static layers:** hand-written SVG files, `src/assets/scenes/realms/<realm-id>/<layer>.svg`, kebab-case, no filters, gradients only, 1600×900 viewBox, with the safe-area rule (central column x 592–1008 for hotspots and character).
- **Sprites and props:** `src/assets/scenes/realms/<realm-id>/sprites/<name>.svg`, small boxes, tinted by CSS variables where useful.
- **Characters and activity pieces:** inline React SVG components (animated), in the realm's `characters/` and `challenges/`.
- **Activity close-up boards:** lazy chunk per activity, each with its own few SVG files under `…/<realm-id>/activities/<activity-id>/`.
- **Final art:** replaces files at the same path, box and viewBox. Characters keep the same part ids.

---

## 3. Shared architecture

### 3.1 Folders

```
src/core/realm/                    shared logic, no JSX
  types.ts                         ActivityDefinition, RealmSceneSpec, props contracts
  activityMachine.ts               reducer: intro | playing | feedback | roundComplete | complete
  hintLadder.ts                    hint step from tries, guided finish rule
  adaptiveTier.ts                  tier progression (pure)
  contentPicker.ts                 seeded picking from content pools without repeats
  placement.ts                     select-and-place / drag state machine (pure)
  restoration.ts                   level from completed ids, finale trigger rule
  feedbackCopy.ts                  the single reviewed list of child-facing feedback lines
  performance.ts                   one adapter over the existing detail level, frame monitor and seeded random (3.11)
  palette.ts                       the five art colours shared by two or more realms (3.13)
  soundscape.ts                    builds a Soundscape from RealmConfig.audio plus the optional restored layer
  hooks/                           useRealmProgress, useActivityRun, useRealmMotion, usePageVisible,
                                   useStageParallax, useLookAt, useRealmAudio
  index.ts
src/core/routing/
  realmLoaders.ts                  six dynamic imports, one per realm 'scene' entry
  RealmRoute.tsx                   param guard, Suspense, loading and error views
  RealmLoading.tsx, RealmError.tsx
src/ui/                            shared presentation, each in its own PascalCase folder with index.ts
  RealmShell/    ParallaxStage/   StageLayer/    AmbientParticles/   LightingRig/
  Hotspot/       ActivityFrame/   ActivityTray/  SpeechBubble/       FeedbackBurst/
  ProgressLanterns/  RealmToolbar/  PlacementBoard/ (DragPiece, DropSlot, useDragPiece)
  Cuboid/  Extrusion/  LiveAnnouncer/  FinaleLayer/  RealmTransitionShell/
src/realms/<Realm>/                one folder per realm (existing)
  realm.config.ts                  existing; only the audio path strings change, to real WAV paths (9.1)
  index.ts                         existing; exports config only
  scene.tsx                        default export: <RealmShell spec={…}/>; the lazy entry
  <realm>.spec.ts                  RealmSceneSpec: config, definitions, hotspots, light rig
  components/                      Environment, layers, props, transition, finale
  characters/                      the realm's characters
  challenges/                      one folder per activity: Activity.tsx, rules.ts, content.ts, tests
  content/                         authored data: lines, names, copy, and palette.ts (realm-scoped art colours)
src/assets/scenes/realms/<realm-id>/   SVG layers and sprites
public/audio/music/<realm-id>.wav and public/audio/ambience/<realm-id>/<layer>.wav
public/audio/sfx/realm/…           new shared SFX
```

`scene.tsx` is the one place a realm folder has a default export, for `React.lazy`. The loader imports it directly (`@realms/WhisperingWilds/scene`), not through the barrel, so the lazy boundary holds (documented exception to "import from the barrel").

### 3.2 Contracts

```ts
// src/core/realm/types.ts (shape, not final code)
export type ActivityPhase =
  | "intro"
  | "playing"
  | "feedback"
  | "roundComplete"
  | "complete";
export type Tier = 1 | 2 | 3;

export interface ActivityDefinition {
  id: string; // kebab-case, unique within the realm (section 3.5)
  realmId: RealmId;
  title: string; // child-facing, 4 words or fewer
  hook: string; // child-facing, 12 words or fewer
  requiredRounds: 4 | 5;
  hotspot: { x: number; y: number; label: string }; // world units on 1600×900
  focus: { x: number; y: number; zoom: number }; // camera target for the close-up
  revealId: string; // which environment reveal this activity triggers
}

export interface RoundResult {
  tries: number;
  guided: boolean;
}

export interface ActivityRun {
  // supplied by useActivityRun to each activity view
  phase: ActivityPhase;
  round: number; // 0-based
  totalRounds: number;
  tier: Tier;
  hintStep: 0 | 1 | 2 | 3 | 4; // what the activity should currently be showing
  seed: number; // stable per round, for contentPicker
  fit(): void; // the child's attempt fitted: ends the round
  notYet(): void; // an attempt that did not fit: raises the hint step
  skipRound(): void; // "Try a different one": new seed, same tier, no cost
  finishTogether(): void; // hint step 4: round completes with guided = true
}

export interface ActivityViewProps {
  definition: ActivityDefinition;
  run: ActivityRun;
  character: CharacterApi; // say(line), react(pose, target?), look(target)
  announce(text: string): void; // polite live region
}

export interface RealmSceneSpec {
  config: RealmConfig;
  activities: readonly ActivityDefinition[];
  Environment: ComponentType<EnvironmentProps>; // { completed, level, focus, revealing, detail, still, paused }
  Character: ComponentType<CharacterProps>;
  Transition: ComponentType<RealmTransitionProps>;
  Finale: ComponentType<FinaleProps>;
  views: Record<string, LazyExoticComponent<ComponentType<ActivityViewProps>>>;
  lighting: LightingRigConfig;
  palette: RealmPalette; // realm-scoped art colours (section 3.13)
  restoredAmbience?: string; // optional third ambience layer (a WAV path), used from level 2 (9.1)
  discoverables: readonly Discoverable[]; // the small, optional curiosities
}
```

Activities do not write progress. The shell owns that: it calls `recordRound`, `completeChallenge`, `markFinaleSeen`. An activity only reports `fit`, `notYet`, `skipRound` or `finishTogether`.

### 3.3 Progress store extension (no second store)

Only additive top-level fields. `RealmProgress`, `completeChallenge`, `markVisited` and the Atlas contract are unchanged.

```ts
// new, in src/core/types/progress.ts
export interface RealmActivityProgress {
  discovered: string[]               // activity ids the child has opened at least once
  rounds: Record<string, number>     // activity id -> rounds completed in the current attempt (0..required)
  finaleSeen: boolean
}
export interface SavedCreature { id: string; body: string; eyes: string; ears: string; wings: string; tail: string; colour: string; decoration: string; name: string }
export interface SavedInvention { id: string; base: string; parts: string[]; name: string }
export type Creation = ({ kind: 'creature' } & SavedCreature) | ({ kind: 'invention' } & SavedInvention)

// added to ProgressState
activity: Record<RealmId, RealmActivityProgress>
creations: Creation[]                // at most 12 creatures and 12 inventions
markActivityDiscovered(realmId, activityId): void
recordRound(realmId, activityId): number         // returns the new count, resets to 0 after completion
markFinaleSeen(realmId): void
saveCreation(creation): void                     // replaces by id; caps at 12 per kind
deleteCreation(id): void
```

Why top-level and not inside `realms[id]`: the persisted `realms` object is replaced wholesale by the shallow merge, so old saves would arrive without the new keys. A missing top-level key simply falls back to its default. A custom `merge` function (pure, tested) also sanitises `creations` (unknown ids, wrong types, overlong arrays are dropped) so a corrupted save cannot crash a realm. `resetProgress` also resets `activity` and `creations`. The persisted `version` stays 0, which keeps `progressStore.test.ts` valid, including its "loads a Spec 01 save" test.

**(A8) One more top-level property:** `entranceSeen: Record<RealmId, boolean>` with `markEntranceSeen(realmId)`, used only by the Clockwork Crypt's first-entry cinematic (5.3.10). It follows the same rules as `activity`. Storage cost: a creature recipe is about 150 bytes. Twelve plus twelve inventions is under 6 kB.

### 3.4 Routing and lazy loading

- `routes.tsx`: the `/realm/:realmId` element becomes `<RealmRoute />` with an `errorElement`. The `*` route is unchanged.
- `RealmRoute` reads `realmId`, checks it with `isRealmId` (new helper in `@core/types/realm`, built on `REALM_IDS`), redirects to `/atlas` when unknown, and renders `<Suspense fallback={<RealmLoading realmId/>}><Scene/></Suspense>`. The six `lazy()` components are created once at module level from `realmLoaders`.
- A direct page load (not from the Atlas) calls `markVisited` once, in an effect that checks `visited`. From the Atlas it is already true, so the effect does nothing.
- `RealmError` shows a friendly "This kingdom is sleeping. Let's go back to the map." with a Back to the Atlas button. This also covers a chunk that fails to load offline. (No class error boundary: coding standards forbid class components, and the router's `errorElement` does the job.)
- `RouteStubs.tsx`: `RealmStub` stays exported with a "legacy, test-only" comment, like `AtlasStub`.
- The Atlas arrives at `night-deep`. `RealmLoading` and every realm transition begin on `night-deep`, so the cut is invisible.

### 3.5 Activity ids (also the `challengesCompleted` entries)

| Realm                  | Activity ids                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| whispering-wilds       | `lost-forest-paths`, `firefly-sequence`, `ancient-tree-riddles`   |
| midnight-athenaeum     | `letter-hunt`, `words-come-alive`, `broken-storybook`             |
| clockwork-crypt        | `repair-the-gears`, `number-bridge`, `balancing-machine`          |
| thornveil-conservatory | `grow-the-moonflower`, `perfect-habitat`, `shadow-experiment`     |
| peculiar-atelier       | `impossible-invention`, `peculiar-creature`, `colour-alchemy`     |
| hollow-hearth          | `what-are-they-feeling`, `walk-in-their-shoes`, `kindness-choice` |

### 3.6 The shell (`RealmShell`)

`RealmShell` composes everything common and nothing visual that is realm-specific:

1. Claims the soundscape (`useSoundscape`) from `soundscapeFor(config.audio, level, spec.restoredAmbience)`. The memoised soundscape object only changes when the restoration level crosses 2 and only if the realm has a restored layer, so the music is never restarted.
2. Renders `<ParallaxStage>` containing `spec.Environment`, the hotspots, `spec.Character`, particles and the `LightingRig`.
3. Renders the toolbar (Back to the Atlas, Still scene), `ActivityTray`, `ProgressLanterns`, the polite live region and the `h1`. It adds no sound controls: the global `AudioControls` stays the only one.
4. Runs the entry transition (`spec.Transition`), then the greeting.
5. When a hotspot or tray button is chosen: marks it discovered, moves the camera (`focus`), lazy-loads the activity view, mounts `ActivityFrame` and `useActivityRun`.
6. On `fit` of the final round: calls `completeChallenge`, plays the reveal (`Environment` gets `revealing`), updates the lanterns, then runs the finale if `shouldPlayFinale`.
7. On unmount: stops frame callbacks, timers, parallax listeners and animation controls.

Size target: `RealmShell` stays near 150 lines by pushing logic into hooks (`useRealmProgress`, `useActivityRun`, `useRealmMotion`).

### 3.7 Shared hooks (core)

| Hook or module                      | Job                                                                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useRealmProgress(realmId)`         | Selectors: `completed` (set), `level` 0–3, `discovered`, `finaleSeen`, `rounds(activityId)`; actions wrapped. Individual Zustand selectors only.                                                       |
| `useActivityRun(definition, hooks)` | Wraps `activityMachine`, `hintLadder`, `adaptiveTier`, `contentPicker` seed, announces phase changes, calls `recordRound` at round end.                                                                |
| `useRealmMotion()`                  | Returns `{ still, lite, paused }` from `useReducedMotion`, the Still-scene toggle (session state), `detailLevel`, `usePageVisible`. Sets `data-still`, `data-detail`, `data-paused` on the stage root. |
| `useStageParallax(ref)`             | One `pointermove` listener on the stage, `requestAnimationFrame`-throttled, writes `--px`, `--py` CSS variables. No state, no re-render. Off when `still` or `lite`.                                   |
| `useLookAt(ref)`                    | Same technique for character eyes: writes `--look-x`, `--look-y` toward a target element.                                                                                                              |
| `useRealmAudio()`                   | Thin wrapper over `useAudio().playSfx` that skips sounds while an activity is hidden.                                                                                                                  |
| `restoration.ts`                    | `level = min(3, completed.size)`; `shouldPlayFinale(before, after, finaleSeen)` is true only when `before.size < 2 && after.size >= 2 && !finaleSeen`.                                                 |

### 3.8 Interaction primitives

| Primitive                                        | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Hotspot`                                        | A `<button>`. Min hit diameter 124 world units. States: rest (soft warm glow if it is an activity, none if a curiosity), hover and focus (lift 6 px, golden or realm-accent outline via `drop-shadow` on that one element, 120 ms), selected, done (small flame glyph). `aria-label` includes its state ("Lost Forest Paths, finished").                                                                                                                                                                                                                                          |
| `PlacementBoard` with `DragPiece` and `DropSlot` | Built on `placement.ts`. Pick up a piece by pointer through a small `useDragPiece` hook (one pointer, `transform` set from `requestAnimationFrame`, no Framer Motion `drag`), or press Enter on it; the piece is "held" (raised, thicker outline, a small hand-shaped tag). Keyboard and touch tap: Enter on a slot while holding places it; Arrow keys move between slots; Escape puts the piece down. A drop outside a slot returns the piece with a 250 ms glide (Framer `animate()`, an approved one-off move). Live region announces "Holding the round stone. Slot 2 of 4." |
| `FeedbackBurst`                                  | Success: a lit glyph (flame, star or leaf, per realm), a ring of motes, a caption. Not-yet: a soft ripple of the realm accent plus a caption and a small glyph (a "thinking" swirl). Both always come with text.                                                                                                                                                                                                                                                                                                                                                                  |
| `SpeechBubble`                                   | Dedicated realm-character bubble, specified in 3.12. Never a parchment-pale card and never `DialogBox`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `ActivityFrame`                                  | The close-up HUD: top bar (activity title, round dots), instruction line, "Show me how" (replays the wordless demo), "Try a different one" (after the first try), "Exit". All at least 44 px. It sits at `z-overlay`.                                                                                                                                                                                                                                                                                                                                                             |
| `ProgressLanterns`                               | Three lanterns, state dim, outlined or lit. Text equivalent for assistive tech.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `Cuboid`, `Extrusion`                            | CSS 3D props (section 2.2). Hidden from assistive tech unless wrapped in a labelled control.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `LiveAnnouncer`                                  | One `role="status"` polite region per realm.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

### 3.9 The hint ladder and tiers (the shared difficulty model)

Per round, `tries` counts attempts that did not fit.

| tries | `hintStep` | What the child sees                                                                                                                                                      |
| ----- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0     | 0          | Nothing extra.                                                                                                                                                           |
| 1     | 1          | A warm line ("Nice looking! Let's look again.") and the character glances at the board. "Try a different one" appears.                                                   |
| 2     | 2          | A soft glow moves over the part of the board that matters.                                                                                                               |
| 3     | 3          | The character points. One distractor drifts out of the board (never the answer).                                                                                         |
| 4+    | 4          | The character offers "Let's do this one together." A single tap lets the character place the last piece. `run.finishTogether()` completes the round with `guided: true`. |

Tiers are 1, 2 and 3 (about ages 5, 6–7 and 8). A run starts at tier 1 (tier 2 if the activity was completed before). The tier rises after two completed rounds at the current tier, or after three if either of those two needed `hintStep >= 3` or was guided. It never goes down and never says anything about level. A run always ends after its fixed round count, wherever the tier reached. Round count: 4 or 5 per `ActivityDefinition`.

Content pools: each activity has a pure `content.ts` with at least 6 items per tier. `contentPicker(pool, tier, seed, seen)` returns a new item not in `seen` for this run. The seed comes from `hash(realmId + activityId + rounds + skips)`, so tests are deterministic.

### 3.10 Language rules

- Instruction lines: 12 words or fewer, verbs first ("Tap the glowing fireflies in order.").
- `feedbackCopy.ts` holds: celebrate lines (for example "You found it!", "Look at that glow!"), gentle lines ("Almost! Let's look again.", "Good looking. Try another way."), together lines ("Let's do this one together."), and per-realm flavour lines. Every line is tested against the forbidden-word list (REQ-R04-06).
- Character lines come from authored data (`content/lines.ts`), tested for length and forbidden words.

### 3.11 Shared utilities: detail level, frame monitor, seeded random

What exists, verified in the code:

- `seededRandom` (10 lines, `src/scenes/Opening/seededRandom.ts`) is already imported by `SocietyIntro` through `@/scenes/Opening/seededRandom`.
- `detailLevel.ts` (`src/scenes/Atlas`) holds session state: decided once, one-way downgrade to lite, a `?atlasDetail=` QA override and a subscription. `useFrameMonitor` and `frameSampler` (`src/scenes/Atlas/hooks`) call it. Nothing in them is Atlas-specific apart from the names and that query key. The Atlas barrel exports the whole scene, so a realm must not import it.

| Option                               | What it means                                                                                                                                                                                                 | Verdict                                                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| A. Copy into `core`                  | Two copies of the same logic and two separate lite states                                                                                                                                                     | Rejected. A downgrade on the Atlas would not carry into a realm, and fixes would need doing twice.                                               |
| **B. Adapter**                       | One file, `src/core/realm/performance.ts`, re-exports `getDetailLevel`, `downgradeToLite`, `subscribeDetail`, `useFrameMonitor` and `seededRandom` from where they are today. Realms import only the adapter. | **Chosen, and final for Spec 04.** Atlas and Opening are not touched. Lite state is shared for the page session, which is the behaviour we want. |
| C. Move into `src/core/performance/` | The three modules live in `core`, with one-line re-exports left at the old paths.                                                                                                                             | **Rejected (Q8).** No move, no copy and no refactor of Atlas or Opening files in Spec 04.                                                        |

Consequences of B: `core` imports `scenes` in exactly one file (a layering smell, contained and recorded); the adapter uses deep paths, which is a documented exception to the barrel rule because the Atlas barrel would pull in the whole scene; the realm chunk gains about 150 lines of existing code, not the Atlas scene; the QA override `?atlasDetail=lite` also forces realms to lite; tests reset state through `resetDetailForTests`, re-exported by the adapter.

The adapter is the final approach. A later move into `core` would need its own demonstrated need and its own approval.

### 3.12 SpeechBubble

A dedicated component for realm characters (approved, D19). It replaces `DialogBox` in realms, because `DialogBox` is a pale card with a 36 px close button.

| Aspect               | Design                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Look                 | Solid `night-surface` fill, a 2 px border in the realm accent, rounded corners, one small pointed tail toward the speaker, at most one static corner flourish (an `aria-hidden` SVG). No glow, no animated decoration. A plain soft drop shadow so it separates from the scene.                                                                                                                                                                                                                                   |
| Text                 | `parchment-light` on `night-surface` (13.5:1), `font-body`, 16 px or larger, line height 1.5, at most 12 words, one line at a time. The speaker's name is small `ui` text in `lantern-amber-light` (10.9:1), at least 14 px.                                                                                                                                                                                                                                                                                      |
| Size                 | 220 to 320 px wide. At most 40% of the viewport width on small screens.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Placement            | A pure function `placeBubble(anchorRect, bubbleSize, avoidRects, viewport)` tries above, right, left, then below the speaker with a 12 px margin and takes the first that stays inside the viewport and overlaps nothing in `avoidRects`. The avoid list always has: the activity board, every activity hotspot circle, the toolbar, the tray, the activity frame, and the reserved 68×68 px bottom-right corner used by `AudioControls`. If no candidate is free, the bubble docks under the activity title bar. |
| Layer                | `z-overlay`, the same as the activity frame. It never covers the frame's own controls (they are in `avoidRects`).                                                                                                                                                                                                                                                                                                                                                                                                 |
| Dismissal            | A line stays until replaced or dismissed, with no timer. A 44×44 px "Hide message" button, a tap on the bubble, or Escape dismisses it. Pressing the speaking character repeats the last line (the character is a normal focusable `Hotspot` named "Hear it again").                                                                                                                                                                                                                                              |
| Keyboard and touch   | Appearing never moves focus. All controls are real buttons with visible focus. Touch targets are 44×44 px or more.                                                                                                                                                                                                                                                                                                                                                                                                |
| Assistive technology | The bubble's text element is `aria-hidden`, and the same text goes once to the realm's single polite live region. The dismiss button sits outside the hidden element.                                                                                                                                                                                                                                                                                                                                             |
| Motion               | A 150 ms opacity fade. Under reduced motion or Still scene it is the same fade and nothing else.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Tests                | Placement against fixture rectangles (all four sides, the corner, docking), dismissal by each method, no focus change on appearance, text length limit, contrast of its colour pairs.                                                                                                                                                                                                                                                                                                                             |

### 3.13 Realm-scoped palettes

No new global tokens are added. Art colours live next to their art.

- **Realm-scoped:** `src/realms/<Name>/content/palette.ts` exports a typed constant for colours used only by that realm.
- **Shared:** `src/core/realm/palette.ts` holds the five colours used by two or more realms.
- **Use:** `ParallaxStage` receives the merged palette and sets each entry as a CSS custom property (`--art-forest-deep`) on the stage root. Realm TypeScript and CSS use those properties or the typed constants. SVG art files carry their own literal colours, as the Atlas art does.
- **Tests:** every hex literal in a realm's `.ts`, `.tsx` and CSS must be a global token, a shared palette entry or an entry of that realm's palette (strict). Hex values in the realm's SVG files are checked the same way and reported as advisory, because gradients need shades. Text, focus indicators and interactive outlines may only use global tokens or the realm accent, each checked against its background (section 9.3); a realm primary that fails the ratio is never used for an outline.
- **Decorative colours** (everything in the palettes) need no text contrast. They carry no text and are never the only boundary of a control.

Palette entries are in section 9.5.

### 3.14 Cross-realm import rule

Today's rule only catches `../*/realm.config`. Design for the replacement (built in task 1.11, `eslint.config.js` untouched until then):

- **Mechanism:** `import/no-restricted-paths`, from `eslint-plugin-import` 2.31.0, which is already installed and already configured with the TypeScript resolver. It judges the resolved file, so `@realms/B/…`, `@/realms/B/…` and relative paths are all caught. No dependency is added.
- **Zones** (kept in one small module, `eslint.realmZones.js`, imported by `eslint.config.js` and by the rule test, so there is one definition):
  1. For each realm A, `target: src/realms/A`, `from: ` the other five realm folders. Message: "Realms are independent modules. Shared logic goes in src/core, shared UI in src/ui."
  2. `target: src/core, src/ui, src/hooks, src/scenes`, `from: src/realms`, `except` each realm's `realm.config.ts` and `scene.tsx`. Only the registry and the loader map reach into realms, and only through those two files.
  3. `target: src/realms`, `from: src/scenes`. Realms use the adapter (3.11), never scene internals.
- **Kept allowed:** a realm's own folder, `@core`, `@ui`, `@/hooks`, `@assets`, and the registry.
- **Existing rule:** the current `no-restricted-imports` block stays. The new rule adds to it.
- **Verification:** a test builds a minimal ESLint configuration from the same zones module (type-aware linting rejects virtual files) and lints code strings with real `filePath`s. Cases that must fail: `@realms/PeculiarAtelier/…` from the Wilds, `@/realms/…`, a relative `../../ClockworkCrypt/…`, a dynamic `import()`, `src/core` importing `@realms/X/components/…`, and a realm importing `@/scenes/Atlas/…`. Cases that must pass: own-realm imports, `@core`, `@ui`, `realmRegistry`, `realm.config.ts` and `scene.tsx` from `src/core`.
- **First run:** `npm run lint` on the current tree must stay at 0 errors and 0 warnings before the rule is enabled as an error. If the plugin does not resolve dynamic imports, the fallback is a `no-restricted-imports` pattern for that case, and the test records which cases each mechanism covers.

---

## 4. The stage and its depth layers

### 4.1 Common layer plan

Every realm uses 6 to 9 layers drawn from this scale. `depth` drives parallax (`depth × 24 px`).

| Layer                  | depth | Role                                                                              |
| ---------------------- | ----- | --------------------------------------------------------------------------------- |
| L0 sky or far backdrop | 0.02  | Colour wash, moon, far shapes                                                     |
| L1 far scenery         | 0.06  | Giant landmark silhouettes in haze                                                |
| L2 mid-far scenery     | 0.12  | Architecture or tree line with lit windows                                        |
| L3 mid scenery         | 0.20  | Props, water, houses, shelves                                                     |
| L4 play plane          | 0.30  | Hotspots, character, activity reveals. Camera focus anchors here                  |
| L5 near scenery        | 0.50  | Big trunks, columns, machine parts framing the sides                              |
| L6 foreground          | 0.80  | Roots, ferns, rails, edges. Slightly out of the safe area, never covers a hotspot |
| L7 vignette and light  | 0     | Edge darkening and light beams. Fixed (no parallax)                               |

Between layers sit particle sheets and fog bands (CSS drift 35–70 s, the existing Spec 02 exception).

### 4.2 Safe areas

- Activity hotspots and the realm character sit in the central column x 592–1008 (visible in portrait crops). Their circles stay inside x 654–946, y 312–698.
- Curiosities (discoverables) may sit anywhere in x 300–1300, y 150–780. On narrow screens some may be cropped off; none is ever required.
- The L6 foreground never covers any hotspot circle.
- The bottom-right 68×68 px corner is reserved for the global `AudioControls`.

### 4.3 Activity close-ups

Opening an activity moves the camera so `definition.focus` is centred, at zoom up to 1.35, and fades up a DOM board (`PlacementBoard` or an activity-specific board) over the play plane with the surrounding scene at 55% brightness (a flat dark gradient overlay, not a filter). Boards are responsive CSS grids sized for the three test stages (1366×768, 568×320, 390×844), not artboard coordinates, so they stay readable and touchable on any screen.

### 4.4 The hub, level by level

| Level      | Meaning                           | What the child sees                                         |
| ---------- | --------------------------------- | ----------------------------------------------------------- |
| 0 dormant  | Nothing finished                  | Muted palette, dimmed lights, objects asleep                |
| 1 stirring | One finished                      | The finished activity's reveal is visible                   |
| 2 awake    | Two finished (finale played once) | Full finale state: lights up, character in celebratory idle |
| 3 radiant  | Three finished                    | Extra flourish: one more reveal and a richer particle set   |

The exact reveal per activity is in section 5 (restoration table) and section 6 (each activity's "environment responds").

---

## 5. The six realms

Each realm section gives: concept and composition, palette and lighting, depth layers, 3D elements, curiosities, ambient animation and particles, restoration states, hotspot positions, transition, finale and audio. Colours name existing global tokens, or entries of the realm-scoped palettes of sections 3.13 and 9.5 (marked ᴾ). Realm accents never carry text (design-system rule).

Counts below respect the budgets: animated elements at most 60 in full and 20 in lite; DOM particles at most 24 in the hub.

### 5.1 The Whispering Wilds (logic, patterns, reasoning)

**Concept and composition.** A low camera at the foot of a winding stone path that climbs into a moonlit forest. Giant trunks frame the left and right. The Whispering Tree is a vast silhouette at the vanishing point, half in mist, its lowest roots forming an arch. The silhouette language is **tall verticals and curving roots**. Dominant material: moss, bark, wet stone.

**Palette and lighting.** `forest-deep`ᴾ, `night-deep`, `teal-muted`ᴾ, `moss-green`, with warm `lantern-amber-light` points and `moon-purple` runes. Key light: cool moon from upper left through a canopy gap (a soft beam). Warm fill from hanging lanterns and windows. Rim light: pale `silver-moon`ᴾ on trunk edges.

| Layer | depth | Content                                                                                                     |
| ----- | ----- | ----------------------------------------------------------------------------------------------------------- |
| L0    | 0.02  | Midnight sky, moon, a few stars                                                                             |
| L1    | 0.06  | The Whispering Tree silhouette (trunk, three separate branch parts), haze band                              |
| L2    | 0.12  | Far tree line, three woodland houses with amber windows, a bridge in the distance                           |
| L3    | 0.20  | Moonlit pond (flipped reflection), mushroom clusters, moss-covered ruins, root arches, carved trunk symbols |
| L4    | 0.30  | The stone path, stepping stones, Salem, the three hotspots, floating runes                                  |
| L5    | 0.50  | Two giant trunks with raised roots crossing the path, hanging lanterns                                      |
| L6    | 0.80  | Foreground ferns, a small wooden bridge reaching toward the viewer (bottom left), leaf edges                |
| L7    | 0     | Vignette and moon beam                                                                                      |

**3D elements.** Trunks and roots as parallax layers with visible depth separation. Mushroom clusters as stacked `Extrusion` discs (6 clusters, static, glow-pulse 4 s on 3). Stone puzzle pieces as `Cuboid`s that turn slowly (8 s per turn) only while selected or hinted. Three floating rune rings (CSS 3D rings) bobbing 4 s. Three Whispering Tree branch parts swaying ±1.5° over 6 s. A wooden bridge in the foreground drawn with exaggerated perspective.

**Curiosities (at least four, all optional).**

| Object                 | Position    | Reaction                                            |
| ---------------------- | ----------- | --------------------------------------------------- |
| Mushroom ring          | (420, 720)  | Mushrooms light in a ripple, one soft chime         |
| Sleepy owl on a branch | (1180, 250) | Blinks, turns its head toward the child, ruffles    |
| Pond                   | (330, 610)  | Ripples spread, a pale water lily opens             |
| Hanging lantern        | (1130, 430) | Swings once and glows brighter for 3 s              |
| Woodland house door    | (1240, 560) | Door opens a crack, a tiny mouse waves, then closes |

**Ambient animation and particles (full).** 14 fireflies (existing `firefly-drift-a/b/c` 12 s plus pulse), 6 drifting leaves (8 s, travel at most 120 px), pond ripple (5 s, scale and opacity), lantern sway (7 s), fog bands drifting (45 s, the Spec 02 exception), mushroom glow-pulse on 3 clusters. About 38 animated elements. Lite: 5 fireflies, no leaves, tree sway only.

**Restoration.**

| State                       | World                                                                                                                                                                       |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0                           | Path in broken gaps and dim, fireflies few and slow, tree silent, mushrooms dull, lanterns unlit                                                                            |
| `lost-forest-paths` done    | Path glows gold along its whole length, roots shuffle aside, flowers bloom beside it, a hidden **moonlit grove** (standing stones, tiny houses) fades in on the right of L3 |
| `firefly-sequence` done     | Fireflies return and settle in the canopy as soft constant glints (still shapes, not animated) across L1 and L2                                                             |
| `ancient-tree-riddles` done | The tree's carved symbols glow in a column up its trunk                                                                                                                     |
| Finale (level 2)            | Tree awakens: branch parts unfold 12° outward, 24 golden leaf sprites fade in and stay, lanterns and windows light, a warm backlight rises behind the tree                  |
| 3                           | Golden leaves begin a slow fall (6 at a time), Salem wears a small firefly crown                                                                                            |

**Hotspots.** `lost-forest-paths` (700, 650), the broken stone path. `firefly-sequence` (900, 560), a branch where dim fireflies rest. `ancient-tree-riddles` (800, 340), the carved trunk face at the tree's roots.

**Transition: "Fireflies gather".** From the `night-deep` veil, about 20 fireflies drift in from the edges toward the centre (a 1.4 s eased gather) while the veil fades out. As they spread apart, the forest is already visible behind them. The camera settles (zoom 1.06 → 1). Total 2.0 s. Still: veil cross-fades to the scene in 0.4 s, fireflies shown as static glints.

**Finale (about 7 s, skippable with any press, replayable).**

| t     | Beat                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------- |
| 0 s   | The camera settles slowly toward the tree (zoom 1.0 → 1.12)                                             |
| 0.5 s | A warm glow rises at the tree's base. Caption: "The Whispering Tree is waking."                         |
| 1.5 s | The branch parts unfold outward. Carved symbols glow one by one                                         |
| 3.0 s | Golden leaves unfurl and the lanterns light left to right                                               |
| 4.5 s | Salem hops, tail up, then sits beside the child's hotspot. Caption: "Thank you, little problem-solver!" |
| 6.0 s | Music returns. The scene settles into level 2                                                           |

**Audio.** Music: a gentle music-box and low woodwind loop. Ambience: wind in leaves, distant forest. Restored layer (provisional, only if it sounds clear when tested): soft wind chimes. Flavour SFX: `realm.wilds.grow` (a soft rising chime).

### 5.2 The Midnight Athenaeum (language, vocabulary, stories)

**Concept and composition.** A high one-point perspective looking up the central atrium of a vast Victorian library. Bookshelves climb on both sides into darkness, a spiral staircase curls on the left, suspended bridges cross at three heights, and a great round stained-glass window and an ornate clock hang at the top centre. On the floor, a giant open storybook rests on a plinth. Silhouette language: **tall rectangles, arches and spirals**. Dominant material: dark wood, brass, glass, paper.

**Palette and lighting.** `plum-deep`ᴾ, `night-mid`, `burgundy`ᴾ, `antique-gold`ᴾ, `parchment-dark`, `lantern-amber`. Key light: silver moonbeams through the stained glass (3 beams, 10% opacity, 6 s breathing) carrying slow dust motes. Warm fill from candles on desks. Rim: gold on shelf edges.

| Layer | depth | Content                                                                                   |
| ----- | ----- | ----------------------------------------------------------------------------------------- |
| L0    | 0.02  | Stained-glass window (round), the moon behind it                                          |
| L1    | 0.06  | Top of the atrium: the central clock, arches, chandelier                                  |
| L2    | 0.12  | Far shelves climbing into dark, ladders, three suspended bridges                          |
| L3    | 0.20  | Mid shelves, the spiral staircase, a balcony with candle sconces                          |
| L4    | 0.30  | Floor, the giant open storybook, reading desks, Professor Quill, hotspots, floating books |
| L5    | 0.50  | Two near bookcases framing the sides with hanging ladders                                 |
| L6    | 0.80  | Stacks of books and a lamp at the bottom corners                                          |
| L7    | 0     | Vignette, moonbeams                                                                       |

**3D elements.** Floating books as `Cuboid`s (8 books; 3 drift in 6 s bob, 2 rotate slowly at 30 s per turn). Alphabet blocks as 3D cubes (up to 12 during Letter Hunt). The staircase as 6 stacked step slices with perspective. Pages that flutter (3 pages, 5 s). A book that opens and releases glowing words (SVG with a hinged cover part).

**Curiosities.**

| Object                 | Position    | Reaction                                                                          |
| ---------------------- | ----------- | --------------------------------------------------------------------------------- |
| Candle on the desk     | (1180, 640) | Flame flares, a wisp of warm light                                                |
| Hidden door in a shelf | (360, 420)  | Shelf swings open a hand's width showing a tiny room with a lit lamp, then closes |
| Brass globe            | (1250, 520) | Spins, lantern-glints travel across it                                            |
| Floating book          | (1000, 250) | Flips open, pages fan, a small sparkle of letters rises and fades                 |
| Clock                  | (800, 130)  | Hands sweep to a new time, a soft wooden tick                                     |

**Ambient and particles.** 16 dust motes in the moonbeams (`dust-float` 7 s), candle flame flicker (3 s, 6 candles), 3 floating books bobbing, page flutter, slow beam breathing. About 34 animated. Lite: 6 motes, candle flicker on 2 candles.

**Restoration.**

| State                   | World                                                                                                                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0                       | Shelves have gaps, some books lie open and empty, stained glass dull grey-violet, doors closed                                                                             |
| `letter-hunt` done      | A row of shelves refills with books that glow gently, and the first magic door in the lowest shelf opens a hand's width                                                    |
| `words-come-alive` done | A column of small glowing creatures made from words (star, boat, flower) drifts above the desk, as still glints with slow bob                                              |
| `broken-storybook` done | The giant storybook's pages lift slightly and show a picture                                                                                                               |
| Finale                  | The giant storybook opens completely, pages float around the library, missing words return to shelves as small gold glyphs, the stained-glass windows glow in warm colours |
| 3                       | The clock chimes once, soft, and a gentle swarm of page-birds circles the atrium                                                                                           |

**Hotspots.** `letter-hunt` (690, 520), an enchanted floating book. `words-come-alive` (910, 560), the lit reading desk. `broken-storybook` (800, 670), the giant storybook on its plinth.

**Transition: "The book opens".** On the dark veil an old book appears centre (scale 0.5), its cover opens in 3D (rotateY −160° over 0.9 s, the one case of a bigger rotation, a flat panel and one-off), and the camera dollies into the pages (zoom to 1.5 then cross-dissolve to the library at zoom 1.06 → 1). Total 2.3 s. Still: 0.4 s cross-fade, book shown open.

**Finale (about 8 s).**

| t     | Beat                                                                                          |
| ----- | --------------------------------------------------------------------------------------------- |
| 0 s   | The camera drifts down to the storybook                                                       |
| 1 s   | The storybook opens wide, light rising. Caption: "The stories are waking up."                 |
| 2.5 s | 12 pages lift and float outward in a slow arc, words glow on them                             |
| 4 s   | The missing words fly back to the shelves as gold glyphs                                      |
| 5.5 s | The stained-glass windows light in warm colours. Professor Quill lands on the plinth and bows |
| 7 s   | Caption: "Thank you, little storyteller!" Settles to level 2                                  |

**Audio.** Music: a slow harpsichord and soft strings loop. Ambience: quiet room tone, page rustle. Flavour SFX: `realm.athenaeum.page` (a soft paper turn).

### 5.3 The Clockwork Crypt (maths, counting, patterns, space)

**Concept and composition.** A wide panoramic valley seen from a ledge. A colossal clock tower fills the right two thirds of the horizon, its face dark. Giant brass gears interlock up the valley walls, bridges cross the foreground, a great pendulum hangs at the centre. Silhouette language: **circles, diagonals and horizontals**. Dominant material: brass, copper, riveted iron, glass. (The name "Crypt" means a hidden vault of machines. No tombs or bones.)

**Palette and lighting.** `teal-deep`ᴾ, `navy-deep`ᴾ, `bronze`ᴾ, `brass`ᴾ, `copper-rust`, warm `lantern-amber`. Key light: low amber from furnace-like lamps below, cool teal fill from above. Metal gets conic-gradient highlights; rim light is `brass`ᴾ.

| Layer | depth | Content                                                                                        |
| ----- | ----- | ---------------------------------------------------------------------------------------------- |
| L0    | 0.02  | Dark teal-navy sky, a dim moon, a rail of distant clouds                                       |
| L1    | 0.06  | The clock tower silhouette with its dark clock face, haze                                      |
| L2    | 0.12  | Far valley wall, large gears (turn 80 s), mechanical waterfall (still bands with slow shimmer) |
| L3    | 0.20  | Mid gears, copper pipes, small workshops, moving platform tracks                               |
| L4    | 0.30  | The ledge, Tick-Tock, hotspots, the central pendulum, a stopped machine                        |
| L5    | 0.50  | Foreground gear cluster, a suspended bridge across the view at mid-height                      |
| L6    | 0.80  | Rails, pistons and rivets at the bottom edge, steam vents                                      |
| L7    | 0     | Vignette, amber under-glow                                                                     |

**3D elements.** Interlocking gears built with `Extrusion` (6 hub gears with 4 slices each, one slow turn per 80 s when "running"). Number cubes with engraved digits. The pendulum as a 3D rod and disc swinging ±8° over 5 s (alternate, ease-in-out). Moving platforms on tracks (translate 8 s alternate). Pistons (translate 3 s alternate). Mechanical doors with two leaves that slide.

**Curiosities.**

| Object                     | Position    | Reaction                                               |
| -------------------------- | ----------- | ------------------------------------------------------ |
| Small brass bird on a rail | (1130, 330) | Wings flutter once, a soft "ting", hops along the rail |
| Steam valve                | (360, 700)  | A puff of steam rises (`steam-rise`), a soft hiss      |
| Number plaque              | (1220, 600) | Digits rotate through 1 to 9 as the child taps         |
| Wind-up key                | (520, 280)  | Turns three times, a gear above nudges                 |
| Workshop window            | (1020, 640) | A tiny mechanic figure waves a wrench                  |

**Ambient and particles.** Hub gears turn very slowly only when the machine is "running" (level 1 and above); at level 0 the valley is still, with 2 steam wisps and drifting dust. After restoration: 6 gears (80 s), pendulum (5 s), platforms (8 s), 3 steam puffs (6 s), brass birds in 3 paths. About 30 animated. Lite: gears and pendulum only.

**Restoration.**

| State                    | World                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 0                        | Everything still. Lamps dim. Clock face dark. Birds perched, wings folded                                                        |
| `repair-the-gears` done  | The hub machine runs: its gears turn, its small lamp lights, a line of copper pipes glow warm                                    |
| `number-bridge` done     | The bridge extends and a platform starts to travel across the valley                                                             |
| `balancing-machine` done | The pendulum starts to swing and the clock face's rim lights                                                                     |
| Finale                   | The central clock starts to tick, gears across the valley rotate, mechanical birds take flight, the giant clock face illuminates |
| 3                        | The mechanical waterfall flows, a ring of lights runs around the tower                                                           |

**Hotspots.** `repair-the-gears` (690, 600), the stopped machine. `number-bridge` (930, 620), a gap in a bridge. `balancing-machine` (800, 360), a brass scale on a platform.

**Transition: "Through the clockwork".** From the dark veil, the faces of three gears (flat SVG with a thin extrusion) turn, drawing apart like a door. The camera travels forward through the gap (zoom 1.5 → 1.06 → 1) into the valley. Gear rotation is one-off here (0.9 s, 60°). Total 2.2 s. Still: 0.4 s cross-fade.

**Finale (about 7 s).**

| t     | Beat                                                                               |
| ----- | ---------------------------------------------------------------------------------- |
| 0 s   | Camera lifts toward the clock face                                                 |
| 1 s   | A single soft "tok". The pendulum starts. Caption: "The Clockhouse is waking."     |
| 2.5 s | Gears turn in a wave from near to far                                              |
| 4 s   | 6 brass birds lift off in three arcs                                               |
| 5 s   | The clock face lights from the centre outward. Tick-Tock spreads its wings briefly |
| 6.5 s | Caption: "Thank you, little engineer!" Settles to level 2                          |

The clock ticks at most once every 1.5 s afterwards, as a soft wooden tone, at ambient level.

**Audio.** Music: a slow music-box and low cello loop, with soft clock-like pizzicato (no ticking beat). Ambience: warm machinery hum (smooth, no creaks), distant steam. Flavour SFX: `realm.crypt.gear-lock` (a soft wooden-metal click).

#### 5.3.1 Amendment A8: Clockwork Crypt visual direction (awaiting approval)

Applies decisions D22 to D31. Everything in 5.3 above stays as approved unless this section names it. Where this section and 5.3 differ, this section wins for the Crypt only. The moodboard is visual direction, not a replacement for the approved design.

| Area                                       | Stays as approved                                                                                                                   | Changes (A8)                                                                                                                            |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Composition                                | Wide mechanical valley from a ledge. Clockhouse on the right two thirds of the horizon. Hotspots at (690,600), (930,620), (800,360) | Clockhouse taller and more gothic. More depth and detail in every layer                                                                 |
| Silhouette                                 | Circles, diagonals, horizontals                                                                                                     | Plus one strong vertical group (the Clockhouse spire cluster) and pointed arches on bridges and workshops                               |
| Palette                                    | `teal-deep`, `navy-deep`, `bronze`, `brass`, `copper-rust`, `lantern-amber`                                                         | Adds `wine-red` (`#7A2236`, Crypt palette, decoration only)                                                                             |
| Layers                                     | L0 to L7 and their depths                                                                                                           | L0 to L5 gain painted raster art (5.3.5). L6, L7, the waterfall bands and all moving parts stay SVG/CSS                                 |
| Entrance                                   | Restoration, hotspots, gameplay                                                                                                     | First entry plays the Three.js cinematic (5.3.3). Repeat entries and every fallback play the approved 2.2 s CSS "Through the clockwork" |
| Birds                                      | Six brass birds in the finale. Perched at level 0                                                                                   | Small songbirds cross in both directions during the reveal, then perch. Same sprite is reused in the finale                             |
| Tick-Tock, activities, finale beats, audio | As approved                                                                                                                         | Unchanged. The entrance has no sound of its own                                                                                         |

**Gothic detail rules (D27).** Gothic detail is allowed on the Clockhouse, two flanking towers, bridge arches, the workshops and a few windows. It is not allowed to take over the valley. Test by review checklist: the Clockhouse spire group is the single tallest and brightest-contrast form; at least two thirds of the area of L2 and L3 is machinery (gears, pipes, tracks, bridges). Ornamental ironwork, stained glass and wine-red banners are added as separate sprites and overlays, not painted into the backdrop, so they stay independently controllable. No tomb, coffin, sarcophagus, skull, bone or burial shape, and no pointed-arch crypt vault shapes below ground level. Stained glass is warm-lit (amber, rose, teal) and never shows faces or figures.

**Wine-red use (D26).** Allowed on banners with a brass gear emblem, a few window glass panes, carpet-like platform trims and a handful of leaves in the foreground corners. Not allowed on hotspots, buttons, text, captions, progress lanterns or any state indicator. Each use has a non-colour cue where meaning exists (it never does).

#### 5.3.2 Environment detail by layer

All painted layers are separate WebP files with an SVG placeholder at the same box (5.3.5). Everything that moves or can be touched is a separate sprite or SVG/CSS element above its layer.

| Layer | Depth | Painted raster (background only)                                                                                                                    | Separate SVG/CSS or sprite elements                                                                                                                                          |
| ----- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L0    | 0.02  | Teal-navy sky, moon with a halo, thin cloud rails, a few distant spires                                                                             | Slow cloud rail drift (CSS, 70 s)                                                                                                                                            |
| L1    | 0.06  | The Grand Clockhouse: tall central tower with spire cluster, flying buttresses, pointed windows with warm glow, a huge clock face (dark at level 0) | Two layers on top: clock face rim and face light-up (opacity cross-fade), window glow flicker (3 s), ring of tower lights (level 3), clock hands (rotate only when restored) |
| L2    | 0.12  | Far valley wall with carved arches and stacked machinery, mechanical waterfall housing                                                              | 3 large gears (80 s), waterfall bands and shimmer (level 3 flow), steam wisps, wine-red banners on the far walls                                                             |
| L3    | 0.20  | Mid-valley: workshops with lit windows, copper pipe runs, stone-and-iron arches, tracks                                                             | Moving platform sprites, pipes' warm-glow overlay (level 1), workshop window with mechanic (curiosity), lamps with glow rings                                                |
| L4    | 0.30  | The ledge, stone balustrade, the stopped machine body, the scale housing                                                                            | Tick-Tock, the three hotspots, the pendulum rod and disc (CSS 3D), machine lamp, hub gears (`Extrusion` where kept), number plaque and wind-up key                           |
| L5    | 0.50  | The suspended bridge superstructure with arches and ironwork, foreground gear cluster frame                                                         | Bridge extension sections (per round), plank sprites, foreground gears, hanging lanterns                                                                                     |
| L6    | 0.80  | None (vector)                                                                                                                                       | Rails, pistons, rivets, steam vents (SVG as approved)                                                                                                                        |
| L7    | 0     | None                                                                                                                                                | Vignette, amber under-glow, fog bands (two SVG gradient strips, drift 35–70 s)                                                                                               |

**Fog, steam, glass, rivets.** Fog is two or three SVG gradient bands at 35–70 s drift (existing exception). Steam is the existing `steam-rise` keyframe, at most 3 puffs. Glass is a low-alpha gradient with an edge highlight over windows. Rivets and ironwork are painted into the raster layers where they are scenery, and drawn as SVG on any object that moves. No SVG filters, no `mix-blend-mode`, no `backdrop-filter`.

**Floating numerals.** Eight glowing digits (1 to 9, drawn as SVG paths in `glow-gold` and `lantern-amber`) rise and sway at 4–8 s per loop. They are `aria-hidden` decoration, never show an answer to any activity, never move toward the child, and count against the particle caps (full 8, lite 3, still 0 plus three static glints).

**Songbirds.** One articulated SVG sprite (body, two wing plates, tail, a small brass key on the back). Wing plates flutter at 2.4 s per cycle (inside the 2–8 s rule). Reveal beat: six birds cross once each, in three depth lanes (L2 smaller and slower, L4 mid, L5 larger and faster), three left to right and three right to left, 5–8 s per crossing. After the reveal they perch on rails (the approved level-0 state). In `still` and under reduced motion they appear perched and do not cross. In `lite` three birds cross. **The crossing is a one-time cinematic exception (D35):** it plays only in the reveal after a first entry (flag false at entry), never on a repeat entry, and never as ambient motion. The 24 px/s ambient-layer limit does not apply to it, and nothing else in the Crypt gains a speed exception. After the finale, the approved restoration behaviour (birds in three flight paths) is unchanged and is governed by the existing finale rules.

**Gothic overlays.** Pointed-window glow, stained-glass panes and ironwork scrollwork are small SVG sprites above L1/L3, each with a slow `opacity` breathing (3–6 s), under the 60 animated element cap (counted in 5.3.7).

#### 5.3.3 The cinematic entrance (first entry, about 7 s)

Plays only when all conditions of REQ-R13-09 allow it and `entranceSeen` is false. Otherwise the approved CSS transition plays. Any press, key or the Skip button ends it at once (REQ-R13-08).

| t (s)      | Beat                            | What is drawn                                                                                                                                                                                               |
| ---------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0 to 1.0 | The watch comes out of the dark | Slow fade-up of a warm amber key light from above. The giant watch hangs on its chain, which sways a few degrees. Fog (teal-navy) and about 300 amber dust motes. The watch never moves toward the camera   |
| 1.0 to 2.4 | Hands turn backwards            | Minute hand about 0.75 revolution per second, hour hand at one twelfth of that. Three fading ghost copies make an amber light trail (opacity only). The two sub-dial eyes blink slowly once                 |
| 2.4 to 3.6 | The watch opens                 | The front lid hinges open to about 105° with ease-in-out. Warm light rises inside. The sub-dial eyes close as the lid lifts                                                                                 |
| 3.6 to 5.0 | Rings turn, separate, assemble  | Five concentric brass and copper gear rings turn at different slow speeds, drift apart along the view axis, then close up into a ring portal with a bright amber centre                                     |
| 5.0 to 6.2 | The camera goes through         | Smooth dolly through the centre. The amber centre grows as one slow monotonic ramp (no flash). Gear teeth sweep past the edges                                                                              |
| 6.2 to 7.0 | Hand-off                        | The canvas fades out over 0.6 s while the DOM valley (already mounted, camera settle 1.06 to 1.0) is revealed. The canvas, renderer and context are then released. The world reveal (5.3.6) starts at 6.4 s |

Reduced motion and every fallback: the approved 2.2 s CSS transition (or 0.4 s cross-fade in Still).

**The watch (child-safe by design, D25).**

| Part                  | Build (code, no model files)                                                                                                                                   | Detail                                                                                                                                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Case                  | `LatheGeometry` profile with a double bezel and a rolled rim, 128 segments                                                                                     | Engraved filigree through a 1024² normal map. 24 instanced scroll ornaments, 32 instanced rivets. Antique gold: brass base with copper warm tint, slight wear in the roughness map                                                        |
| Bow, crown, chain     | `TorusGeometry` bow, knurled crown (lathe plus 40 instanced ridges), about 60 instanced chain links                                                            | Chain hangs into the dark above the frame                                                                                                                                                                                                 |
| Dial                  | Disc with a raised minute track (60 instanced ticks) and raised Roman numerals built from instanced bars (I, V, X shapes), no font files                       | Cream-gold dial, engraved ring, soft ambient occlusion baked into the texture                                                                                                                                                             |
| Face (the eerie part) | Two small sub-dials placed as eyes, each with a half-closed lid plate and a warm amber emissive iris. A shallow engraved arc under the arbor as a subtle smile | Sleepy and curious. Eyes always glow warm. No pupils with slits, no teeth, no red, no frown. A review checklist item and a unit test of the face parameters (lid opening between 0.35 and 0.6, iris colour from the palette) enforce this |
| Hands                 | `ExtrudeGeometry` spade-and-fleur outlines                                                                                                                     | Brass, with a thin amber emissive edge for the light trail                                                                                                                                                                                |
| Crystal               | A thin, domed `MeshPhysicalMaterial` glass with a soft reflection                                                                                              | No crack, no fog on the glass                                                                                                                                                                                                             |
| Interior              | Hinged lid with engraved inner plate, movement plate, five gear rings                                                                                          | See below                                                                                                                                                                                                                                 |

**The gear portal.** Five rings of 48, 40, 32, 24 and 16 teeth. Each ring is an extruded body with 8 to 10 cut-out spokes, instanced teeth (about 120 triangles each), instanced rivets, and alternating brass and copper materials. Rings turn at 6 to 24 degrees per second (alternating directions), at a constant rate (A1 is about CSS timing, but the same principle applies: these are mechanical rotations, and each ring turns once per 15 s or slower, well inside the "8 s or slower" limit). They then separate along Z by a small step each, and close into one ring with a bright centre.

**Lighting and materials.** One warm key light (`lantern-amber`), one cool rim light (`brass` tint of `teal-deep`), one soft ambient (`teal-deep`) and a small point light inside the case. At most four lights and one 1024² shadow map or none (baked AO). The environment map is generated at start-up from a tiny procedural scene (`PMREMGenerator`), so no HDR file is downloaded. Fog is exponential teal-navy. All colours come from the Crypt palette (`content/palette.ts`) as numeric constants, and a test scans the entrance folder for stray colour literals.

**Counts and caps.** About 160,000 triangles estimated, hard cap 250,000. At most 100 draw calls by instancing teeth, links, rivets, ticks and numerals. At most six 1024² textures (case normal, dial, face detail, gear-ring atlas normal, ambient occlusion, dust sprite), at most 48 MB GPU texture memory with mipmaps. At most 400 dust points.

**Camera.** One `PerspectiveCamera` on a spline path. Field of view 38 to 52 degrees. Dolly of about 16 world units, no roll beyond 1.2 degrees, no shake. The camera ends exactly at the DOM valley's starting framing (centre of the Clockhouse near x 1067 of the 1600-wide artboard).

**Timeline code is pure.** `entranceTimeline.ts` maps time to a plain object (hand angles, lid angle, ring offsets and speeds, camera transform, light intensities, brightness ramp, caption index). A renderer reads it. This lets the beats, the speed limits and the brightness ramp be tested without a GPU.

**Choreography of control.**

```
RealmRoute mounts Crypt scene ─▶ decide(): entranceSeen? lite? still? WebGL2 ok? software? saveData? hidden?
   ├─ no  ─▶ CSS transition (2.2 s, or 0.4 s fade in Still)
   └─ yes ─▶ start loading the entrance chunk and textures at once (night-deep veil, nothing blocks input)
              ready within 2.0 s? ─ no ─▶ CSS transition
              yes ─▶ play 7 s timeline
                      press/key/Skip ─▶ end() within one frame
                      webglcontextlost, 3 slow windows, hidden >3 s ─▶ end()
              end() ─▶ markEntranceSeen only if it played to the end or was skipped after it started (5.3.10),
                      crossfade ≤ 0.6 s (≤ 0.2 s if skipped), release everything, start reveal
```

**Releasing.** `end()` disposes every geometry, material, texture and the `PMREMGenerator`, calls `renderer.dispose()` and `forceContextLoss()`, removes the canvas, removes listeners, cancels the frame callback, and lets `activeEntranceContexts()` (test-only) return 0. A mount/unmount stress test runs the entrance 10 times.

**One context at a time.** The Atlas sea releases its context when the Atlas unmounts. The entrance starts after the route change, and verifies `activeSeaContexts() === 0` before asking for a context (test-only hook); if the Atlas is still exiting it waits at most 300 ms, then falls back to CSS. A manual check confirms in the browser (a context counter shown by the `.verify` script).

#### 5.3.4 Three.js dependency plan and gates (task 4.0)

**Checked now (registry, today).**

| Item              | Finding                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Latest `three`    | `0.187.0`, MIT licence, ESM (`"type": "module"`, `module: ./build/three.module.js`), `sideEffects` limited to `./src/nodes/**/*`, so unused code tree-shakes                                                                                                                                                                                                                                                 |
| `engines`         | None declared. No peer dependencies. Compatible with this project's Node `^20.9.0 \|\| >=22.0.0` toolchain (Vite 6.4.6) because it is browser ESM and is not run in Node except in tests that mock it                                                                                                                                                                                                        |
| Types             | `three` ships no types. `@types/three@0.187.0` (MIT, `typeScriptVersion` 5.6, project uses TypeScript 5.8.3) is required for `tsc -b` strict mode. It depends on `fflate`, `@types/webxr`, `meshoptimizer`, `@types/stats.js`, `@tweenjs/tween.js` and `@dimforge/rapier3d-compat` (declarations only, never bundled). `tsconfig.app.json` already uses `skipLibCheck: true` and `moduleResolution: bundler` |
| Unpacked size     | `three` about 21 MB on disk, `@types/three` about 1.9 MB. Disk only. Not shipped                                                                                                                                                                                                                                                                                                                             |
| Known bundle size | The full ESM WebGL build is about 690 kB minified and about 171 kB gzip in the upstream size reports. A tree-shaken minimal renderer is smaller. The exact figure for this entrance is unknown until measured                                                                                                                                                                                                |
| Lockfile          | `package.json` pins exact versions and `.npmrc` has `save-exact=true`, so the install records `0.187.0` exactly                                                                                                                                                                                                                                                                                              |

**Decided (D32): `@types/three@0.187.0`, not hand-written types.** The six transitive packages were inspected before any installation, as you asked.

_How this was checked._ Three sources, none of which touched the project: (1) the registry metadata and the DefinitelyTyped sources for `@types/three`; (2) a lockfile-only resolution of exactly `three@0.187.0` and `@types/three@0.187.0` in a scratch folder, `.verify/three-audit-scratch/` (it writes a lockfile only, installs nothing, and has its own `package.json`; the project's `package.json`, lockfile and `node_modules` are unchanged and `node_modules/three` does not exist); (3) `npm audit` and `npm audit --omit=dev` on that scratch tree, and the GitHub advisory database for each version. The scratch folder and its results stay in `.verify/` as evidence and are not part of the app.

_Why each of the six is there._ `@types/three` lists all six as hard `dependencies` (not peers), so npm installs them whether or not your code uses them. Only one is used by the core API that the entrance imports.

| Package (resolved)                 | Licence        | Why `@types/three` depends on it                                                                                | Used by our code?                                               | Install script on a registry install?                                                         |
| ---------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `@types/webxr@0.5.24`              | MIT            | The core `WebGLRenderer.xr` type (`WebXRManager`) uses `XRSession`, `XRFrame`, `XRWebGLLayer` and related types | **Yes, indirectly:** needed for `tsc` to type the core renderer | None                                                                                          |
| `@types/stats.js@0.17.4`           | MIT            | `examples/jsm/libs/stats.module.d.ts` (the Stats addon) imports `stats.js`                                      | No (addon only)                                                 | None                                                                                          |
| `fflate@0.8.3`                     | MIT            | `examples/jsm/libs/fflate.module.d.ts` (loaders that unzip)                                                     | No (addon only)                                                 | None                                                                                          |
| `meshoptimizer@1.1.1`              | MIT            | `examples/jsm/libs/meshopt_decoder.module.d.ts` (glTF mesh decoder)                                             | No (addon only)                                                 | None                                                                                          |
| `@tweenjs/tween.js@23.1.3`         | MIT            | `examples/jsm/libs/tween.module.d.ts` (the Tween helper)                                                        | No (addon only)                                                 | None. Its `prepare` script runs only for git and local installs, not for the registry tarball |
| `@dimforge/rapier3d-compat@0.12.0` | **Apache-2.0** | `examples/jsm/physics/RapierPhysics.d.ts` (the Rapier physics addon) imports it                                 | No (addon only)                                                 | None                                                                                          |

Findings that matter:

- **Five of the six are needed only by addon type files that we never import.** They are installed because DefinitelyTyped declares them as regular dependencies. They are dev-only in our tree (the lockfile marks all seven non-`three` packages `"dev": true`) and never reach a bundle.
- **`@dimforge/rapier3d-compat`** is the heaviest (about 7.5 MB unpacked on disk, because it inlines a WebAssembly module as base64) and the only non-MIT licence (Apache-2.0, a permissive licence compatible with this project). It ships types for the Rapier physics addon only. Nothing we write imports it, so it is never bundled, and the lint restriction below keeps it that way. I am **not** proposing an `overrides` entry to stub it out: that edits the frozen `overrides` block, can break the types for a package we do not use, and the risk is not worth the saved disk space.
- **Resolved tree: eight packages** (`three` plus the seven dev packages). `three` itself has no dependencies.
- **Audit:** `npm audit` and `npm audit --omit=dev` on the scratch tree both report 0 vulnerabilities at every severity (8 packages: 2 prod, 7 dev counted by npm). The GitHub advisory database returned no advisories for `three@0.187.0`, `@types/three@0.187.0`, `@types/webxr@0.5.24`, `@types/stats.js@0.17.4`, `fflate@0.8.3`, `meshoptimizer@1.1.1`, `@tweenjs/tween.js@23.1.3` or `@dimforge/rapier3d-compat@0.12.0`. This does not replace the audit in task 4.0, which runs on the real project tree after approval.
- **Compatibility:** `@types/three` declares `typeScriptVersion` 5.6 and the project uses TypeScript 5.8.3. `tsconfig.app.json` has `skipLibCheck: true`, `moduleResolution: bundler` and `types: ["vite/client"]`, so the explicit `import ... from 'three'` resolves `@types/three` without a tsconfig change. Task 4.0 confirms this with `npx tsc -b`.

_Guards (REQ-R13-19)._ `no-restricted-imports` forbids `three/addons`, `three/examples/*`, `three/webgpu` and `three/tsl` and any import of the five addon-only packages. A build check (task 4.0) fails if a bundle contains strings from `rapier`, `fflate`, `meshopt` or `tween`. `DEPENDENCIES.md` is updated in task 4.0 with all eight packages: version, licence, role, and the reason each is present, including the lines above. Installation uses the project's `.npmrc` (`save-exact=true`), plain `npm install --save-exact three@0.187.0` and `npm install --save-dev --save-exact @types/three@0.187.0`, no `--force` and no `--legacy-peer-deps`. Nothing is installed until you authorise Phase 4.

**Gates in task 4.0 (spike, throw-away branch of work).** Nothing is installed before you approve this spec. After approval, task 4.0 runs the install and measures:

1. **Bundle gate.** A minimal entrance (renderer, scene, camera, instanced mesh, lights, `PMREMGenerator`) built in its own lazy chunk: at most 180 kB gzip. Target 140 kB. Fail: use CSS, remove the dependency.
2. **Isolation gate.** The Atlas, Opening and Society chunks and the main bundle do not grow, and Three.js appears in exactly one chunk loaded only by the Crypt entrance.
3. **Build gate.** `npm ci`, `npm test`, `npm run lint`, `npx tsc -b`, `npm run build` and `npm audit --omit=dev` exit 0 with the new dependency, run separately.
4. **Perf gate.** A 160,000-triangle test scene (instanced) at 1,000,000 pixels holds a median of at least 45 fps and a 5th percentile of at least 30 fps in headless Edge with 4× CPU throttle (the Spec 03 method). Real-device result is **Requires your review**.
5. **Release gate.** Mount, play and end 10 times leaves one or zero WebGL contexts and no growth in listeners or heap beyond 5 MB.
6. **Licence and audit gate.** MIT confirmed. `npm audit --omit=dev` reports no new high or critical advisory.

If any gate fails, the entrance ships as the CSS version, the dependency is not added, and the spec records the result. If all pass, `DEPENDENCIES.md` is updated (version, role "Cinematic entrance for the Clockwork Crypt", the `@types/three` and transitive packages, the measured chunk size), and the standard verification is re-run.

**Import discipline.** Named imports only (`import { WebGLRenderer, Scene, … } from 'three'`), no `three/addons`, no `three/webgpu`, no loaders. A lint rule (`no-restricted-imports`) limits `three` to `src/realms/ClockworkCrypt/entrance/`. `three` is imported only through `await import('three')` inside the entrance chunk.

#### 5.3.5 Painted layer asset budget (checked before resolution is fixed)

Decoded memory is `width × height × 4` bytes. Layers are authored per box (Spec 03 rule: never a full-world transparent canvas) in WebP. A layer larger than its box has no purpose, so each box is the layer's real painted area.

| Layer                                                                                                                            | Box (world units) | px per unit | Pixels      | Decoded MB     | Transfer (WebP, est.) | Loads                  |
| -------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ----------- | ----------- | -------------- | --------------------- | ---------------------- |
| L0 sky, moon                                                                                                                     | 1600 × 900        | 1.0         | 1600 × 900  | 5.76           | 70 kB                 | first frame            |
| L1 Clockhouse                                                                                                                    | 900 × 900         | 1.5         | 1350 × 1350 | 7.29           | 260 kB                | first frame            |
| L2 far valley                                                                                                                    | 1600 × 700        | 1.0         | 1600 × 700  | 4.48           | 150 kB                | progressive            |
| L3 mid valley                                                                                                                    | 1600 × 600        | 1.0         | 1600 × 600  | 3.84           | 150 kB                | progressive            |
| L4 ledge, machine                                                                                                                | 1000 × 500        | 1.0         | 1000 × 500  | 2.00           | 90 kB                 | first frame            |
| L5 bridge frame                                                                                                                  | 1600 × 450        | 1.0         | 1600 × 450  | 2.88           | 120 kB                | progressive            |
| Layers subtotal                                                                                                                  |                   |             |             | **26.25**      | **840 kB**            |                        |
| Sprites: 4 hub gears (384²), 4 bridge sections (512×192), pendulum, platform, clock hands, songbird parts, banners, window glass |                   |             |             | about 5.5      | about 350 kB          | with their layer       |
| **Painted valley total**                                                                                                         |                   |             |             | **about 31.8** | **about 1.19 MB**     |                        |
| Entrance textures (six 1024², GPU only, freed after the entrance)                                                                |                   |             |             | up to 32 (GPU) | about 600 kB          | only with the entrance |

Results against the limits: decoded about 31.8 MB (target at most 36, scene limit 40); total transfer about 1.8 MB (limit 2.5 MB set here, Spec 03 limit 3.5 MB); first-frame art about 420 kB with SVG placeholders (limit 450 kB). The placeholders are the existing vector layers, so no frame is ever blank.

**Peak memory.** The entrance textures (up to 32 MB GPU) and the first-frame layers (about 15 MB decoded) overlap briefly. The remaining layers start decoding after the portal assembles (about 5 s) or at skip. Peak is planned at no more than 64 MB combined and is measured in 4.5e. If a 2019-class laptop shows pressure, the fallback is `lite` (no entrance, no progressive layers beyond L0, L1, L4).

**Format and resolution decisions, to be fixed only after the spike.** WebP quality about 78 for backgrounds and lossless-with-alpha for sprites. AVIF is not used (tooling). The Clockhouse stays at 1.5 px per unit if the measured decoded total stays under 36 MB, otherwise 1.0. A 2× display shows slightly soft background layers (acceptable for painterly art). `check-realm-budget.mjs` reads WebP headers directly (no new dependency) to compute decoded sizes and fails over the limits above.

**Budgets are hard limits (D37).** Every figure in this section and in REQ-R13-12 is a limit, not a target. A slot that would exceed one stops and asks for your explicit approval. **Art source (D28, D34).** You supply the painted layers, generated with ChatGPT (workflow and checks in 5.3.12), as separate files named in the manifest `src/realms/ClockworkCrypt/content/layers.ts` (`{ id, depth, box, svg, webp, decodedBytes }`). The task estimate does not include painting them. Task 4.2a produces the art brief with exact boxes, alpha rules and a layer checklist. Final art that arrives later replaces files at the same path and box (REQ-R06-08). Review items for every painted layer: child-safe, no skull/tomb, warm light present, no baked text, safe area honoured.

#### 5.3.6 World reveal (about 3 s, starts at 6.4 s of the entrance, or at once after skip)

The reveal never blocks input. Under Still it is a 0.4 s fade with birds perched and numerals static.

| t after hand-off | Beat                                                                                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0              | Camera settle 1.06 to 1.0 over 1.6 s. Fog bands visible. Lamps and windows fade up warm                                                                                                                                                                          |
| 0.4              | The Clockhouse and the tower lights rise from the fog with a soft opacity ramp (layers in order L0, L1, L2, L3)                                                                                                                                                  |
| 0.8              | Three songbirds enter from the left in lanes L2, L4 and L5, three from the right in lanes L5, L4 and L2. Each crosses once in 5 to 8 s. This crossing happens only when the cinematic was not seen before (5.3.10) and never under reduced motion or Still scene |
| 1.2              | Floating numerals fade in one by one and begin to rise                                                                                                                                                                                                           |
| 1.6              | Steam wisps, gear shimmer and bridge details settle. The scene is at level state. Tick-Tock's greeting plays (first entry)                                                                                                                                       |
| 3.0              | Birds perch. Reveal complete                                                                                                                                                                                                                                     |

#### 5.3.7 Performance plan for the Crypt (hub, with Three.js excluded after the entrance)

| Topic                    | Plan                                                                                                                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Animated elements (full) | At most 60: 6 hub gears, pendulum, 2 platforms, 3 steam puffs, 3 fog strips, up to 8 numerals, up to 6 birds (counted as 2 each when crossing), 6 window glows, cloud rail. Lite: 20 (gears, pendulum, 2 steam, 3 birds, 3 numerals, 3 window glows) |
| Composited layers        | At most 16: 6 painted layers, L6, L7, fog, glow overlays, the stage. Sprites share the layer of their group                                                                                                                                          |
| Decoding                 | `img.decode()` per layer, off the main thread. `loading="eager"` for first-frame layers, progressive for the rest                                                                                                                                    |
| Rendering                | No filters. Fog, glow and glass are gradients. Moving parts only use `transform` and `opacity`                                                                                                                                                       |
| Entrance                 | Own plan in 5.3.3. Canvas released before gameplay begins. No WebGL during any activity                                                                                                                                                              |
| Low-end                  | `lite` skips the entrance, loads only L0, L1, L4 and the SVG placeholders for the rest, and shows three birds                                                                                                                                        |
| Measurement              | Same headless Edge method as Spec 03 for the hub (REQ-R09-01), plus `.verify/crypt-entrance-perf.mjs` for the entrance and `.verify/crypt-entrance-luma.mjs` for the brightness ramp                                                                 |

#### 5.3.8 Steering and rule amendments (narrow, applied in task 4.12, not before)

No steering file is changed by this draft. After you approve the spec and the task 4.0 gates pass, task 4.12 adds exactly one sentence to the WebGL Ambience section of `design-system.md` and no other steering text:

> One further temporary WebGL canvas, drawn with Three.js in a dedicated lazy chunk, is allowed for the Clockwork Crypt's first-entry cinematic only. It follows rules 1 to 6 above (CSS fallback, reduced-motion fallback with no canvas at all, capped resolution and frame rate, released on end, one context at a time), is skippable at once, and uses the realm's palette colours.

That sentence also covers three small mismatches with the existing rule text: the rule says "dependency-free" (the Crypt entrance uses `three`), "uses only palette tokens" (the Crypt palette includes realm-scoped colours, as approved in D18), and "draws one still frame" under reduced motion (the entrance draws nothing and the CSS fallback plays). The portal rings are WebGL rotations at a constant rate, so the A1 sentence (CSS timing) is not needed for them. Design-system rules for ambient animation, z-index, spacing, typography and the Atlas stay unchanged.

#### 5.3.9 Risks specific to A8

| Risk                                                                                                | Likelihood | Effect                  | Mitigation                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------- | ---------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Three.js chunk larger than 180 kB gzip                                                              | Medium     | Gate fails              | Gate 1 in task 4.0. CSS fallback is already built.                                                                                                                           |
| Procedural watch looks less painterly than the moodboard                                            | High       | Mismatch with direction | Engraving maps, baked AO and warm lighting. An early still render is shown at Checkpoint 4a before the sequence is polished. The moodboard is direction, not a pixel target. |
| Peak memory during entrance plus first-frame art                                                    | Medium     | Jank on 4 GB laptops    | Staged decoding, 1M pixel cap, 6 textures, `lite` skips the entrance. Measured in 4.5e.                                                                                      |
| A face that is too eerie for a 5-year-old                                                           | Medium     | Child safety            | Face parameters bounded by test, review checklist, no approach toward the camera, warm eyes, **Requires your review** at Checkpoint 4a before polish.                        |
| Painted art arrives late or off-spec                                                                | Medium     | Schedule                | SVG placeholders at the same boxes always work. The budget script rejects off-spec files.                                                                                    |
| Entrance feels long on repeat                                                                       | Low        | Annoyance               | First entry only. Skip is instant. Repeat entries use the 2.2 s CSS version.                                                                                                 |
| Atlas context still alive when the entrance starts                                                  | Low        | Two contexts            | Wait up to 300 ms, then CSS fallback. Test hook.                                                                                                                             |
| Bird crossing speed (about 100 to 250 px/s for a short beat) exceeds the 24 px/s ambient-layer rule | Low        | Rule mismatch           | Birds are small objects in a one-off story beat, not an ambient layer. Stated here as the approved exception for the Crypt reveal and the finale only.                       |

#### 5.3.10 The `entranceSeen` progress property, migration and replay behaviour (D33)

**Shape.** A new top-level property of the persisted progress state, beside `activity` and `creations` (3.3):

```ts
// added to ProgressState (top level). RealmProgress and RealmActivityProgress are NOT changed.
entranceSeen: Record<RealmId, boolean>        // default: all six false
markEntranceSeen(realmId: RealmId): void
```

It is a `Record<RealmId, boolean>` for the same reason `activity` is: one lookup by realm id and an exhaustive type. Only the Crypt reads or writes it now. The persist configuration keeps the same storage key and `version` (0). `partialize`, if the store uses one, includes the new key. `resetProgress` resets it to the default.

**Why top level.** The persisted `realms` object is replaced wholesale by the shallow merge, so a field added inside it would be missing in old saves. A missing top-level key falls back to its default. This is the same reason given in 3.3 and it needs no change to `RealmProgress`.

**Migration.** The pure `mergeProgress(persisted, current)` from task 1.2 is extended in task 4.5a. It: adds `entranceSeen` with defaults when the saved state lacks it; keeps only the six known realm ids; coerces anything that is not exactly `true` to `false`; never throws, and leaves every older field untouched. A type test compares the key sets of `RealmProgress` and `RealmActivityProgress` with the baseline, so neither can change by accident. Tests load saved payloads from Spec 01, Spec 02, Spec 03 and the Phase 1 and 2 shape of this spec, plus garbage values (`null`, a string, an array, an unknown realm id, `entranceSeen: { 'clockwork-crypt': 'yes' }`).

**When the flag is set and when it is not.**

| Situation                                                                | Cinematic                     | Flag after                             | Next entry                                 |
| ------------------------------------------------------------------------ | ----------------------------- | -------------------------------------- | ------------------------------------------ |
| First entry, full detail, plays to the end                               | Plays (about 7 s)             | `true`                                 | CSS 2.2 s                                  |
| First entry, child skips after it started                                | Starts, ends within one frame | `true`                                 | CSS 2.2 s                                  |
| First entry, reduced motion or Still scene                               | CSS 0.4 s fade                | `false`                                | Cinematic plays later if motion is allowed |
| First entry, `lite`, `saveData`, no WebGL2, software renderer            | CSS 2.2 s                     | `false`                                | Same decision again                        |
| First entry, assets not ready in 2 s, or context lost before it is shown | CSS 2.2 s                     | `false`                                | Tries again                                |
| Page closed or Back pressed before the cinematic is shown                | Not shown                     | `false`                                | Plays                                      |
| Reload in the middle of the cinematic                                    | Interrupted                   | `false` (the write happens at the end) | Plays again                                |
| Any later entry                                                          | CSS 2.2 s                     | stays `true`                           | CSS 2.2 s                                  |
| After `resetProgress`                                                    | Plays again                   | `false` then `true`                    | CSS 2.2 s                                  |

The songbird crossing in the reveal (5.3.2) follows the same flag: it plays only when the flag was `false` when the realm was entered and the child's settings allow motion.

**Replay (D38, REQ-R13-25).** One small optional control, **"Watch the entrance again"**, replays the entrance on explicit selection only. It is built in task 4.5a (with its tests in 4.5e), inside the realm toolbar that already holds Back and Still scene, as a third 44×44 px icon button with an accessible name and a visible focus ring. It is shown only when `entranceSeen` is true, so a first-time child never sees it, and it is hidden while an activity close-up or the finale is open, so it never competes with gameplay. It adds about 44 × 44 px of chrome, which the layout test (REQ-R02-07, at most 18% at 1366×768) measures. Behaviour: it does not play by itself, does not change `entranceSeen`, does not replay the songbird crossing, and does not change the world. Under reduced motion or Still scene it plays the 0.4 s cross-fade only; when lite, `saveData`, no WebGL2 or a software renderer applies it plays the approved 2.2 s CSS transition; otherwise it plays the full 7 s cinematic, skippable at once. It reuses the same entrance engine and the same disposal path, so it adds no second code path for WebGL. "Replay" is therefore covered by the control, by `resetProgress` (D12) and by a first entry that did not play the cinematic.

#### 5.3.11 Checkpoint 4a: the mandatory visual gate (D36)

Nothing after this gate is built until you approve it. These items are produced by a script, so you see exactly what the renderer draws and what the layer stack looks like, not a mock-up.

| #   | You will see                                                                                                                                                                                                        | How it is made                                                                                          | Format                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | The pocket watch, closed: front and three-quarter views, lit as in the entrance                                                                                                                                     | `.verify/crypt-stills.mjs` renders the real watch module in headless Edge                               | PNG at 1366×768 and 1920×1080          |
| 2   | The face design: a close-up of the sub-dial eyes (lid open at three values within 0.35 to 0.6), the engraved smile and the amber light, plus the numeric face parameters beside it                                  | Same renderer, with parameters printed on the contact sheet                                             | PNG and a small table                  |
| 3   | The open gear mechanism: the case open with the five rings separated                                                                                                                                                | Same renderer                                                                                           | PNG                                    |
| 4   | The assembled portal: five rings closed into one ring with the amber centre                                                                                                                                         | Same renderer                                                                                           | PNG                                    |
| 5   | The environment artwork: the layered composite with L0 to L5 stacked in order, the hotspot circles drawn on top, the safe area and the 568×320 portrait crop; a second sheet with each layer on its own on mid-grey | `.verify/crypt-composite.mjs`, using your WebP files where delivered and the SVG placeholders elsewhere | PNG at 1366×768, 1920×1080 and 568×320 |

For item 5 the composite is also inspected at 100% and 200% for **halos** (light or dark fringes around cut-out shapes), **rectangular edges** (where a layer's box shows) and **visible seams** (where two layers meet), with every layer shown alone on mid-grey and on a light background; findings are listed per layer on the sheet. Each sheet carries the budget readout (decoded MB, transfer kB, first-frame kB, triangle count, texture MB) so the look is judged against the numbers. **Decisions at the gate:** keep, soften or remove the face; accept or return each layer; accept the resolution and format; accept or change the polish budget. If item 5 shows placeholders because the art is not delivered yet, that item stays open and the gate does not close. These stills are not claimed to be approved by anyone but you.

#### 5.3.12 Generated art workflow and intake (D28, D34)

**Division of work.** You generate the painted layers with ChatGPT. I write the brief and check what you deliver. I add no image tooling dependency (no `sharp` or similar). Files arrive as ready WebP, converted with whatever tool you use, so the repository only needs the budget script's header parsing.

**The brief (task 4.2a)** gives, for each layer: its id and depth; the box in world units and the exact pixel size; whether it needs an alpha channel (yes for L1 to L5, which sit over other layers; L0 is opaque); what must and must not be in the picture; the light (low amber from furnace lamps below and cool teal from above, as in 5.3; the exact left/right direction is fixed once in the brief and checked on the composite at the gate); the palette; the safe area (x 592–1008, y 250–760 stays calm and clear for hotspots and Tick-Tock); and a one-paragraph description in plain words you can paste into ChatGPT. The brief states what ChatGPT output often needs: some image tools do not output transparency, so L1 to L5 may need a cut-out step with your editor. Genuine alpha transparency is preferred (D39). If a layer cannot be given a clean alpha channel, a soft CSS gradient mask (`mask-image`, no filter) is allowed on that layer only where it suits the picture, such as a fog fade at the base of the far valley, and is agreed per layer at the gate. A mask is never used to hide a bad cut-out: a layer with halos, rectangular edges or seams is returned and the artwork is revised.

**What a layer must not contain** (REQ-R13-22): text, letters, numerals or watermarks; faces, figures or creatures other than the approved sprites; skull, tomb, burial, red or glowing-red eyes or horror imagery; interactive machinery, birds, Tick-Tock or hotspots (those are separate elements above the layers); anything that could be mistaken for an activity target; large bright areas that would breach the brightness rules.

**Intake checks (task 4.2c).** For each delivered file: WebP; exact size; alpha where required; decoded size and transfer size within the budget row; light direction and palette consistent with the neighbouring layers (visual check on the composite); and the review checklist of 5.3.5. A failed file goes back with the reason. Two revision rounds per layer group are in the estimate.

**Layer separation rules.** The Clockhouse (L1) is one file; its lit clock face, rim glow, window glow and tower lights are separate overlays (5.3.2). The bridge superstructure (L5) is painted without the extending sections and planks, which are sprites. Hub gears are separate sprites (or `Extrusion`) and are not painted into L2, L3 or L5. Where a painted layer shows a machine that must later "run", that machine is left out of the painting or painted as a still base with the moving part removed.

**Final art replacement.** If you later replace a layer, the same path, box and pixel size apply (REQ-R06-08), and the budget script re-checks it.

### 5.4 The Thornveil Conservatory (science, nature, observation)

**Concept and composition (superseded by T1, 5.4.1: the hub is now an outdoor garden; kept for history).** A symmetrical view down the nave of an enormous gothic glasshouse. Iron arches curve overhead and converge, vines and hanging plants fall from them, and a glass roof shows the moon. A central garden bed holds the dormant moonflower. Fountains, ponds and terrariums sit to the sides, statues wear moss. Silhouette language: **arches, ribs and curling vines**. Dominant material: glass, wrought iron, leaves, water.

**Palette and lighting.** `emerald`ᴾ, `conservatory green` (`realm-conservatory`), `lavender-muted`ᴾ, `silver-moon`ᴾ, `dusty-rose`ᴾ, `turquoise-glow`ᴾ. Key light: cool moonlight straight through the roof (two broad beams). Fill: turquoise glow from water and a soft pink warmth near blossoms. Rim: silver on iron ribs and glass edges.

| Layer | depth | Content                                                                               |
| ----- | ----- | ------------------------------------------------------------------------------------- |
| L0    | 0.02  | Night sky and moon seen through the roof glass                                        |
| L1    | 0.06  | Far end of the glasshouse: a round window, a fountain in haze                         |
| L2    | 0.12  | Iron ribs and arches receding, hanging planters                                       |
| L3    | 0.20  | Giant flowers, ponds, statues, terrarium shelves                                      |
| L4    | 0.30  | The garden bed, the keeper (Madame Wisteria Thorne) and Fennel, hotspots, butterflies |
| L5    | 0.50  | Two big iron arches with vines framing the view, a side fountain                      |
| L6    | 0.80  | Foreground leaves, big drooping blossoms, a watering can                              |
| L7    | 0     | Vignette and the moon beams                                                           |

_The layer contents above describe the superseded nave. The depths are unchanged; the implemented contents are in 5.4.1._

**3D elements.** Plants that unfold in stages (each plant has 3 states: closed, half, open, drawn as separate parts that scale and rotate). Flowers that open by rotating petal parts in 3D (6 petals each). Transparent glass domes as ellipse gradients with edge highlights (terrariums). Roots spreading through a cutaway of soil in the Moonflower close-up. Seeds that rise and split into sprouts. Water droplets as small ellipses falling 3 s. Butterflies at 3 depths (parallax speeds differ).

**Curiosities.**

| Object          | Position    | Reaction                                                          |
| --------------- | ----------- | ----------------------------------------------------------------- |
| Fern in a pot   | (400, 640)  | Fronds unfurl and curl back                                       |
| Butterfly       | (1000, 300) | Lands on the child's pointer area briefly, then flies on          |
| Fountain        | (1180, 560) | Water arcs higher for 3 s, rainbow-less sparkle                   |
| Mossy statue    | (320, 440)  | A flower blooms on its head, sleepy smile (stone face stays kind) |
| Hanging planter | (880, 190)  | Swings, drops 3 shining droplets                                  |

**Ambient and particles.** 8 pollen motes (`float`, 4 s), 3 butterflies (flap 2 s on a long drift), 5 hanging-plant sways (7 s), 3 water droplets, 2 beam breathings. About 28 animated. Lite: 3 motes, 1 butterfly.

**Restoration.**

| State                      | World                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 0                          | Plants droop, ponds dull, moonflower bud closed and grey, glass fogged slightly                                 |
| `grow-the-moonflower` done | The moonflower stands tall, still closed but glowing at the tip, roots lit under the soil                       |
| `perfect-habitat` done     | Creatures appear in the terrariums and ponds: a frog, small fish, a nesting bird (small gentle animations)      |
| `shadow-experiment` done   | A soft lamp lights the statue wall and its shadow dances slowly on the glass (one slow loop)                    |
| Finale                     | The moonflower blooms, the whole conservatory lights up, butterflies return in a spiral, the garden comes alive |
| 3                          | Fireflies of turquoise light rise from the pond, the glass fog fully clears                                     |

**Hotspots.** `grow-the-moonflower` (800, 650), the central bed. `perfect-habitat` (680, 420), the terrarium cluster. `shadow-experiment` (930, 430), a lamp and a statue. _T1: the positions are unchanged; each now sits on a named destination (the Ancient Seed Vault, the Whispering Pond and the Curious Plant Laboratory, see 5.4.1)._

**Transition: "The glasshouse doors open" (superseded by T1: replaced by the gate entrance in 5.4.1; kept for history).** From the dark veil, two iron-and-glass door leaves swing apart (flat panels, rotateY ±60° over 1.0 s, one-off), vines unfurl along the frame, and the nave appears behind them. Total 2.2 s. Still: doors already open, 0.4 s cross-fade.

**Finale (about 8 s).**

| t     | Beat                                                                                      |
| ----- | ----------------------------------------------------------------------------------------- |
| 0 s   | Camera glides toward the moonflower (zoom 1.0 → 1.15)                                     |
| 1 s   | The bud trembles gently then opens petal by petal. Caption: "The moonflower is blooming." |
| 3 s   | A ring of light spreads across the glass roof, lamps and ponds glow                       |
| 4.5 s | 12 butterflies rise in a slow spiral, pollen drifts down                                  |
| 6 s   | The keeper and Fennel look up and smile                                                   |
| 7.5 s | Caption: "Thank you, little scientist!" Settles to level 2                                |

**Audio.** Music: soft harp and celesta loop. Ambience: gentle water trickle, distant night insects (soft). Restored layer (provisional, only if it sounds clear when tested): a soft celesta shimmer. Flavour SFX: `realm.conservatory.water` (a soft droplet).

#### 5.4.1 Amendment T1: the outdoor garden and the gate entrance (approved 1 December 2026)

T1 replaces the 5.4 composition, the layer contents and the transition. The palette, curiosities, ambient budget, restoration order, finale, audio plan, activities (6.10 to 6.12) and characters (7.4) stay as approved.

**Composition.** An outdoor botanical garden at night around a grand Victorian glass conservatory. The glasshouse is the central landmark: a great glass dome with gold ribs and a lantern cupola, a glass hall with ornate iron arches and two pitched-roof wings, on an old stone plinth with a balustrade terrace and warm lamplit doors. Around it are twisted trees and roots, climbing ivy, oversized flowers, glowing mushrooms, ferns and unusual plants, old ivy-covered stone ruins, moonlight from the upper right and soft low fog. Stone paths lead from the front, around the seed vault, to the pond, the laboratory and the glasshouse doors. The gothic-fairytale direction holds: mysterious and lush, warm inside its darkness, never frightening.

**Palette.** The approved 9.5 Conservatory colours are used: `emerald` `#2E8F6A`, `lavender-muted` `#A99BC9` and `turquoise-glow` `#5FD3C4`, with the shared `silver-moon`, `glow-gold` and `dusty-rose`, `realm-conservatory` and the moss and lantern tokens. Realm-only decoration shades (night sky, stone, bark, deep water, iron, antique gold and others) live in `content/palette.ts` under the 3.13 rule, and the realm's hex scan test allows only these colours. Colour is decoration only and never carries meaning or text.

**Layers as built** (depths as in 5.4):

| Layer | depth | Content                                                                                                    |
| ----- | ----- | ---------------------------------------------------------------------------------------------------------- |
| L0    | 0.02  | Night sky, large moon on the upper right, stars, thin cloud                                                |
| L1    | 0.06  | Far forest of twisted trees in haze; the Grand Conservatory and its warm glow                              |
| L2    | 0.12  | Hedges, the balustrade terrace, two ivy-covered stone ruins, two lamp posts                                |
| L3    | 0.20  | Oversized blooms and bells, glowing mushrooms, ferns, midground leaves                                     |
| L4    | 0.30  | Paths, the three destinations, the keeper's spot (her watering can), the five curiosity sprites            |
| L5    | 0.50  | Two great twisted trees framing the view; the right one's branch arches over the top and holds the planter |
| L6    | 0.80  | Leaves, blossoms and mushrooms in the four corners only (kept clear of every hotspot)                      |
| L7    | 0     | Vignette as a CSS gradient                                                                                 |

Atmosphere: two fog bands (full detail only, cleared at level 3), up to 8 pollen motes, 3 butterflies (1 in lite), and turquoise fireflies from the pond at level 3. Still scene renders no loop.

**Activity destinations.** Physical structures built into L4; the shell's hotspot buttons sit on them and stay the only controls.

| Destination                  | Activity id           | Hotspot    | Structure                                                                                                     |
| ---------------------------- | --------------------- | ---------- | ------------------------------------------------------------------------------------------------------------- |
| The Ancient Seed Vault       | `grow-the-moonflower` | (800, 650) | A monumental knot of tree roots in front centre, a carved stone ring and a glowing seed chamber               |
| The Whispering Pond          | `perfect-habitat`     | (680, 420) | A moonlit pond on the left with oversized lily pads, reeds and glowing flowers; the great lily is the hotspot |
| The Curious Plant Laboratory | `shadow-experiment`   | (930, 430) | An iron-and-glass pavilion on the right: a workbench, specimen jars, flasks, a cloche and a brass lamp        |

The hit diameter is 132 and the close-up zoom 1.18. The keeper stands at (656, 630), on the left path between the pond and the vault, with her button 70 units above. The hotspots and the keeper's button pass `hotspotLayoutProblems`. The five curiosities keep their 5.4 positions and reactions. The hanging planter hangs from the L5 branch.

**Restoration in the garden** (the 5.4 order, as built so far): `grow-the-moonflower` done, the seed chamber glows brighter and the vault's roots light up. `perfect-habitat` done, a frog sits on a lily pad and two small fish swim at the surface. `shadow-experiment` done, the laboratory lamp is lit and a soft shadow sways slowly on its glass. Level 2 and up, the glasshouse and lamps glow. Level 3, turquoise fireflies rise from the pond and the fog clears. Final art for each state comes with its activity tasks (5.6 to 5.8).

**Entrance: the thorn gate.** A first-entry cinematic, about 9.9 s, drawn in SVG and HTML and moved by Framer Motion one-off beats (transform and opacity only; no WebGL). It plays over the real hub, which is mounted underneath from the start.

| t (s)     | Beat                                                                                                                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 – 0.5   | A completely black screen                                                                                                                                                                                   |
| 0.5 – 3.4 | A small, distant wrought-iron gate wrapped in thorn vines and ivy appears and travels towards the camera (scale 0.04 → 1), centred and symmetrical                                                          |
| 3.4 – 5.6 | The closed flower on the central medallion blooms: 23 layered petals in three rings open one after another around a golden-green heart, with a slow 48° turn (to 7.6 s), a soft glow and a few motes        |
| 5.5 – 6.8 | The thorn vines loosen and move aside; the bloomed flower gives one soft pulse of light                                                                                                                     |
| 6.0 – 7.6 | Both panels swing outwards (rotateY ±78°). From 6.1 s a black veil behind the gate lifts, so the real garden is seen through the opening; outside the gate the black surround stays until the camera passes |
| 7.6 – 9.4 | The camera travels through the gate (scale 1 → 8); the flower fades as it passes; a few petals and motes drift past the camera                                                                              |
| 9.4 – 9.9 | The cinematic fades over the hub; the shell's arrival camera settles as for every realm                                                                                                                     |

- **Repeat entries** play a shorter version from the vines loosening (about 4.4 s). **Still scene and reduced motion** show the opened gate with the garden behind it as a still image: 0.4 s fade, a 1 s hold and a 0.4 s fade (1.8 s), opacity only.
- **Skip** is a visible 44 px button outside the transition's `aria-hidden` layer; any key or press also skips. A polite live region reads one line per stage. The shell's entry cap is raised for this realm only to the cinematic plus 1 s (10.9 s), as for the Crypt (REQ-R13-08 precedent).
- **The flag.** `entranceSeen` for Thornveil is written only when a full cinematic plays to the end or is skipped, while it is still mounted. Leaving part-way writes nothing, and no timer or listener outlives the entrance.
- **Sound.** One soft `realm.reveal` cue as the gate opens; the opening is its visual counterpart.

#### 5.4.2 Phase 5 implementation notes (for your review, not yet approved)

These are the places where the Phase 5 build interprets or departs from the approved text. Each needs your decision at Checkpoint 5.

| Topic                         | Approved text                                                            | As built                                                                                                                                                         | Why                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Last finale caption           | "Thank you, little scientist!" at 7.5 s                                  | At 5 s                                                                                                                                                           | `FinaleLayer` keeps each caption at least 3 s inside its 8 s cap; the Athenaeum moved its 7 s caption to 5 s |
| Finale camera glide           | Zoom 1.0 → 1.15 toward the moonflower                                    | Not drawn                                                                                                                                                        | The shell gives a finale no camera control; adding it would change shared architecture                       |
| Shadow size tolerance         | "Size within one rail stop"                                              | The object must stand at the target's stop (`SIZE_TOLERANCE_STOPS = 0`)                                                                                          | Each neighbouring stop casts a clearly different size; ±1 would accept three of five stops at tier 1         |
| Shadow "not yet"              | "The outline stays dotted, caption 'Almost! Slide it a little closer.'"  | The shadow locks in by itself when it fits. A "Check the shadow" button gives the "Almost!" line (with the right direction) and counts a try for the hint ladder | Sliding is exploration, so moving alone never counts as a try                                                |
| Moonflower round 3 (light)    | Turn the mirror until the beam reaches the leaves                        | No "not yet" in this round; step 2 lights the turn that helps, step 3 shows a ghost beam on the leaves                                                           | Turning is exploration; there is no choice to get wrong                                                      |
| Habitat for water animals     | "pond" among the domes                                                   | The dome is named "Water" (badge: wave)                                                                                                                          | So that the seal and heron ("seal on ice or in water") are true, not "a seal in a pond"                      |
| Kind lines in Perfect Habitat | "Hmm, this isn't quite right for a fish. A fish needs water to breathe." | "Hmm, this isn't quite right." followed by the creature's own reason, e.g. "A fish needs water to breathe."                                                      | The single sentence is 15 words; the shared rule is 12 words per line                                        |
| Restored ambience layer       | `night-bloom-shimmer` only if the four 9.1 conditions hold               | Not generated or added                                                                                                                                           | The conditions need a listening test by you                                                                  |
| Second ambience layer         | `birdsong` and `water-gentle`                                            | Both generated and configured; only `birdsong` plays                                                                                                             | The approved one-bed decision (9.1)                                                                          |

**A shared fix.** `src/ui/FinaleLayer/FinaleLayer.tsx` now keeps `onDone` in a ref. Before, the shell passed a new `onDone` on every render and every announced caption re-rendered the shell, so the finale's timers kept restarting and, in a real browser, no finale ever reached its 8 s end without a key press (measured in headless Edge). This affected every realm's finale. The behaviour is otherwise unchanged; `FinaleLayer.test.tsx` covers it.

### 5.5 The Peculiar Atelier (creativity, invention, design)

**Concept and composition.** A high, slightly tilted view over an invention district. The upper half is sky filled with airships, floating islands and odd contraptions. The lower half is the inventor's workshop floor with tables, sketchbooks, paint jars, coils of pipe and a glass observatory dome behind. The composition is deliberately asymmetrical and diagonal. Silhouette language: **diagonals, balloons, spirals and mismatched shapes**. Dominant material: painted wood, copper, canvas, glass.

**Palette and lighting.** `smoky-violet`ᴾ, `copper-light`ᴾ, `dusty-rose`ᴾ, `paper-cream`ᴾ, `lantern-amber`. Key light: golden afternoon-lamp light from the right with a warm glow on the workbench. Fill: dusty purple. The Atelier is the lightest realm, still a night scene.

| Layer | depth | Content                                                               |
| ----- | ----- | --------------------------------------------------------------------- |
| L0    | 0.02  | Dusky purple sky, a low crescent, soft clouds                         |
| L1    | 0.06  | Floating islands, far airships                                        |
| L2    | 0.12  | The observatory dome, far towers, spiralling pipes                    |
| L3    | 0.20  | Mid airships, hanging signs, scaffolding                              |
| L4    | 0.30  | The workshop floor, workbench, Barnaby Fizzwick and Whistle, hotspots |
| L5    | 0.50  | Tool racks, coat stand, sketch-covered wall edge                      |
| L6    | 0.80  | Paint jars, rolled blueprints, gears at the bottom edge               |
| L7    | 0     | Vignette and warm lamp pool                                           |

**3D elements.** Rotating machines (3 contraptions, one turn per 60 s). Construction pieces as `Cuboid`s, rings and wheels (extruded). Pieces that snap together with a small settle (250 ms). An airship with moving parts (propeller 4 s per turn once running). Paint splashes as layered ellipses that float up. A self-assembling machine (8 parts that fly in on the finale).

**Curiosities.**

| Object           | Position    | Reaction                                                       |
| ---------------- | ----------- | -------------------------------------------------------------- |
| Weather vane     | (1180, 230) | Spins to a new direction, a small bird-shaped vane flaps       |
| Bell on a string | (400, 330)  | Swings and rings softly                                        |
| Sketchbook       | (1230, 640) | Flips pages that show doodles that wiggle                      |
| Paint jar        | (330, 700)  | A drop of colour rises as a floating blob and pops into glints |
| Balloon crate    | (1020, 720) | A small balloon floats up and away, a new one fills            |

**Ambient and particles.** 3 airships drifting (60 s, small), 4 floating islands bobbing (6 s), 8 colour motes, weather vane sway (6 s), propeller on one machine. About 30 animated. Lite: 1 airship, 3 motes.

**Restoration.**

| State                       | World                                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| 0                           | Muted purple, airships tethered and grey-canvas, machines half assembled, no lamp glow                    |
| `impossible-invention` done | The child's own invention (from their last build) floats above the workshop, as a small version that bobs |
| `peculiar-creature` done    | The child's creature (their last saved) peeks from a crate and waves                                      |
| `colour-alchemy` done       | The grey airship canvas and a mural wall take on the last colour mixed                                    |
| Finale                      | The Grand Inventorium activates: machines move, airships rise, workshop becomes a celebration             |
| 3                           | Confetti-like paper shapes drift (slow, soft) and the observatory dome opens its petals                   |

When a child has not saved anything yet (for example arrives at level 2 by replay after a reset of creations), a default friendly invention and creature appear instead.

**Hotspots.** `impossible-invention` (700, 640), the workbench. `peculiar-creature` (920, 600), a creature pod machine. `colour-alchemy` (810, 350), a shelf of colour bottles hung from a pipe.

**Transition: "The invention activates"** (PA1: now used for repeat entries only; the first entry plays "The Living Brushes", 5.5.1). On the dark veil, a small contraption in the centre (a bellows, a spinning wheel and a lever) shudders, its lever flips (0.5 s), and a rolling shutter lifts upward to reveal the workshop. The camera settles from 1.06. Total 1.9 s. Still: 0.4 s cross-fade.

**Finale (about 7.5 s).**

| t     | Beat                                                                                                            |
| ----- | --------------------------------------------------------------------------------------------------------------- |
| 0 s   | Camera lifts slightly                                                                                           |
| 1 s   | The Grand Inventorium machine shudders awake in the middle of the workshop. Caption: "Everything is waking up." |
| 2.5 s | 8 pieces fly in and assemble themselves with soft clicks                                                        |
| 4 s   | Airships rise on their tethers, propellers spin                                                                 |
| 5.5 s | Colourful shapes float up, the observatory dome opens                                                           |
| 6.5 s | Barnaby throws his hat in the air. Caption: "Thank you, little inventor!" Settles to level 2                    |

**Audio.** Music: a playful pizzicato and accordion loop, a little faster than the others. Ambience: gentle workshop clinks and a distant airship hum. Flavour SFX: `realm.atelier.snap` (a soft wooden click).

#### 5.5.1 Amendment PA1: the entrance "The Living Brushes" (direction approved 1 December 2026)

**Status.** The owner approved this direction, including the brush movement, lighting, paint behaviour and audio constraints. It becomes buildable only when the owner approves the complete Peculiar Atelier specification (this section, 5.5, 6.13 to 6.15, 7.5 and Phase 6 in `tasks.md`). The owner judges the tone at the first playable build. An educator review is required before release but does not block implementation (REQ-R19, recorded in `tasks.md`).

PA1 replaces the first-entry transition only. (The name PA1 avoids a clash with design principle P1 in section 1.) Everything else in 5.5 stays as approved.

**Tone.** 60% spooky mystery and 40% mischievous whimsy. Intriguingly spooky, never cute and never genuinely frightening. It must stay inside `child-safety.md` and the "warm inside its darkness" rule of the design system.

| Spooky mystery (about 60%)                                                                                                  | Mischievous whimsy (about 40%)                                          |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| The void stays black for longer. The brushes are only partly seen, by a thin `copper-light` rim on handles and bristle tips | One brush peeks back over its handle before it leaves                   |
| Brushes slip out of sight into the dark and return somewhere else                                                           | A brush flicks its bristles and a spatter lands where it stood          |
| Slow, heavy drips run down the black                                                                                        | Two brushes bump, shiver and scurry apart in opposite directions        |
| An echoed chuckle and dry scratches, at first with no visible source                                                        | The last brush gives a pleased little bristle shiver beside the doorway |
| A faint `smoky-violet` haze that the paint seems to rise out of                                                             | The strokes at the top of the doorway curl into a flourish              |

**Palette.** Only the approved 5.5 colours: `smoky-violet`, `copper-light`, `dusty-rose`, `paper-cream` and `lantern-amber`, on pure black (`#000000` for the void, so the first frame is completely black). The entrance folder gets the same stray-colour scan as the Crypt and Thornveil. Colour is decoration only and never carries meaning or text.

**The brushes.**

- **Cast.** 5 brushes in full detail and 3 in lite, in three shapes (long round, flat and fan) and varied lengths.
- **Shape.** Long, crooked handles with kinks, like old twigs, and `copper-light` ferrules. The bristles are unusually long and split into 5 to 7 strands that twitch on their own.
- **Forbidden.** No faces, eyes, mouths, teeth, claws, limbs, spikes or hooked silhouettes. The bristles never form a hand or fingers.
- **Motion.** They move like small, shy creatures:
  - Quick scurries of about a fifth of the artboard width, at most 500 units/s.
  - Sneaky pauses of 0.3 to 0.8 s, with the bristles twitching while the handle stays still.
  - Sudden turns of 90 to 180 degrees. Each turn takes at least 120 ms, so nothing snaps.
  - Short hops that leave a paint mark.
- **Disappearing.** A brush fades out over at least 300 ms into the haze at an edge. It returns only at an edge, never near the centre.
- **Size and position.**
  - Each brush is at most 30% of the screen height (at most 270 of the 900 artboard units).
  - Brush centres stay in an edge band outside the central safe area (x 500 to 1100, y 150 to 750).
  - Movement is sideways, diagonal or away from the viewer.
  - A brush's scale never grows by more than 10% during the cinematic, so no brush approaches the camera.
  - These limits are checked by a pure test over the timeline.
- **Drawing.** Each brush is an SVG group animated as at most three parts (handle, two bristle groups), using `transform` and `opacity` only.

**The paint.**

- **Brushwork.** Expressive brushwork from a small library of hand-authored SVG paths, never particles, dots or plain circles:
  - thick loaded strokes that taper at the tail
  - dry-brush edges with gaps between bristle strands
  - splatter fans
  - strokes that keep spreading after they land
  - slow drips that stretch, bead and run
- **How strokes appear.** The brushes stay at the edges and fling or drag the paint inward. The strokes land in the centre.
- **Splashes.** Each one grows over 150 to 300 ms, by `transform` on a mask or the shape and by `opacity`. None appears in a single frame.
- **Drips.** A drip stretches with `scaleY` from its top and beads with `translateY`, running over 1.5 to 3 s.
- **Brightness limit.** The painted area grows gradually. Nothing brightens the whole screen, there are no flashes, and no change is faster than about 0.3 Hz.
- **The doorway.**
  - About 8 to 10 strokes build a tall gothic-arched painted doorway in the central safe area.
  - The body is `dusty-rose` and `smoky-violet`, the frame strokes `copper-light`, and the inner edge `paper-cream`.
  - Its centre warms to `lantern-amber` from inside. That warm glow is the first hint of the kingdom.
- **Counts.** At most 40 animated elements at any moment in full detail (brushes 15, strokes 12, drips 8, doorway 5), and at most 20 in lite.

**Timeline (about 6.5 s, full detail).** `entranceTimeline.ts` is pure, as in the Crypt and Thornveil, so beats, limits and caption times are tested without a browser.

| t (s)     | Visual                                                                                                                                                                | Sound                                                                                                                             | Live-region line                          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 0 – 0.8   | Completely black. A faint `smoky-violet` haze breathes in. One set of bristle tips twitches at the lower-left edge, rim-lit in `copper-light`                         | A very soft dry scratch that fades in (no sudden start)                                                                           | "Something is moving in the dark…"        |
| 0.8 – 2.6 | Brushes arrive one at a time from the edges. They scurry, pause, twitch and turn. One slips into the dark and returns elsewhere; one peeks back; two bump and scatter | Dry bristle scratches, panned with each brush                                                                                     | "Paintbrushes! They are scurrying about." |
| 2.6 – 4.3 | The brushes fling paint. Splashes, spreading strokes and slow drips cover the black and gather into a doorway                                                         | A wet splash per visible splash, soft drips                                                                                       | "They are painting something…"            |
| 4.3 – 5.2 | The doorway is complete; its centre warms to `lantern-amber`. The last brush shivers beside it and slips away                                                         | The echoed chuckle at 4.3 s (its visual counterpart is the shiver). `realm.reveal` begins at 4.7 s, as the doorway glow brightens | "A magic painted door!"                   |
| 5.2 – 6.5 | The doorway opens onto the real workshop and the camera travels through it (scale 1 → about 7 around the doorway centre, ease-in-out); the layer fades over the hub   | The `realm.reveal` swell continues and ends at 6.5 s                                                                              | "Welcome to the Peculiar Atelier."        |

**The kingdom stays hidden.** The hub is mounted underneath from the start, as in T1, behind a fully opaque black layer. That layer gets a hole only in the doorway's shape, from 5.2 s. Until then no pixel of the hub is visible, and a test checks this.

**Entry rules.** These follow T1 and the Crypt.

- **First entry only.** The cinematic plays when `entranceSeen['peculiar-atelier']` is false. Every repeat entry plays the approved 1.9 s "The invention activates". There is no replay control, because REQ-R13-25 gives that to the Crypt only.
- **Still scene and reduced motion.** No brushes, paint or entrance sound: a 0.4 s opacity cross-fade into the workshop.
- **Lite.** The same timeline with 3 brushes and fewer strokes and drips.
- **Skip.**
  - A visible 44×44 px Skip button sits outside the transition's `aria-hidden` layer, with an accessible name and the global focus ring.
  - Any key or press also skips. Skipping ends the cinematic within one frame and shows the workshop, fully interactive, after a fade of at most 0.2 s.
- **The `entranceSeen` flag.** It is written only when the full cinematic plays to the end or is skipped while still mounted. Leaving part-way writes nothing. Still scene and reduced motion write nothing, as in T1.
- **Entry cap.** The shell's entry cap for this realm is the cinematic plus 1 s (7.5 s), by `entryMaxMs`, as for the Crypt and Thornveil. The child is never forced to wait.
- **Cleanup.**
  - Unmount, skip and end cancel every timer, frame callback, listener and scheduled sound cue, and a mount/unmount stress test checks it.
  - **Entrance audio stops at once (owner decision, 1 December 2026; implemented and tested 1 December 2026, see `tasks.md` "PA1 implementation notes").** Every entrance sound that is playing stops immediately, with no fade-out and no tail, when any of these happens:
    - the child presses Skip;
    - a key press or pointer press ends the cinematic;
    - the child leaves the kingdom (Back, the Atlas or any route change);
    - the entrance component unmounts for any other reason.

    Unmount also stops every sound after the cinematic plays to its natural end. So that normal play never cuts a sound short, the timeline schedules every cue to finish by 6.5 s. A test reads each cue's WAV duration and checks that its start time plus its duration is at most 6.5 s. The existing `reveal.wav` lasts 1.8 s (its generator recipe), so it starts at 4.7 s rather than 5.2 s and ends exactly at 6.5 s. The chuckle (at most 1.8 s from 4.3 s) ends by 6.1 s. The rule of at most two cues at once still holds. The five cues and their lengths, levels and safety limits are unchanged: at most 2 s each, peaks at or below the music level, attack of at least 20 ms, and the first cue fading in over at least 300 ms.

  - **The narrow stop capability.** The shared audio manager can only start a one-shot SFX today (`playSfx(event)`, with no way to stop it). The PA1 work adds one additive method to `src/core/audio/audioManager.ts`:
    - `playSfxHandle(event): SfxHandle`, where `SfxHandle` is `{ stop(): void }`. It plays exactly as `playSfx` does: the same cache, volume, mute checks and level limits. It returns a handle whose `stop()` calls Howler's `stop(soundId)` for that one playing instance only.
    - When SFX is muted it returns a handle whose `stop()` does nothing. Calling `stop()` twice, or after the sound has ended, is harmless.
    - The existing `playSfx` keeps its signature and behaviour unchanged. No other caller changes.
  - **Who uses it.** Only the Atelier entrance calls `playSfxHandle`. It keeps the handles of the cues it starts and calls `stop()` on all of them in its single cleanup path (skip, early end, unmount). Leaving the kingdom unmounts the entrance, so it takes the same path.
  - **Scope.** No other kingdom, the Opening or the Atlas uses the method, and their audio behaviour does not change. There is no per-channel volume control, no change to music or ambience handling, no wider audio refactor and no new dependency.
  - **Tests.** Howler is mocked and tracks which sound ids are playing.
    - **`audioManager` unit tests:**
      - `playSfxHandle` plays the same file at the same volume as `playSfx`.
      - `stop()` stops only that sound id. Another playing instance of the same event, and every other event, keep playing.
      - It returns an inert handle when SFX or global audio is muted.
      - A repeated or late `stop()` is harmless.
      - The existing `playSfx` tests pass unchanged.
    - **Entrance cleanup tests:** for each of Skip, a key press, a pointer press, leaving the kingdom by route change, and a plain unmount, start the cinematic and let cues begin at several points in the timeline (during the scratches, the splashes, the chuckle and the reveal). Then check that no entrance sound id is still playing and that no scheduled cue fires later.
    - **The existing mount/unmount stress test** also checks that no entrance sound is playing after each run.
    - **Isolation:**
      - A test confirms that no file outside `src/realms/PeculiarAtelier/` calls `playSfxHandle`.
      - The other kingdoms' existing audio tests pass unchanged.
  - **Protected-files check.** `audioManager.ts` is on the protected-files check, so the change will show up there and is approved by this decision. It is now implemented, with the tests above.

**Audio.** These are five cues on the SFX channel, named `SfxEvent`s in `soundCatalog.ts` (REQ-R07-03). Generated placeholders are added to `scripts/generate-placeholder-audio.mjs` and written only if missing. The music and ambience beds of 5.5 are unchanged.

| Event                     | File                            | Character                                                              |
| ------------------------- | ------------------------------- | ---------------------------------------------------------------------- |
| `realm.atelier.chuckle`   | `sfx/realm/atelier-chuckle.wav` | Temporary soft synthesised chuckle, about 0.8 s plus up to 1 s of echo |
| `realm.atelier.bristle`   | `sfx/realm/atelier-bristle.wav` | Dry, papery swish and scritch                                          |
| `realm.atelier.splash`    | `sfx/realm/atelier-splash.wav`  | Soft, thick, rounded wet splash                                        |
| `realm.atelier.drip`      | `sfx/realm/atelier-drip.wav`    | Small wet drip                                                         |
| `realm.reveal` (existing) | `sfx/realm/reveal.wav`          | The brief soft transition sound, reused                                |

- **The chuckle (owner decision).** The placeholder is a soft synthesised chuckle, for example a few short, warm, voiced tone bursts with a light echo. It must not imitate a realistic child's laugh. If the synthesiser cannot produce a chuckle that sounds natural, it stays a playful musical chuckle-like motif rather than a forced artificial voice. A recorded or licensed sound can replace it later at the same path.
- **Never.** Screaming, shrieks, distressed voices, heartbeats, creaking, scraping metal, reversed, pitched-down, whispered or distorted voices, silence followed by a sudden noise, or a steady drip rhythm that reads as ticking.
- **Levels.**
  - Every cue peaks at or below the realm music level.
  - The first cue fades in over at least 300 ms, and every cue has an attack of at least 20 ms.
  - At most two cues sound at once.
  - These levels are checked by the placeholder audio tests, and you check them by ear.
- **Audio is never needed.** Every sound has a visible counterpart and the live-region lines describe each beat. With all audio muted the entrance is complete.

**Child-safety check** (a review checklist at Checkpoint 6, plus the tests named above).

| Rule                                  | How PA1 meets it                                                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| No characters designed to frighten    | Brushes are objects with no face, limbs, teeth or claws. They behave shyly and playfully, and they never threaten or chase |
| No jump scares                        | The start fades in. Brushes enter small at the edges and never approach the camera. Splashes grow over at least 150 ms     |
| No flashes or fast brightness changes | The painted area grows gradually, with no change faster than about 0.3 Hz                                                  |
| No horror audio tropes                | The chuckle is soft and playful, there is no creaking and no silence before a noise, and peaks are at or below the music   |
| Usable without sound                  | Visual counterparts for every cue, and live-region lines                                                                   |
| The child stays in control            | Instant skip, the Still scene and reduced-motion fade, and the cinematic plays on the first entry only                     |

**Implementation limits.** CSS and SVG only, with Framer Motion for the one-off beats (design-system Spec 02 and 03 exceptions) and CSS keyframes for the twitch loops (2 to 8 s). Only `transform` and `opacity` are animated. No WebGL, no canvas and no new dependency. The entrance is part of the realm's lazy chunk and stays inside its 60 kB budget. Outside `src/realms/PeculiarAtelier/`, the entrance changes `soundCatalog.ts` and the placeholder audio script, as every realm's audio task does. It also adds the one `playSfxHandle` method to `src/core/audio/audioManager.ts`, with its tests (see Cleanup above). The new WAV files go under `public/audio/sfx/realm/`.

**Integrated with the real hub (Phase 6).** The temporary `RealmPlaceholder` host is gone. `AtelierEntrance` is now the `Transition` of `peculiarAtelierSpec.ts` and `ATELIER_ENTRY_MAX_MS` (7.5 s) its `entryMaxMs`, so the doorway opens onto the real workshop and the repeat entry's shutter lifts onto it. The entrance itself is unchanged.

#### 5.5.2 Phase 6 implementation notes (for your review, not yet approved)

These are the places where the Phase 6 build interprets or departs from the approved text of 5.5, 6.13 to 6.15 and 7.5. Each needs your decision at Checkpoint 6.

| Topic                             | Approved text                                                                       | As built                                                                                                                                                                                                                   | Why                                                                                                                  |
| --------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| "Strange Art District"            | Not defined anywhere in the specification                                           | Read as the L5 art edge of the workshop: a mural wall (grey until Colour Alchemy, then the last colour mixed), a wall of pinned sketches and an easel with a painting                                                      | You asked for it, but no section names or describes it. **Needs your definition**; it may be meant as more than this |
| Grand Inventorium                 | The finale machine "in the middle of the workshop"                                  | A copper machine behind Barnaby (`[data-grand-inventorium]`), still at levels 0 and 1, running from level 2 (gears turn once per 8 s, A1)                                                                                  | As specified; it also stays visibly running after the finale                                                         |
| Keeper position                   | Barnaby stands on the workshop floor (no coordinates given); first draft (520, 690) | `KEEPER_AT` (800, 610)                                                                                                                                                                                                     | The shared layout test keeps the keeper button in the central column (x 592 to 1008)                                 |
| Invention line                    | "It would love one more part."                                                      | "It would love another part."                                                                                                                                                                                              | The shared copy scan bans the phrase "one more"                                                                      |
| Creature "one more thing" line    | Asks for "one more thing"                                                           | "Just choose something here and it will be ready."                                                                                                                                                                         | Same scan                                                                                                            |
| Creature story line               | A 13-word line                                                                      | "Let's invent a new one, as peculiar as you like."                                                                                                                                                                         | The shared rule is 12 words per line                                                                                 |
| Alchemy "not yet"                 | One sentence                                                                        | Two lines: "What a lovely X!" then "Barnaby would love Y for the Z."                                                                                                                                                       | The child's colour is celebrated first, and each line stays within 12 words                                          |
| Colours beyond 6.15               | Primaries, secondaries, tints and shades                                            | Added peach, mint, lavender, Cloud grey, cocoa and six deep shades. Unlisted hue pairs mix to cocoa, so `mix` is total. Tier 3 has three-bottle recipes and one open round with any colour                                 | The mix table must be symmetric and total; there is no "wrong" mix, only a new colour                                |
| Creature colours                  | Not listed                                                                          | Lavender, pink, mint, light blue, peach, cream, orange, green                                                                                                                                                              | Soft colours from the same mixing set                                                                                |
| Last finale caption               | "Thank you, little inventor!" at 6.5 s                                              | At 5 s (the hat toss stays at 6.5 s)                                                                                                                                                                                       | `FinaleLayer` keeps each caption at least 3 s inside its 8 s cap, as in the Athenaeum and Thornveil                  |
| Finale camera lift                | "Camera lifts slightly" at 0 s                                                      | Not drawn                                                                                                                                                                                                                  | The shell gives a finale no camera control; adding it would change shared architecture                               |
| The child's last build and colour | Restoration shows "their last build" and "the last colour mixed"                    | Saved inventions and creatures come from `creations`. The last unsaved build and the last colour are kept in memory for the visit (`atelierSession.ts`); after a reload the hub uses the shelf, then the defaults (orange) | No progress-store change was approved; saved creations already round-trip through `mergeProgress`                    |
| Invention parts in a save         | Not specified                                                                       | `SavedInvention.parts` holds `"snap:part"` strings (at most 6). Unknown ids, or bare ids from an older save, are skipped or placed in the next free snap                                                                   | Fits the existing save shape and its limits, so no migration                                                         |
| Creature saving                   | "Save to shelf (cap 12)"                                                            | A creature is saved when it wakes up. The unfinished draft is kept in memory so a child can leave and come back                                                                                                            | There is no text input and no separate save step to miss                                                             |
| Second ambience layer             | `mechanical-whirrs` and `magic-sparkles`                                            | Both generated and configured; only `mechanical-whirrs` plays                                                                                                                                                              | The approved one-bed decision (9.1)                                                                                  |

### 5.6 The Hollow Hearth (feelings, empathy, kindness)

**Concept and composition.** An eye-level view down a cobbled village street at dusk. Houses lean in on both sides in forced perspective. The street opens into a square with a fountain, and a great mansion sits on a low hill beyond. Warm light spills from windows. The sky is hushed and moonlit. Silhouette language: **gabled roofs, chimneys and round lantern lights**. Dominant material: stone, painted timber, warm glass.

**Palette and lighting.** `dusk-blue`ᴾ, `smoky-violet`ᴾ, `burgundy`ᴾ, `glow-gold`ᴾ, `lantern-amber`. Key light: the lantern and window glows, which brighten as the village recovers. Fill: cool blue-violet from the sky. Rim: gold on roof edges. At level 0 only a few windows are lit.

| Layer | depth | Content                                                                      |
| ----- | ----- | ---------------------------------------------------------------------------- |
| L0    | 0.02  | Hushed moonlit sky with soft cloud bands                                     |
| L1    | 0.06  | The mansion on its hill, a clock face on its tower, haze                     |
| L2    | 0.12  | Far houses and chimneys, a small bridge over a stream                        |
| L3    | 0.20  | The village square, fountain, garden beds, a lit bakery front                |
| L4    | 0.30  | Cobbles, villagers, the lamplighter Tobias, hotspots                         |
| L5    | 0.50  | Near houses on both sides with windows, doors and shutters (some doors open) |
| L6    | 0.80  | Lamp posts and flower boxes at the screen edges                              |
| L7    | 0     | Vignette, a warm pool of light                                               |

**3D elements.** Houses as layered facades with window recesses (each window has an inner room layer 20 px behind the glass, showing a small lit scene). Opening doors (a flat panel rotating around its hinge, one-off, 0.6 s). A fireplace in the bakery with an animated flame (3 flame parts, 2.6 s). Floating lanterns (4, bobbing 8 s). Villagers that walk slowly along the street (3 villagers, 30 s per trip, at most).

**Curiosities.**

| Object            | Position    | Reaction                                                    |
| ----------------- | ----------- | ----------------------------------------------------------- |
| Fountain          | (1000, 620) | Water arcs, a coin glint shows, a tiny splash               |
| Window with a cat | (360, 380)  | The cat stretches in the warm light and purrs (visual only) |
| Garden gate       | (1220, 640) | Opens a hand's width and shows a flower patch that sways    |
| Mansion clock     | (800, 130)  | The hands move one tick (a soft wooden tone)                |
| Flower box        | (500, 700)  | Blossoms nod, a petal falls                                 |

**Ambient and particles.** 4 floating lanterns (8 s bob), window glows breathing (4 s, 6 windows), 3 chimney smoke wisps (`steam-rise`, 6 s), 6 dust motes in the lantern pool, fireplace flame, 3 walking villagers. About 32 animated. Lite: window glow on 3 windows, fireplace, 1 walking villager.

**Restoration.**

| State                        | World                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 0                            | Only 3 windows lit, lanterns dim, fountain dry, villagers standing apart, facing away                                           |
| `what-are-they-feeling` done | The bakery lights up and its door opens, Mabel waves from it                                                                    |
| `walk-in-their-shoes` done   | The two houses in the square light up, and their villagers sit together on the bench                                            |
| `kindness-choice` done       | The fountain flows again and a string of lanterns lights along the street                                                       |
| Finale                       | Villagers reconnect, lanterns light across the streets, the mansion windows glow, the village square becomes warm and welcoming |
| 3                            | Floating lanterns rise from the square into the sky, one by one, slowly                                                         |

**Hotspots.** `what-are-they-feeling` (700, 600), a villager on the square's edge. `walk-in-their-shoes` (920, 640), two houses with a path between them. `kindness-choice` (810, 380), the lamp post and notice board at the square's centre.

**Transition: "The awakening lanterns" (owner-approved, Phase 7).** Every entry, refresh and direct visit plays "The Awakening Lanterns", a 14 s maximum SVG, CSS and Framer Motion cinematic (revision 5, after the owner's visual review; it was 25 s): eight free-floating antique emerald and blue lanterns wake one by one along a winding cobbled lane, the fog parts, the mansion's windows light, its door opens and its green-blue light dissolves into this outdoor street, which then eases into its rose-and-amber identity. Skippable at once; Still scene is a 1.8 s static fade; `entranceSeen` is never read or written; the entry cap is 15 s for this realm only (HH1; it was 26 s). The full specification is `hollow-hearth-entrance-awakening-lanterns.md` (revision 4, with revision 5 in its §15); as-built notes are in `tasks.md`, "Phase 7 completion notes".

**Transition: "The lantern lights the street" (superseded by "The Awakening Lanterns", owner decision B3; kept for history).** On the dark veil, a single lantern held by Tobias glows in the centre, then swings forward and its light spreads outward along the street (a radial gradient expanding over 1.2 s), revealing the village in the pool of light. The camera settles. Total 2.0 s. Still: 0.4 s cross-fade with the lantern shown lit.

**Finale (about 8 s).**

| t     | Beat                                                                                       |
| ----- | ------------------------------------------------------------------------------------------ |
| 0 s   | Camera drifts toward the square                                                            |
| 1 s   | The villagers turn toward each other and walk in. Caption: "The village is talking again." |
| 3 s   | They gather in the square, Mabel hands round warm rolls, Wren and Ferris sit together      |
| 4.5 s | Lanterns light along every street, window by window                                        |
| 6 s   | The mansion windows glow, Dame Hester waves from her door                                  |
| 7.5 s | Caption: "Thank you, little friend!" Settles to level 2                                    |

**Audio.** Music: a warm piano and soft cello lullaby loop. Ambience: a gentle fire crackle and a distant stream. Flavour SFX: `realm.hearth.glow` (a warm soft chime).

---

## 6. The 18 activities

### 6.0 How each activity is written, and what they share

Every activity lists: objective, story, loop and exact actions, interactive objects, visual feedback, success, gentle retry, difficulty, accessibility, completion reward and how the environment responds.

Shared by all 18, so it is not repeated below:

- **Frame.** `ActivityFrame` (title, round dots, instruction, "Show me how", "Try a different one", "Exit"), the hint ladder (section 3.9), the tier model, the polite live region, `Escape` to exit, keyboard focus moves to the activity heading, no timers.
- **Rounds.** 4 or 5 rounds; default tiers are `[1,1,2,2,3]` for 5 rounds and `[1,1,2,3]` for 4. Each tier has at least 6 content items.
- **Correct by fit.** "Fits" means the game's own rule accepts the attempt. A non-fit gives `notYet()`: the piece glides back, a caption appears, the character gives one gentle line.
- **Demo.** "Show me how" plays a 3-step wordless demonstration (a glowing hand-shaped wisp moves between objects). Under reduced motion it becomes three numbered still frames.
- **Pieces.** Dragging or select-then-place for any movable piece. Pieces and slots are `<button>`s with names. Targets at least 44×44 CSS px.
- **Completion.** On the last round the shell calls `completeChallenge(realmId, id)`, plays the reward, applies the reveal and updates the lantern.
- **Replay.** A completed activity opens at tier 2 with fresh content and the same rules. Replays never change completion.

---

### 6.1 Lost Forest Paths — `lost-forest-paths` (Whispering Wilds)

- **Objective.** Pattern recognition and logical reasoning: continue repeating patterns, find the odd one out, match clues, find the missing item.
- **Story.** The forest has forgotten its paths. Salem says: "These stones know where they go. Can you help them remember?"
- **Loop and actions.** A broken stone path curves across the board with 4–7 slots, some filled. 3–5 loose stones lie on the moss. The child picks a stone (tap, Enter, or drag), then puts it in a gap. The stone settles with a soft thump and a gold rim. When every gap is filled the path segment glows and the round ends.
- **Puzzle kinds.**
  - Tier 1: repeat a 2-symbol pattern (mushroom, leaf, mushroom, leaf, \_), footprint match (drag the rabbit stone, duck stone or deer stone to its footprints), find the missing piece in a 3-item run.
  - Tier 2: patterns like AAB AAB \_, odd one out (a gap-shaped hollow at the path's side takes the stone that does not belong), shape-clue paths (slots show outlines: circle, triangle, square).
  - Tier 3: ABC ABC with two gaps, growing sizes (small, medium, large, small, medium, \_), two-attribute patterns (shape and symbol), odd-one-out by category.
- **Interactive objects.** Stone pieces (`Cuboid`s with a carved symbol on the face, a small tilt when held), path slots, Salem, a glowing "demo" wisp.
- **Visual feedback.** Fit: gold rim, soft glow runs along the path, a flower sprouts beside it, caption "That's the one!". Not yet: the stone glides back, the slot ripples gently, the caption "Almost! Let's look at the pattern again." Salem's tail swishes in thought.
- **Success.** All gaps in the round's path are filled with pieces that satisfy the rule.
- **Gentle retry.** Ladder as section 3.9. Step 2 glows the first gap and the repeating unit. Step 3: Salem points to the gap, two stones move off the board. Step 4: Salem nudges the right stone with his paw, the child taps the gap.
- **Difficulty.** As above. At most 3 gaps in any round. At most 5 loose stones.
- **Accessibility.** Each symbol is a shape plus a carved mark (never colour only). Slot names read "gap 2 of 5, after leaf, before leaf". Keyboard: Enter picks up, Arrows move between gaps, Enter places, Escape puts down. Pattern is also announced as text: "The pattern so far: mushroom, leaf, mushroom."
- **Reward and environment.** Each round lights one more stretch of the path. Final round: the whole path glows gold, roots shuffle aside, flowers bloom, a hidden grove fades in (restoration table, 5.1).

### 6.2 The Firefly Sequence — `firefly-sequence` (Whispering Wilds)

- **Objective.** Working memory and sequencing.
- **Story.** The fireflies used to light the way home. Salem: "Watch them dance, then show them you remember."
- **Loop and actions.** 3, 4 or 5 fireflies hover at different heights in a meadow close-up, each with its own small shape glyph (star, moon, leaf, drop, flower) and a pitch from the pentatonic set (`realm.note-1` to `realm.note-5`). **Watch:** they light one at a time, 1.0 s each with a 0.3 s gap, a golden thread of light joining each to the next, a number appearing beside it. **Your turn:** they dim; the child taps them in order. Each correct tap relights it, extends the thread and plays its note. Finishing the sequence restores a branch of the forest.
- **Interactive objects.** Fireflies (`Hotspot`s), the golden thread, a "Watch again" lantern (always available, unlimited), Salem.
- **Visual feedback.** Fit: firefly glows, thread grows. Complete: all fireflies flash gently together (once, soft), a branch above lights. Not yet: the tapped firefly gives a small soft ripple, the sequence replays from the start up to the miss (with the correct next firefly pulsing softly), and the child continues from that position. Nothing is lost.
- **Success.** The child taps the whole sequence in order.
- **Gentle retry.** The replay above counts as `notYet`. Step 2: the next firefly in order has a soft halo. Step 3: Salem points to it and one firefly the sequence does not use leaves the board. Step 4: "Let's do this one together" plays the rest of the sequence while the child taps once on each lit firefly (each tap is just accepted).
- **Difficulty.** Tier 1: 3 fireflies, sequences of 2–3. Tier 2: 4 fireflies, 3–4. Tier 3: 5 fireflies, 4–6. The sequence never lengthens inside a round. No time limit on answers. Cues last at least 0.9 s.
- **Accessibility.** Each cue has shape, number and light (never light alone). Keyboard: Tab through fireflies, Enter to choose. Live region lists the watch phase ("Firefly 1: star") and each answer. Reduced motion: lights change by opacity only; the thread appears by opacity. No flashing: each cue is one soft fade at about 1 Hz.
- **Reward and environment.** Each completed round: one canopy branch lights (a small static glow). Final round: fireflies settle into the trees as soft permanent glints.

### 6.3 The Ancient Tree's Riddles — `ancient-tree-riddles` (Whispering Wilds)

- **Objective.** Deductive reasoning with attributes and categories.
- **Story.** The Whispering Tree can speak only in pictures. "It wants something special. Look closely at what the forest has."
- **Loop and actions.** On the tree's trunk a carved panel shows 1 to 3 clue chips (a picture and a few words). Six forest objects lie on the moss. The child taps an object to **examine** it: it lifts and turns, and small glyph chips appear under it showing what it is ("round ●✓", "green ●✓", "has wings ○–"). The child can examine as many as they like. When one fits, they **offer** it to the tree (drag to the roots, or Enter on "Offer to the tree"). A right offering lights one of 4 carved symbols on the trunk ring.
- **Riddle kinds.** Tier 1: one clue (round, has wings, red). Tier 2: two clues ("round and green"). Tier 3: negation ("round, not a ball"), same group ("belongs with the acorn"), missing object (three of a set are on the moss; find the one that completes it), shape-sequence ("what comes next in circle, square, circle, square").
- **Interactive objects.** Clue chips, forest objects (acorn, apple, leaf, feather, bell, pond lily, pebble, ball, toadstool, mushroom, snail shell and more, drawn from a content list of at least 18 with attributes), the trunk ring, Salem.
- **Visual feedback.** Offering a fitting object: it floats to the trunk, dissolves into light and a symbol glows. Not fitting: the object glides back with a line naming what it has ("This one is round, and it is a ball. The clue says not a ball."), and its chips stay visible. Examined objects keep a soft "looked at" corner mark.
- **Success.** The offered object satisfies every clue.
- **Gentle retry.** Step 2: the chip of the clue that matters pulses. Step 3: Salem sniffs toward the answer and two non-matching objects fade out. Step 4: Salem nudges the object, the child offers it.
- **Difficulty.** As above. At most 6 objects in play. At least 6 riddles per tier.
- **Accessibility.** Chips use a shape per attribute (tick-circle for "has", dash-circle for "does not have"), never colour only. Objects have names in `aria-label`. Keyboard: Tab among objects, Enter to examine, then "Offer" button. Live region reads the chips for the examined object.
- **Reward and environment.** Each round lights one symbol on the trunk ring. At the end, the ring of symbols glows and the carved symbols climb the trunk (restoration table, 5.1).

---

### 6.4 The Letter Hunt — `letter-hunt` (Midnight Athenaeum)

- **Objective.** Letter recognition, letter-sound awareness and vocabulary.
- **Story.** A wind scattered the letters. Professor Quill: "Each book has a missing letter. Can you find where it belongs?"
- **Loop and actions.** An enchanted book opens on a lectern. Its left page shows an illustration (a cat) and the word with a gap (`C _ T`). Alphabet blocks float up around it, 3 to 6 of them, gently bobbing in place. The child picks a block and puts it in the gap. A fitting block clicks in and the letters light one after another. The book then releases a small version of the object (a tiny cat made of golden dust) that floats to the shelf.
- **Interactive objects.** The book, the gap, alphabet blocks (3D cubes showing the capital with a small lowercase beneath), Quill.
- **Visual feedback.** Fit: block locks with a brass click, word letters light left to right, the object appears. Not yet: the block floats back, the gap pulses softly, the caption "Look at the picture. What does it start with?".
- **Success.** The word is complete and spelled correctly.
- **Gentle retry.** Step 2: the gap and the picture glow. Step 3: Quill points to the right block and two others drift off. Step 4: Quill places it with the child's tap.
- **Difficulty.** Tier 1: three-letter words with one missing middle letter (CAT, DOG, SUN, HAT, PIG, BED, CUP, BUS), 3 blocks. Tier 2: four-letter words with one gap (MOON, BOOK, STAR, TREE, DUCK, KITE), 4 blocks. Tier 3: five- and six-letter words with one or two gaps (APPLE, TIGER, PLANE, CLOUD, HOUSE, GARDEN), up to 6 blocks. Look-alike pairs (b/d, p/q, m/w) never appear together in one option set at tiers 1–2.
- **Accessibility.** A clear rounded face at least 48 px. Blocks are labelled "Letter T". The picture is always shown, so the word is never the only clue. Keyboard as the shared placement model.
- **Reward and environment.** Each round, a book jumps from the lectern onto the shelf and glows. After the last round, the shelves refill and a magic door opens a hand's width (restoration, 5.2).

### 6.5 Words Come Alive — `words-come-alive` (Midnight Athenaeum)

- **Objective.** Word reading and word-to-meaning association.
- **Story.** The words are sleepy. "Wake each word up by showing it its picture."
- **Loop and actions.** A glowing word floats on a ribbon above the reading desk (STAR). 3 to 5 small illustrated objects sit in glass cases on the desk. The child drags the word ribbon to an illustration (or picks the ribbon, then the illustration). If they match, the letters peel off the ribbon, circle the object and the object comes alive as a little 3D-style animated thing (the star spins and shines, the boat floats in a bowl of water, the flower opens).
- **Interactive objects.** The ribbon (a `DragPiece`), illustration cases (`DropSlot`s), Quill.
- **Visual feedback.** Fit: letters swirl round the object, it comes alive, caption "STAR! It's shining!". Not yet: the case glows softly "not me" (a gentle sway), the ribbon returns, caption "That one's not ready to wake. Look at the first letter."
- **Success.** The word is placed on the picture it names.
- **Gentle retry.** Step 2: the word's first letter glows and the picture beginning with it brightens. Step 3: Quill points and two pictures fade. Step 4: together.
- **Difficulty.** Tier 1: 4-letter words with very different pictures (STAR, BOAT, MOON, TREE). Tier 2: four options in one theme (animals) and 4–5-letter words (FROG, SWAN, HORSE, SHEEP). Tier 3: five options including near-spellings and category neighbours (FLOWER, CASTLE, DRAGON, MARKET, BRIDGE).
- **Accessibility.** The word is real text. Illustrations carry `aria-label`s so a screen reader can name them. The mapping is also shown as the final caption. The reading level stays within the word being worked on.
- **Reward and environment.** The alive objects join a row of glowing creatures above the desk (restoration, 5.2).

### 6.6 The Broken Storybook — `broken-storybook` (Midnight Athenaeum)

- **Objective.** Story sequencing and cause and effect.
- **Story.** The giant storybook has lost its pages. Quill: "Let's put the story back together."
- **Loop and actions.** The storybook shows 3 or 4 empty numbered page-slots. Loose pages lie scattered, each a small picture. The child taps a page to look at it more closely (it lifts and a one-line caption shows). They put pages into slots 1, 2, 3 (and 4). When all slots are full the book **reads** the story: pages turn one at a time and each picture animates for about 1.5 s. If the story flows, the book plays the whole thing and glows. If a page does not fit, the book stops at the first page that does not fit, with a soft sparkle on it, and pages from there on return to the pile so the child tries again from that spot.
- **Interactive objects.** Page pieces, numbered slots, the "Read it" lantern (also happens on filling the last slot), Quill.
- **Visual feedback.** Complete: the pages turn, pictures animate (a seed sprouts, a mouse opens a door), the book glows. Partly right: the correct early pages stay put, the rest slide back.
- **Success.** The panels are in an order the story data accepts (one authored order per story; a few stories accept two).
- **Gentle retry.** Step 2: the first slot that does not fit glows. Step 3: Quill points at the next correct page, and pages already right lock in place. Step 4: together (Quill lays the pages, the child taps "Read it").
- **Difficulty.** Tier 1: 3 panels, strongly causal (seed, sprout, flower). Tier 2: 4 panels (key, door, treasure, smile). Tier 3: 4 panels with less obvious order (bake: mix, bake, cool, eat; rain: clouds, rain, puddle, rainbow; bedtime: bath, pyjamas, story, sleep). At least 6 stories per tier. Panels are composed from shared sprite parts, so the art cost stays low.
- **Accessibility.** Each panel has a text description. The order of slots is announced as the child fills them. The reading phase uses captions. Keyboard: same shared placement model.
- **Reward and environment.** The finished story plays inside the book; the giant storybook's pages lift (restoration, 5.2).

---

### 6.7 Repair the Gears — `repair-the-gears` (Clockwork Crypt)

- **Objective.** Counting, comparing and simple addition and subtraction within 20, using objects before numerals.
- **Story.** The machines have stopped. Tick-Tock: "We only need the right gears to make it hum again."
- **Loop and actions.** A stopped machine has a row of round sockets. Some hold small gears already. A rack beside it holds loose gears, each a different size and carved with a numeral at tiers 2 and 3: a "1" gear fills one socket, a "2" gear spans two sockets, and so on. The child picks a gear and puts it in the empty gap. A gear that is the right size drops in and clicks; one that is too big or too small hovers over the gap and floats back. Tier 3 gaps need two gears in a row.
- **Interactive objects.** Loose gears (`Extrusion` discs with teeth), sockets, the machine, a tally plate ("needs 5") showing hollow gear outlines at tiers 1–2, Tick-Tock.
- **Visual feedback.** Fit: the gear drops in, its teeth mesh, a small lamp lights on the machine, a soft "clack". Not yet: the gear hovers, sizes visibly differ from the gap, caption "Close! Count the empty sockets."
- **Success.** All sockets in the machine are filled exactly.
- **Gentle retry.** Step 2: the empty sockets pulse and are counted by a gentle highlight (1, 2, 3). Step 3: Tick-Tock points to the right gear and two others slide away. Step 4: together.
- **Difficulty.** Tier 1: up to 5 sockets, a single gear fills the gap (counting, "how many more"). Tier 2: up to 10, one gear with numerals. Tier 3: up to 20 total, the gap needs two gears (any pair that sums to the gap works, for example 7 = 4+3 = 5+2). At least 6 machines per tier.
- **Accessibility.** Gears show their numeral, their socket count as dots and a size shape. Sockets are announced ("gap of 2 sockets"). Keyboard as the shared model.
- **Reward and environment.** The machine runs: its gears turn (80 s per turn in the hub, 8 s per turn in the close-up while it runs), its lamp lights (restoration, 5.3).

### 6.8 The Number Bridge — `number-bridge` (Clockwork Crypt)

- **Objective.** Number sequences: counting forward and backward, skip counting, ordering.
- **Story.** The bridge has lost planks. Tick-Tock: "Every plank has its number. Let's count our way across."
- **Loop and actions.** A bridge spans a gap with 6 to 8 plank frames in a row. Some planks are carved with numbers. Blank frames are empty. A rack holds 3 to 5 numbered planks. The child picks a plank and fits it in a blank frame. A right plank locks in and the bridge visibly extends. After the last plank, Tick-Tock walks across.
- **Interactive objects.** Planks (`Cuboid`s), frames, the rack, the number line under the bridge (dots between planks), Tick-Tock.
- **Visual feedback.** Fit: plank locks, a brass click, the bridge extends one section, the number glows. Not yet: the plank wobbles slightly and returns, caption "Nearly! What number comes after 3?".
- **Success.** Every blank frame holds a plank that continues the sequence.
- **Gentle retry.** Step 2: small jump arcs show the step size between planks (+1, +2, +5). Step 3: Tick-Tock points to the frame and two planks leave the rack. Step 4: together.
- **Difficulty.** Tier 1: 1 to 10, forward, one gap (1,2,_,4), then backward (5,4,_,2). Tier 2: skip counting (2,4,_,8 and 5,10,_,20; backward from 12). Tier 3: two or three gaps, starts that are not 1 (7,8,_,10,_), backward skip counting (20,18,_,14), crossing tens (18,19,_,21). At least 6 bridges per tier.
- **Accessibility.** Numbers are digits with small dot groups beneath at tiers 1–2. Frames announce "plank 3 of 7, empty, after 2". Keyboard as the shared model.
- **Reward and environment.** The bridge extends one section per round. At the end, a moving platform starts to carry Tick-Tock across (restoration, 5.3).

### 6.9 The Balancing Machine — `balancing-machine` (Clockwork Crypt)

- **Objective.** Comparing quantities (more, fewer, the same), early addition and subtraction, and the idea of balance.
- **Story.** The great scale has lost its balance. Tick-Tock: "When both sides are equal, it will rest."
- **Loop and actions.** A brass balance with two pans and a beam. Items sit on the left pan. A tray holds loose items. The child adds items to the right pan (or moves them back) until the beam is level. The beam tilts at once and smoothly with each change, in proportion to the difference (at most 14°). When level, a lamp lights and a "level" glyph (a straight line) appears.
- **Interactive objects.** The pans, loose items (identical cogs at tier 1, numbered weights at tiers 2 and 3), the beam, the lamp, Tick-Tock.
- **Visual feedback.** Each change: the beam eases to its new angle in 0.4 s. Level: the lamp lights, "Level!" appears with the glyph, a soft chime. There is no "fail" display. Unlimited adjusting.
- **Success.** Both pans hold equal totals. The round completes after a short 0.8 s celebration during which input is paused.
- **Gentle retry.** Because adjusting is free, `notYet()` is raised on every third move that does not bring the pans closer. Step 2: a soft ghost arrow shows which pan is heavier. Step 3: Tick-Tock points to the lighter pan, and one extra item leaves the tray. Step 4: together.
- **Difficulty.** Tier 1: equal-size cogs, up to 5 per side. Tier 2: weights 1, 2, 3 and 5 (written on them) against one weight, any combination counts (5 = 2+3 = 1+1+3). Tier 3: both pans start loaded (left 4+3, right 5) and the child adds or removes to level, totals up to 20. At least 6 setups per tier.
- **Accessibility.** The tilt also shows as text ("The left side is heavier"). The level state has a shape and a caption. Weights carry numerals. Keyboard as the shared model, plus "Take it back" on each item.
- **Reward and environment.** The pendulum starts and the clock face rim lights (restoration, 5.3).

---

### 6.10 Grow the Moonflower — `grow-the-moonflower` (Thornveil Conservatory)

- **Objective.** What plants need to grow (soil, water, light), through cause and effect and by diagnosing what is missing.
- **Story.** The moonflower sleeps as a seed. The keeper: "Let's find out what it needs."
- **Loop and actions.** The close-up shows a bed in cutaway (soil, roots visible) and a seed. **Round 1, soil:** choose among 3–5 grounds (rich dark soil, sand, pebbles, wet mud, ...) placed under the seed; it sprouts in the suitable soil, and in a poor one the roots wander and a small "hmm" icon shows with the caption "It's not happy here. Let's try another." (the item is simply removed). **Round 2, water:** a watering can with 3 amounts (a sprinkle, a cup, a big splash). **Round 3, light:** the child turns a moonlight mirror to bring a moonbeam onto the leaves; the plant visibly leans toward the light. **Round 4, care check:** three icons (soil, water, light) show lit or dim; one is dim; the child restores the one the flower is missing, and the bud opens a little.
- **Interactive objects.** The seed and plant (5 growth states), soil choices, watering can, moon mirror, three need-icons, the keeper and Fennel.
- **Visual feedback.** Each fitting choice changes the plant visibly (sprout, taller, greener, a glowing bud). An unsuitable choice produces a visible, kind reaction (leaves tilt, droop slightly) and recovers once corrected. No plant ever dies.
- **Success.** All four rounds are finished and the plant has reached the bud stage.
- **Gentle retry.** Step 2: the need-icon that matters pulses. Step 3: Fennel points and two choices leave. Step 4: together.
- **Difficulty.** Tier 1: options differ greatly. Tier 2: one plausible near-fit among them (a cup vs a splash). Tier 3: the round-4 need is subtle (a half-lit light-icon). At least 6 sets per tier.
- **Accessibility.** Plant state is announced ("The moonflower has two leaves and is leaning toward the light"). Needs use droplet, sun-moon and soil-heap glyphs with words. Mirror: arrow keys turn it in 5 steps.
- **Reward and environment.** The plant grows each round. After the last, the moonflower stands tall, still closed but glowing (restoration, 5.4). It blooms fully in the finale.

### 6.11 The Perfect Habitat — `perfect-habitat` (Thornveil Conservatory)

- **Objective.** Matching animals to habitats and understanding why they live there.
- **Story.** Animals are hiding among the leaves. The keeper: "Each creature has a place that suits it."
- **Loop and actions.** Three or four domed habitats stand in a row (pond, treetop, meadow, snowy ice, sandy dune, burrow). Rustling leaves hide the animals. The child taps a rustling leaf and an animal appears on a stepping stone, with a small name label. They put it in a habitat. In a fitting habitat it settles in and shows its behaviour (fish swim, a bird builds a nest, a frog hops to the pond's edge, a penguin slides). In another habitat, the animal looks around, then steps back onto the stone ("Hmm, this isn't quite right for a fish. A fish needs water to breathe.") and the child tries another dome.
- **Interactive objects.** Rustling leaves, animals, habitat domes, the keeper.
- **Visual feedback.** A habitat that suits glows warmly and the animal animates. The habitat environment responds (water ripples, snow sparkles). A habitat that does not suit gives a kind one-line reason and the animal returns.
- **Success.** All animals in the round are in a habitat that suits them. Animals with several suitable habitats accept any of them.
- **Gentle retry.** Step 2: the suitable habitats pulse softly. Step 3: Fennel points and one unsuitable dome closes. Step 4: together.
- **Difficulty.** Tier 1: 2 animals, clear fits (fish, bird, frog, polar bear, penguin). Tier 2: 3 animals (bee, rabbit, duck, owl, camel). Tier 3: 4 animals with more than one fit (seal on ice or in water, frog by pond or in meadow, squirrel, heron, ant). At least 6 animal sets per tier. Facts are simple and true, checked by an educator.
- **Accessibility.** Animals and habitats have names and each habitat has a shape-coded badge. Keyboard as the shared model. The reasons appear as captions.
- **Reward and environment.** Each round's animals stay in their domes. After the last round the terrariums and pond hold living creatures (restoration, 5.4).

### 6.12 The Shadow Experiment — `shadow-experiment` (Thornveil Conservatory)

- **Objective.** Observing how light, position and distance shape shadows.
- **Story.** The statue wall has lost its shadows. The keeper: "Shadows are shy. Let's see what makes them grow."
- **Loop and actions.** A lamp stands at one end of a rail, a linen wall at the other, an object on the rail between them. The shadow on the wall is drawn live. The child slides the object along the rail (5 stops) and, at higher tiers, changes the lamp's height (3 notches) or turns the object (4 turns of 90°) or picks another object from a shelf. A dotted outline on the wall shows the target shadow size, shape or place. When the shadow fills the outline, it locks in.
- **Interactive objects.** The lamp (3 notches), the object on its rail, the shelf of objects (star, tree, bird, teapot, hat), the dotted target, the notebook, the keeper and Fennel.
- **Visual feedback.** Shadow geometry follows a simple model: closer to the lamp makes a bigger, softer shadow; closer to the wall makes a smaller, sharper one; a higher lamp makes a shorter shadow; a lower lamp makes a longer one that leans away. Fit: the outline fills with gold, a soft chime, and the notebook gains a small picture of what happened ("closer to the light, a bigger shadow"). Not yet: the outline stays dotted, caption "Almost! Slide it a little closer."
- **Success.** The shadow covers the target within a stated tolerance (size within one rail stop, shape matching the target silhouette).
- **Gentle retry.** Step 2: arrows show which way to slide. Step 3: a ghost of the object appears at the right spot. Step 4: Fennel nudges it into place.
- **Difficulty.** Tier 1: match size by sliding. Tier 2: match shape by choosing and turning the object. Tier 3: move the lamp and the object to place a shadow on a target spot (for example, on the flower). At least 6 targets per tier.
- **Accessibility.** The outline is dotted (a shape cue, not colour only). Keyboard: Arrow keys move the object by stops, `L` or buttons change the lamp notch. The live region reports "The shadow is bigger than the outline." Reduced motion: the object snaps between stops (no gliding).
- **Reward and environment.** A soft lamp lights the statue wall and a shadow dances across the glass for one slow loop (restoration, 5.4).

---

### 6.13 The Impossible Invention — `impossible-invention` (Peculiar Atelier)

- **Objective.** Open-ended design, combining parts and predicting what they might do. There is no single answer.
- **Story.** The inventor has lost his spark. Barnaby: "I can't think of a single idea. Could you make something I've never seen?"
- **Loop and actions.** On the workbench stands a base (a basket, a barrel or a body, chosen first) on a turntable. A tray holds nine components: wings, wheels, propellers, balloons, gears, springs, rockets, baskets and magic crystals. Each round gives a playful prompt that the child may follow or ignore ("Make something that could cross the sky."). The child puts parts on the base's snap points (top, bottom, left, right, front, back). Parts click on with a small settle. Pressing the lever **activates** the invention: it moves in a way that comes from its parts. The child can turn the turntable (drag or arrow keys) to see it from every side.
- **Behaviour rules (all combinations accepted).** Each part contributes verbs: wings flutter up, wheels roll, propellers spin and lift, balloons float, gears wiggle and tick, springs bounce, rockets zoom with a sparkle trail, baskets carry a passenger (a tiny friendly creature), crystals glow and change the light. The preview combines the verbs of the attached parts (up to 6 at once) into one 3-second motion. Two parts that "disagree" (wheels and balloon) produce a funny, harmless wobble, never an error.
- **Interactive objects.** Base, turntable, 9 components, snap points, the lever, Barnaby, Whistle.
- **Visual feedback.** Parts settle with a tiny bounce. On activation, the invention performs, the inventor reacts with a different warm line chosen from what it did ("It flies and bounces at the same time!"). Never a score or grade.
- **Success.** The child has built an invention with at least the required number of parts (tier 1: 2, tier 2: 3, tier 3: 4) and activated it. Every combination is valid.
- **Gentle retry.** If the lever is pulled early, Barnaby says "It would love one more part." and one snap point glows (`notYet`). Ladder: step 2 glows an empty snap point, step 3 Whistle brings a part to the tray's front, step 4 Whistle attaches a part and the child pulls the lever.
- **Difficulty.** Prompts get more open from tier 1 to 3. The component list stays at 9. Content: at least 6 prompts per tier.
- **Accessibility.** Parts and snap points are labelled buttons. The activation is described in text ("Your invention flaps its wings and bounces."). Reduced motion: the preview shows three still frames and the caption. Turning is by arrow keys.
- **Reward and environment.** The child's own invention floats above the workshop as a small bobbing version (restoration, 5.5). The invention can be saved to the shelf (up to 12).

### 6.14 Design a Peculiar Creature — `peculiar-creature` (Peculiar Atelier)

- **Objective.** Creative character design and choosing attributes to express an idea.
- **Story.** Strange creatures used to wander the Atelier. Barnaby: "Let's invent a new one. It can be as peculiar as you like."
- **Loop and actions.** One creature is built over four rounds. **Round 1:** choose a body shape (6) and eyes (6). **Round 2:** add ears (5), wings (5) and a tail (5), or leave any out. **Round 3:** choose a colour (8 named colours, each with a pattern) and a decoration (hat, bow-tie, flower crown, scarf, lantern). **Round 4:** choose a name from 12 friendly names, then press "Wake it up!". The creature stretches, blinks and responds: it follows the pointer with its eyes, wiggles ears and tail, flaps wings, giggles when poked, and spins when its name is tapped. It can be saved to a shelf of 12.
- **Interactive objects.** Feature carousels, the creature on a stand, the shelf, Barnaby and Whistle.
- **Visual feedback.** Each feature appears with a small pop (scale 0.8 to 1, 200 ms). Barnaby reacts to unusual choices ("Three eyes! Marvellous!"). All features are friendly shapes (no fangs, claws, scary eyes).
- **Success.** The four rounds are completed and the creature wakes. Any combination is valid.
- **Gentle retry.** There is nothing to fail. If the child leaves a round blank, Barnaby says "Just one more thing and it will be ready." and the next carousel glows. Ladder: step 2 glows the carousel, step 3 Whistle brings a suggestion, step 4 Whistle picks one for the child to accept.
- **Difficulty.** Tiers change only the number of features offered per carousel (tier 1: 3, tier 2: 4, tier 3: all). It is an expressive game, so variety is the point.
- **Accessibility.** Colours have names and a pattern (spots, stripes, stars, waves). Carousels use arrow keys with a live region ("Eyes: three"). Description updates live ("A tall purple creature with three eyes, butterfly wings and a fluffy tail").
- **Reward and environment.** The saved creature peeks from a crate in the workshop (restoration, 5.5). Saved creatures stay on the shelf and in `creations`.

### 6.15 The Colour Alchemy — `colour-alchemy` (Peculiar Atelier)

- **Objective.** Colour mixing and cause and effect with visual experimentation.
- **Story.** The machines have gone grey. Barnaby: "Colours are made by blending. Let's mix some magic."
- **Loop and actions.** A shelf of five bottles: Ruby (red), Sunbeam (yellow), Sapphire (blue), Moonmilk (white) and Midnight (dark). Two empty flasks sit in front, then a mixing glass. The child picks a first bottle and a second (tap or drag into the mixing glass). The mix swirls for about 2 s and fills with the result, shown with its name and pattern ("Orange: Ruby and Sunbeam"). The child then **paints**: they pick a part of a grey object (a balloon, a wing, a wheel, the mural wall) and the colour flows onto it. The object changes appearance, and the machine hums into life.
- **Mixing model.** Symmetric table: Red+Yellow = orange, Yellow+Blue = green, Red+Blue = purple, Red+White = pink, Blue+White = light blue, Yellow+White = cream, any colour+Midnight = a deeper shade of that colour, a colour with itself = itself. Content colours live in the realm's `content/colours.ts` (names, patterns, art values), not in the global tokens.
- **Interactive objects.** Bottles, flasks, mixing glass, name plate, paintable parts, the grey object, Barnaby and Whistle.
- **Visual feedback.** Swirl, name plate, paint flowing on, the object gaining colour and a little motion. Mixed colours are always shown with name and pattern in addition to colour.
- **Success.** The requested colour is painted onto the requested part (rounds that ask for a colour), or any colour is painted (open rounds). The child may paint any colour at any time. A different colour from the request earns "What a lovely [pink]! Barnaby would love [green] for the balloon, if you'd like to mix it." and counts as `notYet`.
- **Gentle retry.** Step 2: the two bottles that make the requested colour glow. Step 3: Whistle points to them and the other three bottles dim. Step 4: Whistle pours, the child paints.
- **Difficulty.** Tier 1: primaries to secondaries (make green, orange, purple). Tier 2: tints (pink, light blue, cream). Tier 3: tints and shades ("a darker orange"), plus an open round ("mix any two and paint something").
- **Accessibility.** Names and patterns on every colour. Bottle labels. No red/green-only cues. The swirl is slow and has no flash. Keyboard: Tab among bottles, Enter to add, Enter on the paintable part to paint.
- **Reward and environment.** The grey airship canvas and mural take on the last colour (restoration, 5.5).

---

### 6.16 What Are They Feeling? — `what-are-they-feeling` (Hollow Hearth)

- **Objective.** Recognising emotions from faces, body language and situations, and understanding that a situation can suggest more than one feeling.
- **Story.** The villagers can't tell how one another feel. Tobias: "Let's look closely. Faces and shoulders can tell us a lot."
- **Loop and actions.** A villager appears in a short window-framed scene (about 4 s of simple animation, repeatable): Wren stands by a fence holding a kite, shoulders low, watching other children play. The child can **look closer** at three things (face, body, the situation around them). Each look zooms in and shows a small caption. Then they choose a feeling: 3 or 4 feeling tokens (each a small face with its name and a shape glyph). The chosen token is placed on the character's **heart-lantern**, which glows. The villager explains why they might feel that way. A token "I'm not sure" is always there.
- **Interactive objects.** The scene, three "look closer" spots, feeling tokens (happy, sad, worried, excited, frustrated, surprised, lonely), the heart-lantern, the villager.
- **Visual feedback.** A plausible feeling: the lantern glows with the feeling's shape, the villager explains in one line ("Maybe I feel lonely. They're all playing and I'm watching."). A less likely feeling: Tobias says "That could be. What else do Wren's shoulders tell us?" and the scene's look-closer spots pulse (`notYet`). "I'm not sure": "That's okay! Let's look at the eyebrows together." and the face zooms.
- **Success.** The child picks any feeling that the scene supports (1 to 3 per scene, each with its own explanation). The round then offers an optional "Could it be another feeling too?" without any requirement.
- **Gentle retry.** Step 2: the three look-closer spots pulse in turn. Step 3: Tobias points at the face and the least likely token leaves. Step 4: together (Tobias points out the clue, the child picks).
- **Difficulty.** Tier 1: clear feelings (happy, sad, surprised, excited, worried, frustrated) with strong cues. Tier 2: lonely and mixed cues, 4 tokens. Tier 3: two or three plausible feelings per scene and subtler cues. At least 6 scenes per tier, spread across all villagers.
- **Accessibility.** Each scene has a text description. Feeling tokens use a face shape, a name and a glyph (never colour only). Expressions come from a shared `ExpressionRig` (eyebrow angle, eye openness, mouth curve, posture lean), tested. Keyboard: Tab among spots and tokens.
- **Reward and environment.** The bakery lights and Mabel opens her door (restoration, 5.6).

### 6.17 Walk in Their Shoes — `walk-in-their-shoes` (Hollow Hearth)

- **Objective.** Perspective-taking: seeing one event from two points of view, and thinking of kind responses.
- **Story.** A small misunderstanding in the square. Tobias: "Everyone sees things a little differently. Let's walk in their shoes."
- **Loop and actions.** A short situation plays out in three small pictures (for example: Ferris and Wren both reach for the last kite). The child puts on **the first character's shoes** (a pair of glowing shoes, dragged or selected onto that character's footprints). The scene re-frames from that character's side: a thought bubble of pictures shows what they see and want, and the child picks from 3 thought-lanterns what that character might be feeling or thinking. Then they step into **the second character's shoes** and do the same. Finally, they see 3 possible kind responses ("Ask Wren to play together", "Take turns", "Say sorry and help fix it") and choose one to watch. The characters react warmly.
- **Situations.** Someone is left out of a game; a friend accidentally breaks something; two children want the same toy; someone is nervous about trying something new.
- **Interactive objects.** The situation strip, the two shoe pairs, thought-lanterns, response lanterns, Tobias.
- **Visual feedback.** The camera moves to the character's eye level (a 0.7 s ease, opacity-only when reduced). A chosen response plays out in a short warm animation and the village light grows a little.
- **Success.** Both characters' shoes have been tried and one response has been chosen and watched. No answer is judged. If the child hasn't visited the second shoes, the Tobias nudge is "Ferris has a side too. Shall we visit?" (this is a prompt, not a `notYet`).
- **Gentle retry.** There are no incorrect choices. If the child seems stuck (no action after the first perspective), step 2 pulses the second shoes, step 3 Tobias points to them, step 4 together (the shoes move themselves and the child chooses a response).
- **Difficulty.** Tier 1: one clear feeling per character. Tier 2: two or three thoughts to choose from. Tier 3: a more nuanced situation with a reason that is not obvious at first. At least 6 situations per tier. Content is checked by an educator.
- **Accessibility.** Pictures have descriptions. Every thought-lantern is a button with text. Keyboard: Tab to the shoes, Enter to step in, Enter to choose. The live region narrates each perspective.
- **Reward and environment.** The two houses in the square light and their owners sit together on the bench (restoration, 5.6).

### 6.18 The Kindness Choice — `kindness-choice` (Hollow Hearth)

- **Objective.** Social problem-solving: noticing a problem, thinking of caring ways to respond and seeing how different responses change things.
- **Story.** A small problem in the village. Tobias: "There's often more than one kind way. Let's try a few."
- **Loop and actions.** A little village problem appears (the lantern on the bridge went out and Dame Hester can't see; two neighbours both want the last warm roll; a new child is shy at the fountain; a kite is stuck in a tree). The child **taps each character** to hear a short line about how they feel. Then 3 or 4 response lanterns appear (listen first, ask, share, help, invite, take turns, depending on the scene). The child picks one, and the characters respond with a short warm scene. The child can **try another way** to see a different outcome; all outcomes are gentle and positive. Choosing a second response is optional.
- **Interactive objects.** Characters (tap to hear them), response lanterns, the scene, Tobias.
- **Visual feedback.** The village glows a little warmer after each outcome. Different responses lead to visibly different outcomes: listening makes characters explain themselves, sharing lets both smile, helping fixes the problem, inviting brings a new friend over.
- **Success.** The child has listened to at least one character and watched one response play out. Any response counts. There is no best choice.
- **Gentle retry.** There are no incorrect choices. If the child is stuck before choosing, step 2 pulses the characters to tap, step 3 Tobias points to a lantern, step 4 together.
- **Difficulty.** Tier 1: two characters, simple needs. Tier 2: three characters or two possible kind responses that lead to different feelings. Tier 3: a problem where the first idea does not fully solve it and a second response completes it. At least 6 problems per tier. Responses never include unkind options, to avoid modelling them.
- **Accessibility.** Responses are text plus a pictogram. Keyboard: Tab through characters then lanterns. The live region reads each outcome.
- **Reward and environment.** The fountain flows again and lanterns light along the street (restoration, 5.6).

---

## 7. Characters

All realm characters are inline SVG React components built from named parts, in each realm's `characters/` folder. Every character has `idle`, `think`, `point`, `happy` and `celebrate` poses, accepts a `look` target (eyes follow, via `useLookAt`), and exposes a small `CharacterApi` (`say`, `react`, `look`) to the shell. All have a warm light near the face and kind features. Names for the Conservatory, Atelier and Hearth characters are approved provisionally (D7) and may be revisited during visual character development.

### 7.1 Salem (Whispering Wilds)

A clever black cat with glowing amber eyes, soft stylised fur, a small golden collar with a tag, subtle violet constellation markings on his flank.

| Part       | Animation                                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Body, head | Sit (idle) with a 5 s slow breathing scale of 1.0 to 1.02. Walk: body bob plus 2-pose legs, travels along waypoints at about 60 px per second |
| Eyes       | Pupils follow the look target; slow blink every 5–7 s                                                                                         |
| Ears       | Tilt toward the look target                                                                                                                   |
| Tail       | Swish (6 s) when idle; curls tight and flicks slowly when "thinking"                                                                          |
| Front paw  | Raises to point at an area (step 3 hint)                                                                                                      |
| Collar tag | Small glint when he celebrates                                                                                                                |

Reactions: success, he hops once and the tail rises. Hint: he looks at the target, walks toward it and points. Thinking: he sits beside the puzzle and his tail curls. First greeting (≤ 12 words): "Hello, little problem-solver! The forest needs your help."

### 7.2 Professor Quill (Midnight Athenaeum)

A sophisticated raven librarian with glossy dark-blue feathers, tiny round spectacles, a small antique waistcoat, a golden bookmark tucked in one wing and a tiny magical quill behind an ear.

| Part                 | Animation                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------ |
| Wings (2 parts each) | Fold at rest. Short flights between shelves (an arc over 1.2 s, opacity-only when reduced) |
| Head, beak           | Tilt with curiosity, point at words with the quill                                         |
| Spectacles           | Glint every 8 s                                                                            |
| Quill                | Writes a small floating line in the air during "thinking"                                  |
| Bookmark             | Flutters when he celebrates                                                                |
| Feet                 | Perch on desk or plinth                                                                    |

Reactions: success, he fluffs his feathers and bows. Hint: he lands near the target and taps it with the quill. Greeting: "Welcome, little reader! The words need finding."

### 7.3 Tick-Tock (Clockwork Crypt)

A friendly mechanical owl with a bronze and brass body, large glass eyes, tiny wing plates, visible gears in the chest and small clockwork details.

| Part        | Animation                                                        |
| ----------- | ---------------------------------------------------------------- |
| Head        | Rotates up to 40° toward the look target (never a full spin)     |
| Eyes        | Glass lenses with an iris that moves, soft blink via a lid plate |
| Wings       | Small plates that open 20° on celebrate (then close)             |
| Chest gears | Turn slowly (60 s) at rest, faster (8 s) when thinking           |
| Feet        | Perch and small hops                                             |

Reactions: success, wings spread briefly and a little "ting". Hint: head turns and a wing-tip points. Greeting: "Hello, little engineer! Let's mend the Clockhouse."

### 7.4 Madame Wisteria Thorne and Fennel (Thornveil Conservatory), provisional names

The keeper is tall and elegant in a silvery-lavender coat embroidered with leaves, a wide-brimmed hat with a small glowing moonflower bud, kind eyes and a lantern-shaped watering can. Fennel is a small seedling in a teacup that walks on root-feet and has two leaf-ears.

| Part                  | Animation                                     |
| --------------------- | --------------------------------------------- |
| Keeper's hand and can | Pours water, lifts the can to point           |
| Keeper's hat bud      | Brightens when the moonflower grows           |
| Fennel's leaves       | Perk up (curious) and droop slightly (sleepy) |
| Fennel's body         | Hops, tilts, shows reasons with small icons   |

Voice: gentle and elegant, never a teacher. Greeting: "Welcome to my garden. The moonflower is sleepy."

### 7.5 Barnaby Fizzwick and Whistle (Peculiar Atelier), provisional names

Barnaby has slightly oversized round glasses, elaborate Victorian clothes in plum and copper, a tool belt, messy silver hair and a magnifying lens on a strap. Whistle is a small teapot-shaped steam bot with a spout that puffs.

| Part                          | Animation                                                                 |
| ----------------------------- | ------------------------------------------------------------------------- |
| Barnaby's notebook and pencil | Sketches while thinking                                                   |
| Glasses                       | Slide down when surprised                                                 |
| Arms                          | Throw up with delight on celebrate; hat toss in the finale                |
| Whistle                       | Hovers 4 px, puffs steam on happy (2 puffs), carries parts on hint step 3 |

Greeting: "Oh, hello! My ideas are all stuck. Shall we make something?"

### 7.6 Tobias, Mabel, Wren, Ferris and Dame Hester (Hollow Hearth), provisional names

Tobias is a calm lamplighter (any age, soft grey coat, a long lantern pole) who welcomes the child and hosts the activities. Other villagers: **Mabel** (baker, warm and steady), **Wren** (a thoughtful, shy child), **Ferris** (an energetic child), **Dame Hester** (the mansion's gentle, forgetful keeper). Gender, age and abilities are mixed, and every feeling is shared among them, so no group is tied to one emotion.

Shared `ExpressionRig`: eyebrow angle, eyelid openness, mouth curve and open amount, head tilt and body lean, mapped from the seven emotions to numbers (a tested table). Each villager has their own proportions, clothes and posture habits.

Greeting (Tobias): "Good evening, little friend. The village needs some warm light."

---

## 8. Transitions, reveals and finales (shared mechanics)

| Piece          | Shared mechanics                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entry          | `RealmTransitionShell` mounts over the realm with a `night-deep` veil at opacity 1, calls the realm's `Transition` component, then fades the veil. Any key or pointer press during it calls `finish()`. Duration at most 2.5 s. Under reduced motion it is a 0.4 s opacity fade.                                                                                                                                                                |
| Camera settle  | Framer `animate()` writes `--cam-zoom` from 1.06 to 1 over 1.6 s ease-out, in parallel with the transition.                                                                                                                                                                                                                                                                                                                                     |
| Activity focus | `animate()` writes `--cam-x`, `--cam-y`, `--cam-zoom` toward `definition.focus` (0.7 s ease-in-out). The board fades in over the last 0.3 s. Exit reverses it.                                                                                                                                                                                                                                                                                  |
| Reveal         | After the last round, the activity's `Environment` reveal plays (0.8–1.6 s), using only transform and opacity. A caption names what changed ("The path is glowing!").                                                                                                                                                                                                                                                                           |
| Finale         | `FinaleLayer` takes over input for at most 8 s: it runs the realm's beats, shows captions (always visible, each at least 3 s) and ends in the level-2 state. Music and ambience keep playing unchanged. The finale never calls `setVolume`, so it cannot overwrite the child's own volume choice, and its cue peaks at music level. Any press skips to the end state. It plays once on trigger and can be replayed from a "Watch again" button. |
| Leave          | Exit through the Back button: opacity fade to `night-deep` over 0.4 s, then `navigate('/atlas')`. The Atlas claims its soundscape, which crossfades.                                                                                                                                                                                                                                                                                            |

Reveals and finales use only `transform` and `opacity`. Rotation of doors, covers and shutters is one-off, on flat panels, and never involves the camera.

---

## 9. Cross-cutting design

### 9.1 Audio

**What exists (checked in `public/audio` and the code).** Sixteen audio files, all WAV: Atlas (`atlas-theme`, `sea-night`, `wind-chimes`), intro (`hearth-crackle`, `society-hall`), opening (six files including `wind-soft.wav`), `sfx/ui` (`begin-adventure`, `button-click`, `realm-enter`, `realm-select`) and `sfx/characters/morrow-chime`. No realm music or ambience exists (the realm folders hold only `.gitkeep`). The six realm configs name `.mp3` files for music, ambience and the two SFX fields, and none exists. `soundCatalog.ts` has nine `.mp3` entries with no `.mp3` file: `ui.button-hover`, `ui.modal-open`, `ui.modal-close`, `feedback.challenge-complete`, `feedback.correct-answer`, `feedback.incorrect-answer`, `feedback.encouragement`, `opening.wind-soft` (its real file is `wind-soft.wav`) and `opening.page-turn`.

**Rules.**

1. Every audio path in a config, spec, catalog entry or test points to a file that exists, or to a WAV that the same task creates.
2. Existing audio is not regenerated, replaced or edited. New recipes only write new files and skip names that already exist. A hash of `public/audio` before and after proves it (task 1.0 hashes it).
3. Only the four `feedback.*` entries that Spec 04 uses are corrected in the catalog (to `.wav`, with new placeholder files in `public/audio/sfx/feedback/`). The other five stale entries are not used by Spec 04 and are left for their owners. `opening.wind-soft` belongs to the Opening and stays untouched.
4. Realm config changes are path strings only: music `/audio/music/<id>.wav`, the two ambience layers below, and the two unused SFX fields pointed at the existing `/audio/sfx/ui/realm-select.wav` and `realm-enter.wav`.

| Realm                  | Music                              | Ambience layer 1                                          | Ambience layer 2                                | Conditional third (design 9.1)         |
| ---------------------- | ---------------------------------- | --------------------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| Whispering Wilds       | `music/whispering-wilds.wav`       | `wind-leaves.wav`                                         | `forest-distant.wav`                            | `golden-chimes.wav` from level 2       |
| Midnight Athenaeum     | `music/midnight-athenaeum.wav`     | `room-tone.wav` (replaces the configured `clock-ticking`) | not used (one bed, see below)                   | none                                   |
| Clockwork Crypt        | `music/clockwork-crypt.wav`        | `gears-turning.wav`                                       | `steam-and-hum.wav` (replaces `ticking-layers`) | none                                   |
| Thornveil Conservatory | `music/thornveil-conservatory.wav` | `birdsong.wav`                                            | `water-gentle.wav`                              | `night-bloom-shimmer.wav` from level 2 |
| Peculiar Atelier       | `music/peculiar-atelier.wav`       | `mechanical-whirrs.wav`                                   | `magic-sparkles.wav`                            | none                                   |
| Hollow Hearth          | `music/hollow-hearth.wav`          | `fireplace.wav`                                           | `village-wind.wav`                              | none                                   |

Ambience files live in `public/audio/ambience/<realm-id>/`. The two "ticking" layers are replaced because a steady tick can read as a heartbeat, which `child-safety.md` forbids.

**One bed per realm (approved after Checkpoint 2).** Each realm plays its music and **one** quiet ambience bed, at 0.45 of the ambience volume (`REALM_AMBIENCE_GAIN`, provisional until the owner's listening check). `soundscapeFor` uses only the first configured layer; a "layer 2" in the table above is no longer played. The Wilds keeps `wind-leaves.wav`; the Athenaeum uses `room-tone.wav`. Realm sound effects have priorities (finale, activity complete, the child's own action, feedback tones), and a softer cue is skipped while a more important one is still sounding (`useRealmAudio`). The paragraph below is kept for the conditional third layer only.

**Layers.** Two are the default and are used by all six realms. The Whispering Wilds and the Thornveil Conservatory may add a third "restored" layer only if, after listening and measurement, all four hold: it gives a meaningful atmospheric improvement; it does not obscure gameplay sounds or other audio cues; it creates no unpleasant or confusing combination with the first two layers and the music; and it passes the listening test and a performance check. It must also stay quieter than the other two. Otherwise the realm keeps two layers and `restoredAmbience` stays unset. No third layer is added merely to satisfy the specification. This is decided in tasks 2.10 and 5.10. A third layer comes from the realm's scene spec (`restoredAmbience`), not from the config, so `RealmConfig` stays as it is. `soundscapeFor(config.audio, level, restoredAmbience?)` returns a stable object; at level 2 and above it adds the third layer on channel 2 if there is one.

**Volume controls.** The existing `audioManager` already supports per-category volume and mute (`setVolume`, `setMusicMuted`, `setAmbienceMuted`, `setSfxMuted`), and `useAudio` exposes them. The realm experience needs only a way to silence everything, and the global `AudioControls` does that and stays visible on every realm. No activity or transition needs a channel to be adjustable. So no `SoundMixer` is built, and nothing in a realm calls `setVolume` (REQ-R07-10). The design system's wish for per-channel controls remains open app-wide (deferred to a future settings specification together with the parent-gated reset, Q10).

**SFX events** (additive to `SfxEvent` and `soundCatalog.ts`, WAV files in `public/audio/sfx/realm/`, 16 in total):

| Event                                                                                                                                      | Used for                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| `realm.pick`, `realm.place`                                                                                                                | Picking up and settling a piece (soft wooden or felt tones) |
| `realm.hint`                                                                                                                               | A hint appears (a tiny rising two-note)                     |
| `realm.reveal`                                                                                                                             | A reveal begins (a soft swell, below music level)           |
| `realm.finale`                                                                                                                             | Finale peak (a warm chord, no brass, no sudden onset)       |
| `realm.note-1` to `realm.note-5`                                                                                                           | Pentatonic notes for fireflies, bridges and bottles         |
| `realm.wilds.grow`, `realm.athenaeum.page`, `realm.crypt.gear-lock`, `realm.conservatory.water`, `realm.atelier.snap`, `realm.hearth.glow` | One flavour cue per realm                                   |

Existing events are reused: `feedback.correct-answer` (soft warm chime) for a fit, `feedback.incorrect-answer` (a soft low tone, never a buzzer) for "not yet", `feedback.encouragement` for "together" moments, `feedback.challenge-complete` for an activity's completion, `ui.button-click` for toolbar buttons. Their four files are the new placeholders of rule 3.

**Levels.** The audio manager's defaults are music 0.7 and SFX 0.8, so SFX files peak at no more than 0.875 times the music file's peak. A test reads the generated WAVs and checks the ratio (as Spec 03's placeholder audio test does). Soft onsets only (at least 20 ms attack), no clipping, no sharp content above 8 kHz in the "not yet" tone. Loops are trimmed at zero crossings.

**In code.** One SFX per 150 ms per event type at most. No SFX while the tab is hidden. Every cue has a visual twin. The only repeating tick is the finale clock in the Clockwork Crypt, a scheduled soft SFX at most once every 1.5 s, not an ambience layer.

### 9.2 Progression, in detail

| Event                                                   | Store call                                                       | Visible result                                                                   |
| ------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Child opens a hotspot or tray button for the first time | `markActivityDiscovered(realm, id)`                              | Lantern changes from dim to outlined                                             |
| A round is completed (fit or together)                  | `recordRound(realm, id)`                                         | Round dot lights; counts persist across a reload                                 |
| The last round completes                                | `completeChallenge(realm, id)`, rounds reset to 0                | Reveal plays, lantern lights                                                     |
| The reveal ends and `shouldPlayFinale` is true          | `markFinaleSeen(realm)` after the finale starts                  | Finale plays once                                                                |
| Child replays a completed activity                      | none on start. `recordRound` runs but completion is already true | Fresh content, no change in completion                                           |
| Child leaves mid-round                                  | none                                                             | On return, the round restarts, earlier rounds in this attempt are kept           |
| Child opens the realm again later                       | none                                                             | The environment draws in `completed`/level state directly, no replays of reveals |

The realm view shows, for a completed realm, a small "Watch the finale again" lantern-button next to the lanterns. There is no "Replay everything" and no reset in the realm UI.

The finale threshold is an internal rule. No text, lantern state, caption or accessible name mentions it (REQ-R02-11), and the third activity is offered exactly like the other two. The finale plays because the world is ready to wake, not as a prize for finishing.

Level (0–3) is `min(3, completed.size)` and is used for the world state; the exact reveals depend on **which** activities are completed (sets, not just counts), so two children with the same count can have different, equally valid worlds.

### 9.3 Accessibility plan

| Area                           | Plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document                       | `lang="en"` exists on the page. One `h1` (realm name) per realm. The activity heading is an `h2`. Landmark roles: `main` for the realm region labelled by the realm name; `region` for the activity board; `navigation` for the tray.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Keyboard                       | Focus order and exit behaviour as REQ-R08-04. Hotspots and tray buttons use native `<button>`. The shared placement model is the same in all 18 games. `Escape` exits an activity, closes the mixer, or skips a transition or finale.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Focus ring                     | The global `:focus-visible` rule (3 px `moon-purple`, 3 px offset) stays. Hotspots add a second warm outline so the ring is also visible against dark scenery.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Touch                          | Hit size in world units is at least 124. Boards use CSS sizes of at least 56 px for pieces at 1366×768 and 44 px at 390×844 and 568×320. A layout test checks the three stages.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Contrast (measured)            | Parchment-light on night-surface 13.5:1; on night-deep 16.7:1; on night-elevated 11.8:1; lantern-amber-light on night-surface 10.9:1; moon-purple-light on night-surface 7.8:1; ink-black on parchment-mid 12.3:1. Moon-purple on night-deep 5.6:1 and on night-surface 4.5:1 (focus ring only, not text). Realm primaries on night-deep are low (Wilds 3.85:1, Hearth 2.28:1), so they are **decoration only**, never an outline or text. Functional text (4.5:1), focus indicators and interactive outlines (3:1) must pass. An outline uses the realm accent or `lantern-amber-light`, never a realm primary that fails the ratio, and each is re-checked by a test against its background. Decorative realm colours stay decorative. Measured realm accents against their own dark surfaces: Whispering Wilds 4.5:1, Midnight Athenaeum 9+:1, Clockwork Crypt 4.6:1 (3.9:1 on `night-surface`), Thornveil Conservatory 7.5:1, Peculiar Atelier 9.2:1, Hollow Hearth 13.3:1, so all clear the 3:1 needed for outlines. |
| Colour independence            | Every state cue uses shape or text as well as colour (REQ-R04-08, R08-10). Pieces carry a shape or numeral. Colours in Alchemy carry names and patterns.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Reduced motion and Still scene | The `still` form of section 2.3. A visible, user-controlled "Still scene" toggle (REQ-R02-09, approved as A5) stops or strongly reduces non-essential continuous animation while keeping every interaction and the visual feedback that carries meaning, which becomes short opacity changes. It defaults to on under `prefers-reduced-motion`, is session-scoped, and meets WCAG 2.2.2 for loops over 5 s. The Opening and the Atlas are not changed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Language                       | 12 words or fewer per line. No idioms. Names of objects are concrete nouns.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Screen reader                  | Honest scope: the activities are visual by nature. Text equivalents are given for state, the board and the outcome (REQ-R08-09), and the remaining gaps are written into the audit (task 8.4). They are not hidden.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Dyslexia and early readers     | Letters in a rounded face at 48 px or more with generous spacing, no mirrored pair together at tiers 1–2, no text over busy art, and pictures with every word.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

### 9.4 Performance plan

| Topic        | Plan                                                                                                                                                                                                                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chunks       | Per realm: scene chunk (spec, environment, character, finale, transition); per activity: its own lazy chunk (board, rules, content, art). The shared foundation (`core/realm`, `ui/*` realm primitives) is in the first realm chunk to load and is cached for the rest (Vite will share it as a common chunk). |
| Budgets      | Section REQ-R09-05 numbers, checked by `scripts/check-realm-budget.mjs`: JS per realm, shared foundation, hub art, per activity art, decoded image estimate.                                                                                                                                                   |
| Frame budget | Idle hub: at most 60 animated elements (full) or 20 (lite); at most 16 composited layers; at most 24 DOM particles. Activities: at most 12 more particles.                                                                                                                                                     |
| Parallax     | One listener, rAF, CSS variables, no React state. Disabled in lite and still.                                                                                                                                                                                                                                  |
| 3D cost      | `preserve-3d` is used only inside the specific props that need it, never on the whole stage. At most 12 live cuboids and 6 turning at once. Lite: flat faces, no turning.                                                                                                                                      |
| Hidden tab   | `usePageVisible` sets `data-paused`; CSS pauses all realm animations; timers for beats are paused with the finale; Howler is paused by the browser.                                                                                                                                                            |
| Measurement  | Same approach as `perf-report.md` in Spec 03: headless Edge frame timing with CPU throttling per realm, reported as medians and 5th percentiles, with a clear note that real-device tests are **Requires your review**.                                                                                        |
| Memory       | Decoded art under 40 MB per realm. Unmount frees everything: listeners, animation controls, timers, audio claims. A leak test mounts and unmounts a realm 10 times.                                                                                                                                            |
| Fallback     | `lite` and `still` forms (2.3). A realm that fails to load shows `RealmError`, not a blank screen.                                                                                                                                                                                                             |

**(A8) Crypt budget differences.** The Crypt's art budget (REQ-R13-12, 5.3.5) replaces the 400 kB initial-art and vector-only limits for the Crypt only: raster WebP layers, 450 kB first-frame, 2.5 MB total, 36 MB decoded. The entrance chunk has its own limit (180 kB gzip) and is not counted in the realm's 60 kB initial JS. Every other realm keeps the figures above.

### 9.5 Realm-scoped palettes (no new global tokens)

Approved (D18). Nothing is added to `tokens.ts`, `tailwind.config.ts` or `global.css`. The nineteen colours of the earlier draft are split by where they are used. Each is for art, glows and decoration only. None carries text.

| Where                            | Entry            | Hex       | Used for                                 |
| -------------------------------- | ---------------- | --------- | ---------------------------------------- |
| Shared (`core/realm/palette.ts`) | `silver-moon`    | `#C9D3E6` | Rim light in Wilds, Conservatory, Hearth |
| Shared                           | `glow-gold`      | `#FFD98A` | Candle and window glow in several realms |
| Shared                           | `burgundy`       | `#5C1A2E` | Athenaeum and Hearth                     |
| Shared                           | `dusty-rose`     | `#C98A9B` | Conservatory and Atelier                 |
| Shared                           | `smoky-violet`   | `#4B3F6B` | Atelier and Hearth skies                 |
| Wilds (`content/palette.ts`)     | `forest-deep`    | `#0F2A24` | Shadows                                  |
| Wilds                            | `teal-muted`     | `#2F6F6A` | Mid-tones                                |
| Athenaeum                        | `plum-deep`      | `#2A1636` | Shadows                                  |
| Athenaeum                        | `antique-gold`   | `#C99A3B` | Trim                                     |
| Crypt                            | `teal-deep`      | `#123A40` | Shadows                                  |
| Crypt                            | `navy-deep`      | `#101C3A` | Sky                                      |
| Crypt                            | `bronze`         | `#A9742F` | Metal                                    |
| Crypt                            | `brass`          | `#D4A24C` | Metal highlight                          |
| Conservatory                     | `emerald`        | `#2E8F6A` | Foliage                                  |
| Conservatory                     | `lavender-muted` | `#A99BC9` | Blossoms                                 |
| Conservatory                     | `turquoise-glow` | `#5FD3C4` | Water glow                               |
| Atelier                          | `copper-light`   | `#E08A5A` | Metal                                    |
| Atelier                          | `paper-cream`    | `#F3E9D0` | Paper                                    |
| Hearth                           | `dusk-blue`      | `#3A4E78` | Sky                                      |

**(A8) Crypt palette addition.** `wine-red` `#7A2236` joins the Crypt palette (realm-scoped, `content/palette.ts`). It is for banners, selected window panes, platform trims and a few foreground leaves only, never for text, buttons, hotspots or state, and carries no meaning. The Three.js entrance reads its colours as numeric constants from the same Crypt palette plus the shared `glow-gold`. The palette scanner (task 1.5) is extended to scan `src/realms/ClockworkCrypt/entrance/`.

Content colours that belong to an activity (the Colour Alchemy bottles, creature colours, story panel art) live in that activity's `content/` file with their names and patterns. How palettes are used and tested is in 3.13.

### 9.6 Steering amendments A1–A7: review

**Final decisions (v0.3).** No steering file has been changed yet. The only planned steering edits are the one A1 sentence (task 1.13) and the reduced A7 update (task 8.5). `coding-standards.md` is not touched.

| #   | Decision                                                                                                                                                                       | Effect                                                                                                                                                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A1  | **Approved, narrowed.** `linear` timing only for constant-rate mechanical rotation (gears, wheels, propellers). Never a general default. All other animation conventions stay. | One sentence added to `design-system.md` in task 1.13. Hub turns 60–90 s, running machines 8 s or slower.                                                                                                                                        |
| A2  | **Rejected.** Framer Motion restrictions stay.                                                                                                                                 | Pieces are dragged with `useDragPiece`. The glide back uses Framer `animate()`, the already-approved one-off pattern. Framer use is not broadened.                                                                                               |
| A3  | **Deferred.**                                                                                                                                                                  | No Realm Stage section in the design system. After Checkpoint 2, only values the Wilds gate proves are promoted.                                                                                                                                 |
| A4  | **Rejected.**                                                                                                                                                                  | No z-index amendment. DOM-order scenery uses no z-index.                                                                                                                                                                                         |
| A5  | **Approved.**                                                                                                                                                                  | Still scene toggle is a Spec 04 requirement (REQ-R02-09). User-controlled, reduces non-essential animation, keeps interaction and meaningful feedback, respects reduced motion. Opening and Atlas unchanged.                                     |
| A6  | **Approved, narrowed.**                                                                                                                                                        | Functional text, focus indicators and interactive outlines meet their contrast ratios. A realm primary that fails is not used for an outline. Decorative colours stay decorative. Automated contrast checks stay (task 1.5). No steering change. |
| A7  | **Approved, reduced.**                                                                                                                                                         | At Phase 8, document the realm-authoring structure, loader convention and barrel exceptions as actually built, plus the WAV placeholder convention. No speculative conventions.                                                                  |

The analysis below is the v0.2 review that these decisions answer.

A1 to A7 are the seven amendments proposed in v0.1, reviewed one by one.

**Exact text of each proposed amendment (v0.1)**

| #   | Proposed amendment                                                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A1  | Constant-rate rotation may use `linear`. Gears, wheels, propellers and clock hands may loop with `linear` timing. Hub loops 40–90 s per turn, running machines at most one turn per 8 s.                                 |
| A2  | Direct manipulation. Framer Motion's `drag` and layout animation are allowed for pieces the child moves.                                                                                                                 |
| A3  | A "Realm Stage" section in the design system: perspective container, layer depths, parallax limits (24 px, 1.2°), prop limits (12 cuboids, 6 turning), no `preserve-3d` on the whole stage, central column for hotspots. |
| A4  | Scenery stacking by DOM order inside a stacking context at `z-base`. Named z-index levels remain for UI only.                                                                                                            |
| A5  | Still scene toggle. Every realm offers it.                                                                                                                                                                               |
| A6  | Interactive state outlines use the realm accent or `lantern-amber-light`, never the realm primary.                                                                                                                       |
| A7  | `realm-authoring.md` gains `scene.tsx`, `<realm>.spec.ts`, `content/`, the loader step as a fifth registration step, the barrel exception for `scene.tsx`, and `.wav` audio paths.                                       |

**Review**

| #   | 1. What it changes                                                                                                                                                                           | 2. Why it was needed                                                                                                                                | 3. Affects                                                                                 | 4. Simpler alternative                                                                                                                                                                                 | 5. Risks                                                                                                                                                                                                                                                 | 6. Recommendation (v0.2)                                                                                                                                                                                                                                |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | Design-system animation rule 3 ("never `linear`"). The Spec 03 exceptions allow slow gear turns (60–90 s) but do not mention timing, yet the existing `gear-turn` class is already `linear`. | Eased rotation makes a gear pulse every turn.                                                                                                       | Clockwork Crypt gears, Atelier propellers and machines, any wheel                          | Use `ease-in-out` and accept pulsing, or rock gears back and forth (looks wrong)                                                                                                                       | Performance: none (transform only). Accessibility: loops over 5 s are covered by Still scene and reduced motion. Maintainability: one sentence, but it formalises what the code already does.                                                            | **Modify.** Limit it to constant-rate `rotate` keyframes, hub turns 60–90 s (matching the Spec 03 exception, not 40 s), running machines 8 s or slower per turn. Apply as one sentence added to the Spec 03 exceptions.                                 |
| A2  | Framer Motion rule: "page-level transitions and UI enter/exit only", plus the Spec 02 and 03 one-off exceptions.                                                                             | Dragging stones, planks and gears needs pointer tracking.                                                                                           | Every activity with pieces (about 12 of 18)                                                | Write a 60-line pointer hook (`useDragPiece`) that sets `transform` from `requestAnimationFrame`. Use Framer `animate()` only for the glide back, which the existing one-off exception already allows. | Framer `drag` adds layout measurement and a second input path to test. A custom hook is leaner, unit-testable with the pure `placement` module, and matches how the Atlas camera handles pointers. Risk of the alternative: slightly more code to write. | **Reject.** Not needed. The design now uses `useDragPiece` (section 3.8).                                                                                                                                                                               |
| A3  | Adds a new section to the design system. No existing rule changes.                                                                                                                           | Records the stage rules for future work.                                                                                                            | All realms, future scenes                                                                  | Keep the rules in this design until the Wilds gate has measured them, then promote the numbers that held                                                                                               | Locking untested numbers (24 px, 12 cuboids, 16 layers) into the project's rulebook before measurement. Maintainability: two copies if both exist.                                                                                                       | **Defer** until after Checkpoint 2. Promote only the values the Wilds measurements confirm.                                                                                                                                                             |
| A4  | Nothing. The rule forbids arbitrary z-index numbers. Layering scenery by DOM order uses no z-index, so it already complies.                                                                  | Thought to be needed for layered scenery. It is not.                                                                                                | All realms                                                                                 | A design note (already in 2.2)                                                                                                                                                                         | A needless amendment adds a rule to maintain. One real caution (3D children need an isolated stacking context) belongs in the stage tests.                                                                                                               | **Reject.** Not a conflict.                                                                                                                                                                                                                             |
| A5  | Adds a requirement. Existing text only has `prefers-reduced-motion`.                                                                                                                         | WCAG 2.2.2 asks for a way to pause, stop or hide moving content over 5 s that starts automatically. Loops here run for as long as the page is open. | All six realms. The Atlas and Opening have no such control today (a gap outside this spec) | Rely on `prefers-reduced-motion` only (leaves children without the OS setting no way to stop motion)                                                                                                   | One more control to build and test, session-only so nothing is stored. Accessibility benefit is high.                                                                                                                                                    | **Modify.** Keep it as a Spec 04 requirement (REQ-R02-09). Do not change steering. Record the Atlas and Opening gap for a future spec.                                                                                                                  |
| A6  | Refines the design-system line on realm accents (decoration only, never text).                                                                                                               | Realm primaries are too dark to outline controls (Hearth 2.28:1, Wilds 3.85:1).                                                                     | Hotspots, pieces, slots in all realms                                                      | Enforce it with a contrast test (task 1.5) and the design rule in 9.3                                                                                                                                  | A test is stricter than prose and cannot be skipped. The steering sentence adds nothing the test does not already enforce.                                                                                                                               | **Modify.** Implement as a test and a design rule, no steering change.                                                                                                                                                                                  |
| A7  | `realm-authoring.md`: required folder structure, the "four registration steps", the barrel rule, audio asset section.                                                                        | After Spec 04 the document would describe a different structure from the built code.                                                                | Anyone adding a realm                                                                      | Update it once, at the end, from the code as built                                                                                                                                                     | Doing it now risks documenting things that change at the Wilds gate. Doing it at the end is accurate.                                                                                                                                                    | **Approve in a reduced form, at Phase 8 (task 8.5).** Cover structure (`scene.tsx`, spec, `content/`), the loader step, the barrel exception and the cross-realm rule. Add one sentence that placeholder audio is WAV. Leave out the third audio layer. |

Result: one sentence for A1 in task 1.13 and the reduced A7 update at Phase 8. A3 waits for the Wilds gate. Nothing else changes in steering.

### 9.7 Conflicts and tensions with the existing project

| #   | Conflict                                                                                                                                                                                          | Resolution                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| C1  | `routes.test.tsx` has a Spec 03 assertion "still routes /realm/:realmId to the realm stub" that fails once the route is real. `SocietyIntroScene.test.tsx` requires `RealmStub` to stay exported. | Replace that single assertion (task 1.4, approved, Q11) and keep the `RealmStub` export.                       |
| C2  | `realm-authoring.md` describes four registration steps and a fixed folder shape. The lazy scene needs a fifth step and extra files.                                                               | A7, reduced, at Phase 8.                                                                                       |
| C3  | `coding-standards.md` says ESLint enforces the cross-realm rule, but only `../*/realm.config` is blocked.                                                                                         | Approved (D13). Design in 3.14, task 1.11.                                                                     |
| C4  | Realm configs and nine catalog entries name `.mp3` files that do not exist. Placeholders are WAV. The configured "ticking" ambience layers also conflict with the no-heartbeat rule.              | Approved (D14). Section 9.1: path corrections, new WAV placeholders, no regeneration, ticking layers replaced. |
| C5  | The progress store has no per-activity state, no finale flag and no migration, and the Atlas test forbids Atlas files from reading `challengesCompleted`.                                         | Additive top-level state with a sanitising `merge` (3.3).                                                      |
| C6  | Realm art needs colours that are not global tokens.                                                                                                                                               | Resolved (D18): realm-scoped palettes, no global tokens (3.13, 9.5).                                           |
| C7  | The design system says never `linear`, 2–8 s ambient loops, Framer Motion only for page-level and one-off beats, no arbitrary z-index.                                                            | Decided in 9.6. Only the approved, narrowed A1 changes steering (one sentence, task 1.13).                     |
| C8  | The design system asks for per-channel volume controls and none exist.                                                                                                                            | Not built (D16). Deferred to a future settings spec (Q10).                                                     |
| C9  | `detailLevel`, the frame monitor and `seededRandom` are inside `src/scenes/Atlas` and `src/scenes/Opening`, which must not change.                                                                | Adapter (3.11). No move, copy or refactor in Spec 04 (Q8 rejected).                                            |
| C10 | The default SFX volume (0.8) is above the default music volume (0.7).                                                                                                                             | SFX files are mastered lower (9.1). Defaults unchanged.                                                        |
| C11 | `DialogBox` is a pale card with a 36 px close button.                                                                                                                                             | Resolved (D19): `SpeechBubble` (3.12).                                                                         |
| C12 | The design system's central safe area (x 500–1100) would crop on a portrait phone, which shows about x 592–1008.                                                                                  | Hotspots live in x 592–1008 (REQ-R02-03). The tray gives a non-spatial path.                                   |
| C13 | "Crypt" and "haunting" in the brief may suggest fear.                                                                                                                                             | Read as "hidden machine vault" and "hushed, moonlit" (REQ-R13-05, R16-07).                                     |
| C14 | Optional read-aloud in Letter Hunt.                                                                                                                                                               | Out of scope (D8).                                                                                             |
| C15 | No ready 3D library.                                                                                                                                                                              | CSS 3D and layered SVG (section 2). No new dependencies.                                                       |
| C16 | Fonts (Cinzel Decorative, Lora, Nunito) are not loaded.                                                                                                                                           | Layout tests run with fallback stacks. Letter tiles use a large rounded UI-role face.                          |
| C17 | `soundCatalog.ts` points `opening.wind-soft` at an `.mp3` although `opening/wind-soft.wav` exists.                                                                                                | Opening-owned and not used by Spec 04. Left alone, reported.                                                   |
| C18 | The Atlas barrel exports the whole scene, so realms cannot import the detail module through it.                                                                                                   | The adapter uses deep paths, a documented barrel-rule exception (3.11).                                        |

**(A8) Conflicts added by the Crypt visual direction.** None of these changes a rule for another realm.

- **C19. Three.js versus D1, REQ-R06-02, the non-goal, and the WebGL rule in `design-system.md`.** Resolved narrowly (D22, D24): one temporary canvas for the Crypt's first-entry cinematic. The steering sentence is applied in task 4.12 only after the gates pass.
- **C20. Dependency freeze versus `three`.** `DEPENDENCIES.md` and REQ-R10-01 allow it only with your approval (D23). The spec proposes exact versions and six gates (5.3.4). Nothing is installed until you approve.
- **C21. Vector-only realm art (REQ-R09-06) and the 400 kB initial art limit versus painted layers.** Resolved for the Crypt by D28 and REQ-R13-12. Placeholders stay vector.
- **C22. The 2.5 s entry limit (REQ-R01-07) versus a 7 s cinematic.** Resolved by D29: first entry only, skippable at once, never blocking.
- **C23. "No looming faces, no sudden appearance" (REQ-R06-10) versus a giant watch with a face.** Resolved by D25: the watch fades up slowly, never approaches, keeps warm eyes and a gentle smile, and the face is bounded by a test and reviewed at Checkpoint 4a.
- **C24. The approved restoration state "birds perched at level 0" versus birds flying during the reveal.** Resolved: the flight is a one-off reveal beat, after which the birds perch. Ambient flying still starts only after the finale, as approved.
- **C25. Crypt palette versus the shared five.** Wine-red is realm-scoped (D26) and not added to tokens or the shared palette.

---

## 10. Testing strategy

Tests are co-located, use Vitest and React Testing Library, and mock Howler, `matchMedia`, `ResizeObserver`, `requestAnimationFrame` and layout (as Spec 03). No real audio, network or GPU is used.

| Level                         | What                                                                                                                                                                             | Examples                                                                                                                                                                                                                                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pure logic                    | Activity rules, fit checks and content pools                                                                                                                                     | `patternFits`, `sequenceNext`, `gearFits`, `balanceDelta`, `shadowCovers`, `mix(a,b)` symmetry, `habitatsFor(animal)`, `storyOrderAccepted`, `expressionFor(emotion)`; each tier has at least 6 items and no duplicates                                                                                         |
| State machines                | `activityMachine`, `hintLadder`, `adaptiveTier`, `placement`, `restoration`                                                                                                      | Hint step 4 always completes the round. Tier never decreases. `shouldPlayFinale` true exactly once. Placement: pick, place, drop outside, cancel                                                                                                                                                                |
| Store                         | Progress extension                                                                                                                                                               | New fields default correctly. A Spec 01–03 save loads. A corrupted `creations` is sanitised. `resetProgress` clears all. `recordRound` resets after completion. `completeChallenge` is called once. Caps of 12 enforced                                                                                         |
| Routing                       | Loader and guard                                                                                                                                                                 | Valid ids load. An unknown id redirects to `/atlas`. `RealmStub` still exported and unused. A direct load calls `markVisited` once                                                                                                                                                                              |
| Realm scenes                  | Per realm                                                                                                                                                                        | Registered activities match `ActivityDefinition`s. Restoration 0–3 renders the right layers. Finale renders once. Lite and still forms. One `h1`. Hotspot layout test (hit diameter at least 124, central column, no overlap, no coverage by L6)                                                                |
| Activities                    | Per activity                                                                                                                                                                     | Playable to completion by keyboard alone. Completion calls `completeChallenge` once. Replay doesn't re-complete. Hint ladder reaches guided completion within four failures. No forbidden words in any string. Reduced-motion render has no animation classes                                                   |
| Shared UI                     | Primitives                                                                                                                                                                       | Hotspot states and names, ActivityFrame controls at least 44 px (class and style assertions), live region content, `SpeechBubble` placement and dismissal, toolbar Back                                                                                                                                         |
| Content                       | Scans                                                                                                                                                                            | Feedback copy and every authored string against the forbidden-word list and 12-word limit; every image or SVG with an accessible name or `aria-hidden`                                                                                                                                                          |
| Audio                         | Files and paths                                                                                                                                                                  | Every audio path in configs, specs and the catalog resolves to an existing WAV; existing audio files are byte-identical to the baseline; new placeholders exist, loops are trimmed, SFX to music peak ratio at most 0.875, finale tick spacing at least 1.5 s, no realm sets a volume                           |
| Budgets                       | Script                                                                                                                                                                           | `check-realm-budget.mjs` for JS, art and decoded size                                                                                                                                                                                                                                                           |
| Lint                          | Cross-realm zones (3.14)                                                                                                                                                         | Fail cases: another realm via `@realms`, via `@/realms`, via a relative path, via `import()`; `src/core` reaching a realm's internals; a realm importing `src/scenes`. Pass cases: own realm, `@core`, `@ui`, registry, `realm.config.ts` and `scene.tsx` from `src/core`. Tested from the shared zones module. |
| Palette                       | Scoping and contrast (3.13)                                                                                                                                                      | Strict check of hex literals in realm `.ts`, `.tsx` and CSS against global tokens, shared and realm palettes; advisory report for SVG; contrast of functional pairs and accent outlines                                                                                                                         |
| Adapter                       | Shared utilities (3.11)                                                                                                                                                          | `performance.ts` re-exports are the same function objects as the originals; no realm imports `src/scenes` directly                                                                                                                                                                                              |
| Cleanup                       | Leaks                                                                                                                                                                            | Mount and unmount a realm 10 times; listener counts and timers return to baseline                                                                                                                                                                                                                               |
| Manual (Requires your review) | Art, sound, real device feel, screen reader walk-through, educator review of word lists, science facts and social scenarios, colour-blind simulation, 200% zoom, phone usability | Listed per realm in the tasks checkpoint                                                                                                                                                                                                                                                                        |

**(A8) Crypt entrance and art tests.** No real GPU is used in unit tests. (1) `entranceTimeline` is pure: table-driven tests for hand speed (at most 1 revolution per second), ring speeds, lid angle, camera path, no roll beyond 1.2°, one monotonic brightness ramp, and total duration between 6.5 s and 7.5 s. (2) Face parameters (lid opening 0.35 to 0.6, iris colour from the palette, no red hue in any entrance colour constant). (3) Decision logic: fallbacks for reduced motion, Still, lite, saveData, hidden page, no WebGL2, software renderer, context loss, late assets and `entranceSeen`; each yields the CSS transition and never imports `three` (the loader is a spy). (4) Skip: press, key and button end it within one frame and set `entranceSeen`. (5) Lifecycle with a mocked renderer: every geometry, material, texture, the PMREM generator and the renderer are disposed, `forceContextLoss` is called, the canvas is removed, listener and timer counts return to baseline after 10 runs. (6) A scan of `src/realms/ClockworkCrypt/entrance/` for colour literals outside the palette and for imports of `three` outside the folder. (7) Layer manifest: every layer has an SVG placeholder at the same box, WebP header sizes give the decoded budget, and `check-realm-budget.mjs` fails on fixtures over 36 MB, over 2.5 MB, over 450 kB first-frame or over 180 kB entrance chunk. (8) Hub counts: 60 animated and 16 composited layers in full, 20 in lite. (9) Songbirds cross both ways in three lanes and perch at rest; numerals are `aria-hidden` and never contain an activity answer. (10) Hotspot layout test unchanged and passing with the new art. Store tests for `entranceSeen` (5.3.10) live in a new `progressStore.entrance.test.ts` and cover every row of the 5.3.10 table, the migration of Spec 01, 02, 03 and Phase 1 and 2 saves, garbage values, reset, and the type test that `RealmProgress` and `RealmActivityProgress` are unchanged. The existing `progressStore.test.ts` and `progressStore.realm.test.ts` are not edited. Browser scripts in `.verify/` measure the entrance frame time (`crypt-entrance-perf.mjs`) and the brightness ramp (`crypt-entrance-luma.mjs`, sampling frames at 10 Hz). Real-device frame rate, the look of the watch and the painted layers are **Requires your review**.

Protected-files check (task 1.0): hashes the Opening, Society, Atlas, `package.json`, `package-lock.json` and `DEPENDENCIES.md`, and fails on any change outside the allowed list in `tasks.md`.

---

## 11. Risks

| Risk                                                                                        | Likelihood | Effect                      | Mitigation                                                                                                                                     |
| ------------------------------------------------------------------------------------------- | ---------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Integrated-GPU laptops struggle with layered 3D                                             | Medium     | Low frame rate              | Layer and prop caps, `lite` mode, one-way frame monitor, budgets checked in task 2.12 (the Wilds gate) before any other realm is built         |
| 18 activities with enough content (at least 6 items per tier each) is a large authoring job | High       | Schedule                    | Content is data in `content.ts`. Panels and illustrations compose from shared sprite parts. Education review runs in parallel with development |
| Placeholder art does not look good enough to judge the design                               | Medium     | Misjudged feel              | Art checkpoints after Wilds and after each realm, with contact sheets as in Spec 03                                                            |
| Gentle-retry design hides real learning gaps                                                | Low        | Pedagogy                    | `guided` is recorded per round in memory only (not stored); revisit if a parent view is ever added                                             |
| Drag and keyboard models diverge across games                                               | Medium     | Accessibility bugs          | One shared `placement.ts` and one shared test kit                                                                                              |
| Content mistakes (science facts, word lists, social situations)                             | Medium     | Trust                       | Educator review (REQ-R19, a release condition) before release. Content stored as data for easy correction                                      |
| Scope of the Wilds prototype grows                                                          | Medium     | Delay                       | The Wilds gate (checkpoint 2) decides which patterns are kept, and recalibrates the later phases' estimates                                    |
| The new import rule rejects valid existing imports                                          | Low        | Noise                       | Run it on the current tree in task 1.11 and fix the rule, not the code, before it becomes an error                                             |
| The adapter ties realms to Atlas and Opening file paths                                     | Low        | A later move breaks imports | One adapter file and one test that fails if an export disappears                                                                               |
