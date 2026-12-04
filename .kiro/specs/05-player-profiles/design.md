# Spec 05 — Player Profiles: Design

## Nevermore: The Curious Children's Society

**Version:** 0.1
**Status:** Draft, awaiting your approval. No code has been written, and no source, test, package or steering file has been changed.
**Implements:** `requirements.md` v0.1
**Stack:** the frozen stack. This design adds **no dependencies**.

---

## 0. Review pack

### 0.1 Approval points

| # | Approval point | Recommendation | Section |
| --- | --- | --- | --- |
| P1 | Keep `useProgressStore` and the save format unchanged, and isolate explorers by switching the store's storage key | Approve | 2, 3 |
| P2 | Show the selection screen as a gate at `/atlas` and `/realm/:realmId`, with no new URL, so the Opening, Intro and their tests are untouched | Approve | 5 |
| P3 | A "Change explorer" lantern button, drawn by the gate over the Atlas (top-left) without editing Atlas files | Approve, subject to a visual check at Checkpoint 1 | 5.4 |
| P4 | Six lanterns (colour plus emblem), listed in 7 | Review colours and emblems | 7 |
| P5 | Parent check: multiply two numbers from 6 to 9 and type the answer, with no time limit | Approve | 8 |
| P6 | One minimal edit to the existing test `routes.test.tsx` (choose an explorer before two render tests) | Approve | 10.3 |
| P7 | A one-line addition to `child-safety.md` → Privacy about names stored on the device | Approve the exact text in 11 | 11 |
| P8 | All child-facing copy in 6.3 | Review wording | 6.3 |

### 0.2 What does not change

- `ProgressState`, `mergeProgress.ts` and every saved field.
- Every file under `src/realms/`, `src/scenes/Atlas/`, `src/scenes/Opening/` and `src/scenes/SocietyIntro/`.
- `package.json`, the lockfile and `DEPENDENCIES.md`.
- Every existing test except `routes.test.tsx` (P6).

---

## 1. Architecture overview

```
 /  (Opening)  ──►  /intro  ──►  /atlas ─────────────────────────────┐
     ▲ EndTurn        ▲ EndTurn       │                               │
     (clears the session choice)      ▼                               │
                               <ProfileGate>                          │
                     chosen this session? ── no ──► <PlayerSelect/> (lazy)
                               │ yes                     │ choose / create
                               ▼                         ▼
                         <AtlasScene/>  ◄──  activateProfile(profile)
                                              • bind progress store to profile key
                                              • rehydrate (defaults as fallback)
                                              • markOpeningSeen, touch lastPlayedAt
                                              • remember id in sessionStorage
```

New code lives in two places:

| Location | Contents |
| --- | --- |
| `src/core/profiles/` | Types, lantern data, name rules, the registry store (`nevermore-profiles`), the key binding to the progress store, migration checks and the session choice. Pure logic, no UI. |
| `src/scenes/PlayerSelect/` | The selection scene and its components, lazy-loaded. |

The gate itself is a small component in `src/core/routing/ProfileGate.tsx`, so `routes.tsx` stays the only routing file that changes.

---

## 2. Storage model

### 2.1 Keys

| Key | Storage | Contents | Written by |
| --- | --- | --- | --- |
| `nevermore-profiles` | localStorage | The explorer registry (2.2) | the registry store |
| `nevermore-progress` | localStorage | The progress of the explorer who owns it. Today this is the only save, in exactly today's format. | `useProgressStore` (unchanged format) |
| `nevermore-progress:<id>` | localStorage | Progress of every other explorer, in the same format | `useProgressStore`, when bound to that explorer |
| `nevermore-active-profile` | sessionStorage | The id chosen in this browser session | `src/core/profiles/session.ts` |

**Why profile 1 keeps the old key:** the existing save is never copied, moved or rewritten. That gives a zero-copy migration, an easy rollback, and the existing tests that read `nevermore-progress` keep passing.

### 2.2 Registry shape

```ts
// src/core/profiles/types.ts
export type LanternId = 'moon' | 'star' | 'drop' | 'leaf' | 'key' | 'feather'

export interface ProfileRecord {
  id: string            // crypto.randomUUID()
  name: string          // normalised, 1–20 characters (REQ-P03-02)
  lantern: LanternId    // unique on the device
  storageKey: string    // 'nevermore-progress' or 'nevermore-progress:<id>'
  createdAt: string     // ISO 8601
  lastPlayedAt: string  // ISO 8601
}

export interface ProfileRegistry {
  version: 1
  profiles: ProfileRecord[]   // at most MAX_PROFILES, ordered by createdAt
}

export const MAX_PROFILES = 5
export const LEGACY_PROGRESS_KEY = 'nevermore-progress'
```

