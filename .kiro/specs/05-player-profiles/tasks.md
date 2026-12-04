# Spec 05 — Player Profiles: Tasks

## Nevermore: The Curious Children's Society

**Version:** 0.1
**Status:** Tasks 0 to D3 implemented. Checkpoint 1 approved with one correction (as-built C1). Waiting at **Checkpoint 2** (final sign-off). Human checks still open: a real screen reader, a keyboard-only pass on a real laptop, and a physical touch device (`.verify/spec05-audit.md`). Results: `.verify/spec05-results.md`; deviations: `as-built.md`.
**Implements:** `requirements.md` v0.1 and `design.md` v0.1

---

## Plan

Total effort is about **17 hours**. Each group depends only on earlier ones. Two review checkpoints stop the work for your review.

| Group | What it delivers                                                                        | Effort | Checkpoint                            |
| ----- | --------------------------------------------------------------------------------------- | ------ | ------------------------------------- |
| 0     | Baseline and protected-files check                                                      | 0.5 h  | —                                     |
| A     | Profile core: types, lanterns, names, registry, store binding, migration                | 5.5 h  | **Stop if A4 fails** (design §13)     |
| B     | Gate, routing and the approved test edit                                                | 2.5 h  | —                                     |
| C     | The selection screen, creating explorers, full slots, grown-up removal, Change explorer | 6 h    | **Checkpoint 1:** the running screens |
| D     | Accessibility and copy audit, docs, full verification                                   | 2.25 h | **Checkpoint 2:** final sign-off      |

**Rules for every task**

- **No dependency changes.** `package.json`, `package-lock.json` and `DEPENDENCIES.md` are not touched.
- **Standard check.** Each code task ends with `npm test`, `npm run lint`, `npx tsc -b` and the protected-files check (task 0) passing. Each command is run on its own and its exit code checked. "Passing" means no new failures compared with the task 0 baseline. The known `atlasAssets.test.ts` environment failure and any timeout that passes when its file is re-run alone are recorded, not hidden.
- **Existing tests are never edited**, except `src/core/routing/routes.test.tsx` in task B2, if P6 is approved.
- **Protected:** `src/realms/**`, `src/scenes/Atlas/**`, `src/scenes/Opening/**`, `src/scenes/SocietyIntro/**`, `src/core/progress/mergeProgress.ts` and `src/core/types/progress.ts`.
- Tests mock Howler and Framer Motion and use jsdom's `localStorage` and `sessionStorage`, cleared before each test.
- Checks that need a person (looking at screens, real devices, a screen reader) are marked **Requires your review** and are never reported as passed by automated checks.
- Code follows `coding-standards.md`: named exports, `<Name>Props`, strict types, barrel imports, import order, no `any`, files near 150 lines or less, and `// Spec N:` for deferred work.

**Files these tasks may change** (anything else is a defect):

| Existing file                        | Allowed change                                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `src/core/progress/progressStore.ts` | Export `initialProgressData()`, the `merge` fallback and the `safeLocalStorage` adapter (design §3.1, §3.3) |
| `src/core/routing/routes.tsx`        | Wrap `/`, `/intro`, `/atlas` and `/realm/:realmId` (design §5.1), plus imports and the comment              |
| `src/core/routing/routes.test.tsx`   | A `beforeEach` that creates and chooses an explorer (task B2, P6)                                           |
| `.kiro/steering/child-safety.md`     | One Privacy bullet (design §11, P7)                                                                         |
| `README.md`                          | Player profiles moved from "Not yet finished" into the feature sections                                     |

New files go only under `src/core/profiles/`, `src/core/routing/` (`ProfileGate.tsx`, `EndTurn.tsx`, `profileGate.test.tsx`), `src/scenes/PlayerSelect/` and `.kiro/specs/05-player-profiles/`. Scratch files go in `.verify/`.

Traceability: `REQ-` codes refer to `requirements.md`; `§` numbers refer to `design.md`.

---

## Task 0 — Baseline and protection snapshot