The registry is a Zustand store with `persist` (name `nevermore-profiles`, `version: 1`). A sanitising `merge` (`sanitiseRegistry.ts`) implements REQ-P07-07. It:

- keeps well-formed records and drops the rest
- drops duplicate ids, names that differ only in letter case, duplicate lanterns and duplicate storage keys, keeping the earliest `createdAt` in each case
- keeps only `storageKey` values of the two allowed forms
- caps the list at five
- **never removes a localStorage key**

### 2.3 Choosing a storage key for a new explorer

```
storageKeyFor(newId, registry) =
  no existing record owns 'nevermore-progress'  →  'nevermore-progress'
  otherwise                                     →  'nevermore-progress:' + newId
```

So the first explorer ever created owns the existing key, and so does the first explorer created after the explorer who owned it is removed.

### 2.4 Store operations (pure results, never throw)

| Operation | Result type | Rules |
| --- | --- | --- |
| `createProfile(name, lantern)` | `{ ok: true, profile } \| { ok: false, reason: 'full' \| 'name' \| 'name-taken' \| 'lantern-taken' }` | REQ-P03, P04-02, P05-03 |
| `removeProfile(id)` | `{ ok: boolean }` | Deletes the record and `localStorage.removeItem(storageKey)`, then calls `unbindIfRemoved` (3.4). REQ-P06-05 |
| `touchProfile(id)` | void | Sets `lastPlayedAt` |

---

## 3. Switching the progress store between explorers

### 3.1 The change to `progressStore.ts`

Only two things change: the persist `merge` fallback and the storage adapter.

```ts
// Defaults for every saved field, built fresh on each call.
export function initialProgressData() {
  return {
    realms: buildInitialRealmsState(),
    hasSeenOpening: false,
    activity: buildInitialActivityState(),
    creations: [],
    entranceSeen: buildInitialEntranceSeen(),
  }
}

// persist options
{
  name: 'nevermore-progress',                         // unchanged default
  storage: createJSONStorage(() => safeLocalStorage),  // see 3.3
  // Spec 05: missing or damaged parts fall back to fresh defaults, never to
  // the previous explorer's progress (REQ-P07-04).
  merge: (persisted, current) => mergeProgress(persisted, { ...current, ...initialProgressData() }),
}
```

At start-up, `current` already equals the defaults, so today's behaviour is identical. `mergeProgress.ts` itself does not change, and its tests call it directly, so they are unaffected.

### 3.2 `activateProfile(profile)`

```ts
// src/core/profiles/binding.ts
export async function activateProfile(profile: ProfileRecord): Promise<void> {
  const api = useProgressStore.persist
  if (api.getOptions().name !== profile.storageKey) {
    api.setOptions({ name: profile.storageKey })   // 1. point at the new key first
  }
  await api.rehydrate()                            // 2. read it; merge falls back to defaults
  useProgressStore.getState().markOpeningSeen()    // 3. REQ-P08-06 (no-op write if already true)
  setSessionProfile(profile.id)                    // 4. REQ-P07-06
  useProfileStore.getState().touchProfile(profile.id)
}
```

**Why the order matters:**

- Changing the key **before** reading means no write can land on the wrong key.
- In Zustand 5, `persist`'s `hydrate` applies the merged state with the store's raw `set`, which does not write to storage. So rehydrating an empty key leaves it empty until the first real change.
- Task A4 confirms both points with tests rather than assuming them.

On start-up, if `sessionStorage` names an explorer whose key differs from the store's current key (a page refresh), the gate calls `activateProfile` before rendering its children, and shows the existing themed loading state while that runs.

### 3.3 `safeLocalStorage`

A thin wrapper around `window.localStorage`:

- `getItem` returns `null` when the stored text is not valid JSON, so `mergeProgress` produces defaults instead of `persist` keeping the previous explorer's state.
- `setItem` swallows quota errors (REQ-P07-08).
- If `localStorage` is unavailable, `createJSONStorage` already falls back to in-memory behaviour.

A damaged save is overwritten only when that explorer next makes progress. That matches what happens today with a single save.

### 3.4 After a removal

If the removed explorer's key is the key the store is bound to, the store is re-pointed at `nevermore-progress` and rehydrated, and the session choice is cleared (REQ-P06-06). No write happens until an explorer is chosen.

---

## 4. Migration

### 4.1 `hasRealProgress(raw)`

The function reads `nevermore-progress` with `safeLocalStorage`, sanitises it with `mergeProgress(raw.state, initialProgressData())`, and returns true if any of these hold:

- any realm has `visited`, a non-empty `challengesCompleted`, or a non-null `unlockedAt`
- any activity entry has a non-empty `discovered` list, a non-zero round count, or `finaleSeen`
- any `entranceSeen` value is true
- `creations` is not empty

`hasSeenOpening` alone does **not** count.

### 4.2 The decision on the selection screen

```
owner = registry.profiles.find(p => p.storageKey === 'nevermore-progress')

if (!owner && hasRealProgress(legacy) && registry.profiles.length < 5)
    → "migrate" mode: "We found an adventure already saved here…"
      Creating the explorer gives them 'nevermore-progress' (2.3). Nothing is copied.
else if (registry.profiles.length === 0)
    → "create" mode (first explorer; owns 'nevermore-progress' per 2.3)
else
    → "list" mode
```

This runs every time the screen opens, so it repeats safely (REQ-P08-04). A reload part-way through simply asks again. A save is never orphaned, because if the owning record is lost through registry damage, the save is offered again.

### 4.3 Edge case

If a damaged registry already holds five explorers and none of them owns `nevermore-progress`, the legacy save stays where it is, untouched. The full-slots message still applies. The save becomes claimable as soon as a slot is free.

---

## 5. Gate and routing

### 5.1 `routes.tsx` (the only routing change)

```tsx
{ path: '/',      element: <EndTurn><OpeningScene /></EndTurn> },
{ path: '/intro', element: <EndTurn><SocietyIntroScene /></EndTurn> },
{ path: '/atlas', element: <ProfileGate><Suspense fallback={<AtlasLoading />}><AtlasScene /></Suspense></ProfileGate> },
{ path: '/realm/:realmId', element: <ProfileGate><RealmRoute /></ProfileGate>, errorElement: <RealmError /> },
```

- **`EndTurn`** clears the session choice when it mounts and renders its child unchanged. Reaching `/atlas` from "Continue to the Atlas" or "Begin Adventure" therefore always shows the selection screen (REQ-P01-06), with no change to the Opening or Intro files. `openingFlow.test.tsx` and the scene tests build their own route tables, so they are unaffected.
- **`ProfileGate`** renders its children only when the session's explorer exists in the registry and is active. Otherwise it renders the lazy `PlayerSelect` scene (inside the existing `Transition`). The URL never changes (REQ-P01-01, P01-03).

### 5.2 Refresh and return

- Returning from a kingdom keeps the session choice, so no selection screen appears.
- A refresh on `/atlas` or `/realm/...` restores the choice from `sessionStorage` (REQ-P01-04).
- Closing the tab ends the session, so the next visit starts at the selection screen after the Opening.

### 5.3 Audio

The selection screen claims the existing Atlas soundscape (`ATLAS_SOUNDSCAPE`, imported read-only from `@/scenes/Atlas/atlas.audio`), so the music carries on into the Atlas with no gap. Buttons use existing `ui.*` sound events. No new audio files are added.

### 5.4 "Change explorer" on the Atlas (P3)

`ProfileGate` draws a small lantern button in the top-left corner over the Atlas at `z-top`. It shows the current lantern, is at least 44 × 44 px, and has the label "Change explorer (Ada)". Pressing it clears the session choice and shows the selection screen. Because the Atlas files are protected, the button sits outside the Atlas tree. Checkpoint 1 confirms that it doesn't cover a map tool or the dock at the 15 viewport sizes in the Spec 03 layout table. If it does, the fallback is to leave it out and rely on REQ-P01-06.

The button is not shown inside kingdoms.

---

## 6. The selection screen

### 6.1 Modes

| Mode | Shown when | Content |
| --- | --- | --- |
| list | at least one explorer, nothing to migrate | `h1`, explorer cards, a "New explorer" card or the full message, "For grown-ups" |
| create | a new explorer is being made | name field, lantern radio group, "Start exploring", "Back" (when explorers exist) |
| migrate | 4.2 | The same as create, with the migration heading and text |
| grown-ups | after the parent check | cards with "Remove explorer", "Done" |
| confirm | "Remove explorer" pressed | a confirmation dialog |

### 6.2 Components (`src/scenes/PlayerSelect/`)