**Depends on:** none
**Files:** scratch only: `.verify/spec05-baseline.json`, `.verify/spec05-protected-check.mjs`

- Run `npm test` (the full suite, then any failing file on its own), `npm run lint`, `npx tsc -b` and `npm run build`, each separately. Record the counts, the failing tests, the warnings and the chunk sizes.
- Record the SHA-256 of every file under `src/`, `public/` and `scripts/`, the root config files, `package.json`, `package-lock.json`, `DEPENDENCIES.md` and `.kiro/steering/`.
- `spec05-protected-check.mjs` fails if any file outside the allowed list and new-file locations changed or was removed.

**Acceptance:**

- The baseline file exists.
- The check exits 0 on the untouched tree.
- A self-test on a temporary copy shows the check exits non-zero when a protected file is edited.

**Traces:** REQ-P10 · **Est.** 30 min

---

## Group A — Profile core

### A1. Types and lanterns

**Depends on:** 0
**Files:** `src/core/profiles/types.ts`, `lanterns.ts`, `index.ts`, `lanterns.test.ts`

- Write the types from §2.2: `MAX_PROFILES = 5` and `LEGACY_PROGRESS_KEY`.
- Write the six lanterns from §7, each with its id, emblem, token colour and accessible name.

**Tests:**

- There are six unique ids, colours, emblems and names.
- Every colour is a palette token from `tokens.ts`.
- Each colour against the card background measures at least 3:1 (`contrast.ts`).

**Traces:** REQ-P04-01, P04-03 · **Est.** 40 min

### A2. Name rules

**Depends on:** A1
**Files:** `src/core/profiles/names.ts`, `names.test.ts`

- `normaliseName(raw)` trims the name and collapses runs of spaces.
- `checkName(raw, existing)` returns `ok`, `empty`, `too-long`, `characters` or `taken`. Accepted characters are letters from any language (`\p{L}`), digits, spaces, `-` and `'`. Names must be unique ignoring case.

**Tests:** every outcome. Names from other languages ("Zoë", "José", "Łucja", "Siân") are accepted. Emoji, `<`, `/` and control characters are rejected. Lengths of exactly 20 and 21 characters are checked.

**Traces:** REQ-P03-02, P03-03 · **Est.** 30 min

### A3. Registry store and sanitiser

**Depends on:** A2
**Files:** `src/core/profiles/profileStore.ts`, `sanitiseRegistry.ts`, `session.ts`, and their tests

- Write a Zustand store with `persist` (`nevermore-profiles`, `version: 1`) that merges through `sanitiseRegistry` (§2.2).
- Write `createProfile`, `removeProfile` and `touchProfile` with the result types in §2.4, and `storageKeyFor` from §2.3.
- `session.ts` provides `getSessionProfile`, `setSessionProfile` and `clearSessionProfile`, all wrapped in try/catch.

**Tests:**

- The sanitiser keeps good records and drops damaged ones, duplicate ids, names that match ignoring case, duplicate lanterns and bad keys. It caps the list at five and never calls `localStorage.removeItem`.
- A sixth profile is refused with `full`.
- `name`, `name-taken` and `lantern-taken` are each returned.
- The first explorer gets `nevermore-progress`, and later explorers get `nevermore-progress:<id>`.
- After explorer 1 is removed, the next new explorer gets `nevermore-progress`.
- `removeProfile` deletes exactly one key.

**Traces:** REQ-P05-03, P06-05, P07-01, P07-02, P07-06, P07-07 · **Est.** 90 min

### A4. Binding the progress store to an explorer (stop point)

**Depends on:** A3
**Files:** `src/core/progress/progressStore.ts` (allowed change only), `src/core/profiles/safeStorage.ts`, `binding.ts`, `binding.test.ts`

- Export `initialProgressData()` from `progressStore.ts` and change its `merge` fallback and storage adapter (§3.1, §3.3).
- Write `activateProfile`, the start-up restore, and `unbindIfRemoved` (§3.2, §3.4).

**Tests, written first:**