| Component | Purpose |
| --- | --- |
| `PlayerSelectScene.tsx` | Mode state machine, layout, live announcements |
| `ExplorerCard.tsx` | Lantern plus name. A `button` of at least 56 × 56 px |
| `LanternIcon.tsx` | Inline SVG emblem in the lantern's colour, `role="img"` plus label |
| `LanternPicker.tsx` | `role="radiogroup"` with roving tabindex. Taken lanterns are `aria-disabled` and visibly dimmed, with a "taken" label |
| `CreateExplorerForm.tsx` | Name field, hint, picker, submit |
| `ParentCheck.tsx` | The question and number field (8) |
| `RemoveConfirm.tsx` | The dialog, with its own focus management (focus in, Tab cycles inside, focus returns on close), because `Modal` has no focus trap |
| `ChangeExplorerButton.tsx` | 5.4 |

Each file stays under about 150 lines and follows `coding-standards.md`.

### 6.3 Copy (P8)

| Where | Text |
| --- | --- |
| `h1` | Who's exploring tonight? |
| New card | New explorer |
| Create heading | Light a new lantern |
| Name label | Your name or a nickname |
| Lantern label | Choose your lantern |
| Submit | Start exploring |
| Hint: empty | Type a name to light your lantern. |
| Hint: too long | That name is a little long. Try a shorter one! |
| Hint: characters | Try using letters for your name. |
| Hint: taken | That name is already on a lantern. Try another! |
| Migrate heading | We found an adventure already saved here! |
| Migrate text | What's this explorer's name? |
| Full | All five lanterns are lit! Every explorer seat is taken. A grown-up can make room. |
| Grown-ups button | For grown-ups |
| Parent check | Grown-ups: what is 7 × 8? |
| Parent check, miss | That's not it. Here's another one. |
| Remove button | Remove explorer |
| Confirm title | Remove Ada? |
| Confirm text | Ada's adventures on this device will be erased. This can't be undone. |
| Confirm buttons | Keep explorer (default focus) · Remove |
| Done | Done |
| Change explorer | Change explorer (Ada) |
| Announce on choose | Welcome back, Ada! |

The child-facing strings are scanned with the existing `findForbiddenWords` helper in a new test. Grown-up strings are scanned too, except for the confirmation text's "erased".

### 6.4 Layout

- **Desktop and laptop (primary):** a parchment panel on a `night-deep` background with the existing ambient particles (hub cap). Cards sit in one row of up to six (five explorers plus "New").
- **Phones (secondary):** cards wrap to two columns.
- **Typography:** the `display` role for the `h1`, `ui` for buttons and `body` for hints.

---

## 7. Lanterns (P4)

| Id | Emblem | Colour token | Accessible name |
| --- | --- | --- | --- |
| `moon` | crescent moon | `moon-purple` `#9B6DFF` | Purple moon lantern |
| `star` | five-point star | `lantern-amber` `#F4A832` | Gold star lantern |
| `drop` | raindrop | `mist-blue` `#6BA3D6` | Blue raindrop lantern |
| `leaf` | leaf | `moss-green-light` `#7DB896` | Green leaf lantern |
| `key` | old key | `copper-rust` `#C4622D` | Copper key lantern |
| `feather` | feather | `ghost-white` `#EEF0F8` | White feather lantern |

- A test checks each lantern's colour against its card background at 3:1 or better (WCAG 1.4.11), using `src/core/realm/contrast.ts`.
- The emblem shapes differ at 24 px, so no lantern relies on colour alone.
- There are six lanterns for five explorers, so a new explorer always has a choice.

---

## 8. Parent check (P5)

- Two random whole numbers from 6 to 9 are drawn, and the screen asks for their product (36 to 81).
- The answer goes into a number field (`inputmode="numeric"`) with a "Continue" button.
- There is no time limit and no attempt limit. A miss shows the neutral line in 6.3 and a new question.
- Passing opens the grown-ups mode for this visit only (REQ-P06-07).

This is a **deterrent for young children, not a security control** (REQ-P06-08). Any adult or older child can pass it. Removal also always needs the confirmation in 6.3.

---

## 9. Accessibility and safety

| Need | How |
| --- | --- |
| Screen readers | One `h1`. Cards in a `ul` labelled "Explorers", each with the name and lantern ("Ada, purple moon lantern"). Mode changes and the full message are announced through `LiveAnnouncer`. |
| Keyboard | Tab order: cards, then New, then For grown-ups. The lantern picker uses arrow keys. Escape leaves the grown-up area and the dialog. Focus moves to the new mode's heading or first field. |
| Targets | Cards of at least 56 px. Every other control at least 44 px, checked by tests. |
| Contrast | Panel text uses `ink-black` on parchment, which already measures above 4.5:1. Lantern colours are checked as in 7. |
| Motion | Enter and exit use `Transition`. A lantern glow uses `.animate-glow-pulse`, which reduced motion disables. |
| No pressure | No timers anywhere, including the parent check. |
| Names | Rendered as React text only. They are never placed in HTML, URLs, the document title or logs. |