- **Zustand behaviour:**
  - `persist.setOptions({ name })` followed by `persist.rehydrate()` reads the new key.
  - Rehydrating an empty key writes nothing to storage.
  - The first action after binding writes only to the bound key.
- **Isolation:** A → B → A gives each explorer their own realms, activity, creations and entranceSeen.
- **Fallback:** B's partial, damaged or non-JSON save never shows A's values.
- **Reset:** `resetProgress` resets only the bound explorer.
- **Opening flag:** `markOpeningSeen` runs on activation.
- **Regression:** all existing tests in `progressStore.test.ts` and `progressStore.realm.test.ts` pass unchanged.

**Acceptance:**

- If any Zustand behaviour test fails, **stop and report** before starting group B.
- Otherwise all of the tests above pass.

**Traces:** REQ-P07-02 to P07-05, P07-08, P08-06, P10-02 · **Est.** 110 min

### A5. Migration

**Depends on:** A4
**Files:** `src/core/profiles/migration.ts`, `migration.test.ts`

- `hasRealProgress` (§4.1) and `selectionMode(registry, legacyRaw)` (§4.2).

**Tests:**

- Spec 01, Spec 02/03 and Spec 04 saves (reused from the existing test fixtures' shapes) each give `migrate`. After the explorer is created, the loaded progress deep-equals what the current store loads from the same save.
- A save with only `hasSeenOpening` gives `create`.
- No save gives `create`.
- Running migration twice creates no duplicate.
- With five explorers and an unclaimed save, the save is left untouched and the result is `list`.
- The legacy key's text is byte-identical before and after migration.

**Traces:** REQ-P08-01 to P08-05, P08-07 · **Est.** 60 min

---

## Group B — Gate and routing

### B1. `ProfileGate`, `EndTurn` and routes

**Depends on:** A5
**Files:** `src/core/routing/ProfileGate.tsx`, `EndTurn.tsx`, `routes.tsx` (allowed change only)

- Wire the routes as in §5.1.
- The gate restores the session choice on a refresh before rendering its children, shows `AtlasLoading` while it waits, and lazy-loads `PlayerSelect`.

**Acceptance:**

- The URL never changes because of the gate.
- The Opening does not download the PlayerSelect chunk (checked in the build output in D3).

**Traces:** REQ-P01-01 to P01-06, P02-07 · **Est.** 60 min

### B2. Approved edit to `routes.test.tsx` (P6)

**Depends on:** B1
**Files:** `src/core/routing/routes.test.tsx`

- Add a `beforeEach` that clears storage, then creates and chooses an explorer through the public API. No assertion is changed.

**Acceptance:**

- A diff shows only the added `beforeEach` and its import.
- The test passes.

**Traces:** REQ-P10-03 · **Est.** 15 min

### B3. Journey tests

**Depends on:** B1, C2 (stub screens are enough to start)
**Files:** `src/core/routing/profileGate.test.tsx`

- The journeys in §10.2, using the real `appRoutes` in a memory router.

**Traces:** REQ-P01, P02-02, P07-03 · **Est.** 75 min

---

## Group C — The selection screen

### C1. Scene shell and explorer list

**Depends on:** B1
**Files:** `src/scenes/PlayerSelect/PlayerSelectScene.tsx`, `ExplorerCard.tsx`, `LanternIcon.tsx`, `index.ts`, tests

- Build the mode state machine (§6.1), the list mode, the `h1`, the labelled list and the cards (at least 56 px).
- Claim the Atlas soundscape (§5.3) and announce "Welcome back, Ada!" when an explorer is chosen.

**Traces:** REQ-P02-01 to P02-06, P09-01 to P09-04 · **Est.** 90 min

### C2. Creating an explorer and the lantern picker

**Depends on:** C1
**Files:** `CreateExplorerForm.tsx`, `LanternPicker.tsx`, tests

- Build the name field ("Your name or a nickname", with autocomplete, autocorrect and spellcheck off) and the kind hints from §6.3.
- Build the radio-group lantern picker with arrow keys. Taken lanterns are shown and disabled, and a free lantern is preselected.
- "Start exploring" creates the explorer and activates them.

**Traces:** REQ-P03, P04 · **Est.** 90 min

### C3. Migration prompt and full slots

**Depends on:** C2
**Files:** `PlayerSelectScene.tsx`, tests

- Migrate mode uses the copy in §6.3.
- The full-slots message is visible and announced, and replaces the "New explorer" card.

**Traces:** REQ-P05-01, P05-02, P08-01 · **Est.** 45 min

### C4. Grown-up area: parent check, remove and confirm

**Depends on:** C1
**Files:** `ParentCheck.tsx`, `RemoveConfirm.tsx`, tests

- The parent check follows §8. Grown-ups mode lasts for this visit only.
- `RemoveConfirm` manages its own focus: focus moves in, Tab cycles inside, Escape cancels, focus returns on close, and "Keep explorer" has default focus.
- A confirmed removal calls `removeProfile` and clears the session if that explorer was active.

**Tests:**

- A miss shows a new question.
- There is no timer (fake timers advance 10 minutes with no change).
- Escape and "Done" hide the removal controls.
- Removing one explorer leaves the others' storage byte-identical.

**Traces:** REQ-P06 · **Est.** 90 min

### C5. "Change explorer" button (if P3 approved)

**Depends on:** C1
**Files:** `ChangeExplorerButton.tsx`, `ProfileGate.tsx`, tests

- Build the button as in §5.4. It appears at `/atlas` only.

**Acceptance:**

- The button is at least 44 px, has an accessible name containing the explorer's name, and returns to the selection screen.
- **Requires your review:** no overlap with map tools or the dock at the Spec 03 viewport sizes. Screenshots go in `.verify/spec05-change-explorer/`.

**Traces:** REQ-P01-07 · **Est.** 45 min

### Checkpoint 1 — Requires your review

- **Screens:** screenshots of every mode at 1920 × 1080, 1366 × 768 and 390 × 844, under normal and reduced motion.
- **Change explorer:** screenshots of the button over the Atlas.
- **Journey:** a short recorded walk-through: migrate, add a second explorer, switch between them, and remove one.

Work stops until you approve.

---

## Group D — Audit, docs and verification

### D1. Accessibility and copy audit

**Depends on:** Checkpoint 1
**Files:** tests only, plus `.verify/spec05-audit.md`

- A forbidden-word scan of every string in §6.3, with "erased" the only exception.
- Checks for target sizes, focus order, a single `h1`, radio-group semantics, live announcements, and contrast of text and lanterns.
- **Requires your review:** a real screen-reader pass (NVDA or Narrator) and a keyboard-only pass on a real laptop.

**Traces:** REQ-P09 · **Est.** 60 min

### D2. Docs and steering

**Depends on:** D1
**Files:** `README.md`, `.kiro/steering/child-safety.md` (if P7 approved)

- **README:** move player profiles out of "Not yet finished". Describe the keys, migration and rollback note (REQ-P08-07), and the parent check's limits.
- **Steering:** add the Privacy bullet from design §11.

**Traces:** REQ-P08-07, P06-08 · **Est.** 30 min

### D3. Full verification

**Depends on:** D2
**Files:** `.verify/spec05-results.md`

- Run `npm test`, `npm run lint`, `npx tsc -b`, `npm run build` and `npm audit --omit=dev`, each separately, and compare against the task 0 baseline.
- Run the protected-files check.
- Confirm that the main chunk grew by no more than 5 kB gzip, and that PlayerSelect is a separate chunk.

**Acceptance:**

- No new test failure compared with the baseline.
- Lint has 0 errors. `tsc` and the build exit 0.
- The protected-files check exits 0.

**Traces:** REQ-P10 · **Est.** 45 min

### Checkpoint 2 — Final sign-off

- Results from D3, the open human checks from C5 and D1, and any deviations recorded in `as-built.md`.
- Spec 05 is complete only when you approve.