---

## 10. Testing

### 10.1 New unit tests (`src/core/profiles/*.test.ts`)

- **Name rules:** trimming, collapsing spaces, length 1 to 20, letters from other languages ("Zoë", "José", "Łucja"), rejected characters, uniqueness ignoring case.
- **Registry sanitiser:** garbage input, duplicates, more than five profiles, bad keys, and an assertion that it never calls `localStorage.removeItem`.
- **Creation:** `createProfile` returns each reason, a sixth profile is refused, and storage keys follow 2.3.
- **Binding:**
  - Switching A → B → A gives each explorer exactly their own `realms`, `activity`, `creations` and `entranceSeen`.
  - B's partial or damaged save never shows A's values (REQ-P07-04).
  - Rehydrating an empty key writes nothing until an action runs.
  - No write ever lands on the previous key.
- **Migration:**
  - A Spec 01 save, a Spec 02/03 save and a Spec 04 save each become explorer 1 with progress identical to `mergeProgress` today.
  - A save with only `hasSeenOpening` counts as no real progress.
  - Running migration twice creates no duplicate.
- **Removal:** deletes exactly one key, clears the session when that explorer was active, and re-points the store.

### 10.2 New component and routing tests

- `PlayerSelectScene.test.tsx`: each mode, copy, full message, parent check, confirm dialog focus, keyboard-only journey, forbidden-word scan, 44 px and 56 px targets.
- `profileGate.test.tsx`: the real `appRoutes` in a memory router.
  - `/` → `/intro` → `/atlas` shows the selection screen, and choosing an explorer shows the Atlas.
  - Returning from a realm keeps the explorer, and a refresh keeps it.
  - A direct `/realm/hollow-hearth` load asks first, then opens the kingdom.
  - "Continue to the Atlas" asks again.

### 10.3 The one edit to an existing test (P6)

`src/core/routing/routes.test.tsx` renders the real route table at `/atlas` and `/realm/hollow-hearth`. With the gate, those two renders would show the selection screen. The edit adds an explorer and chooses it in a `beforeEach`, using the public `createProfile` and `activateProfile`. The test's assertions do not change.

---

## 11. Steering amendment (P7)

Add one bullet to `.kiro/steering/child-safety.md` → **Privacy**:

> - Explorer profiles (Spec 05) store a name or nickname and a lantern choice in localStorage only. They are never transmitted, logged or shown outside the selection screen and the explorer's own lantern.

---

## 12. Files

**New:**

- `src/core/profiles/`: `types.ts`, `lanterns.ts`, `names.ts`, `profileStore.ts`, `sanitiseRegistry.ts`, `binding.ts`, `safeStorage.ts`, `migration.ts`, `session.ts`, `index.ts`, plus tests
- `src/core/routing/ProfileGate.tsx` and `EndTurn.tsx`, plus `profileGate.test.tsx`
- `src/scenes/PlayerSelect/` (6.2), plus tests
- `.kiro/specs/05-player-profiles/*`

**Changed:**

| File | Allowed change |
| --- | --- |
| `src/core/progress/progressStore.ts` | Export `initialProgressData()`, the `merge` fallback, the `safeLocalStorage` adapter. Nothing else |
| `src/core/routing/routes.tsx` | Wrap four route elements (5.1), add imports and update the comment |
| `src/core/routing/routes.test.tsx` | The `beforeEach` in 10.3 only (P6) |
| `.kiro/steering/child-safety.md` | The bullet in 11 (P7) |
| `README.md` | Move "Player profiles" from "Not yet finished" into the feature sections |

---

## 13. Risks and rollback

| Risk | Mitigation |
| --- | --- |
| Progress leaking between explorers | Defaults as the merge fallback (3.1), the parse-safe storage (3.3), and the A → B → A tests (10.1) |
| Writing to the wrong key | Change the key before reading (3.2), plus a test that watches `setItem` calls |
| Losing the existing save | Zero-copy migration (4). Migration code never removes the legacy key |
| Zustand `persist` behaving differently than expected | Task A4 tests `setOptions`, `rehydrate` and the no-write-on-hydrate behaviour first. If any assumption fails, stop and report before any UI work |
| The Change-explorer button overlapping Atlas tools | Visual check at Checkpoint 1, with a documented fallback (5.4) |
| Rollback to the previous build | The first explorer's progress is still in `nevermore-progress`. Other explorers' keys are ignored, not deleted |
