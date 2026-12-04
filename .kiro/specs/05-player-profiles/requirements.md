# Spec 05 — Player Profiles: Requirements

## Nevermore: The Curious Children's Society

**Version:** 0.1
**Status:** Draft, awaiting your approval. Implementation has NOT started. No source, test, package or steering file has been changed for this spec.

**Depends on:** Spec 01 Foundation (frozen), Spec 02 Opening Experience (approved, untouched), Spec 03 Enchanted Atlas (implemented), Spec 04 Playable Realms (built; checkpoints open)

**Routes covered:** `/atlas` and `/realm/:realmId` (a profile gate in front of both). `/` and `/intro` are unchanged.

---

## 1. Feature Specification

### 1.1 Purpose

Several children can share one laptop or PC. Each child gets a local player profile ("explorer") with their own name or nickname, a lantern emblem they can recognise without reading, and their own progress through the six kingdoms. A child picks their lantern after the Opening and Society Intro, just before the Enchanted Atlas, and carries on exactly where they left off.

### 1.2 Goals

1. Up to five explorers on one device, each with completely independent progress.
2. Recognisable without reading: every explorer has a lantern colour and an emblem shape.
3. The current save is never lost. It becomes the first explorer.
4. The current game keeps working: the Opening, Intro, Atlas and every kingdom behave as they do today once an explorer is chosen.
5. Local only: no accounts, sign-in, backend, network calls or multiplayer.

### 1.3 Non-goals

- Accounts, passwords, cloud save, syncing between devices, or importing and exporting saves.
- A parent dashboard, progress reports or time limits.
- Renaming an explorer or changing their emblem after creation. This is deferred (`// Spec 6:`) unless you ask for it.
- Profile pictures, photos, avatars drawn by the child, or any free-form content other than the name.
- Changes to the progress format, the realms, the Atlas scene files, the Opening or the Society Intro.
- New dependencies.

### 1.4 Findings from inspecting the project

| Area             | What exists today                                                                                                                                                                                                                                                    | Consequence for Spec 05                                                                                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Progress store   | One Zustand store, `useProgressStore`, persisted under the `localStorage` key `nevermore-progress` (persist `version` 0, sanitising `merge` in `mergeProgress.ts`).                                                                                                  | Keep the store and its shape unchanged. It holds the **active** explorer's progress. Switching explorers changes which key it reads and writes.                         |
| Store consumers  | About 20 places read the store directly: the Atlas (`AtlasScene`, `MarkerLayer`, `KingdomPicker`, `KingdomArt`, `useAtlasInteractions`), `RealmShell`, `useActivityRun`, `useRealmProgress`, `RealmRoute`, the Atelier shelf, and the Crypt and Thornveil entrances. | None of them changes. Isolation comes from swapping the store's storage key, not from nesting state by profile.                                                         |
| Merge fallback   | `mergeProgress(persisted, current)` fills a missing or damaged realm entry from `current`.                                                                                                                                                                           | When switching explorers, `current` is the previous explorer's progress. The fallback must come from fresh defaults so nothing can leak between explorers (REQ-P07-04). |
| `hasSeenOpening` | Stored in the progress save. Read by the Opening ("Continue to the Atlas") and set by the Intro's "Begin Adventure". Both run before an explorer is chosen.                                                                                                          | The Opening and Intro keep using it unchanged. A chosen explorer is marked as having seen the opening (REQ-P08-06).                                                     |
| Navigation       | The Opening and Intro navigate to `/atlas`. Their tests assert the path `/atlas`.                                                                                                                                                                                    | The selection screen is a gate rendered at `/atlas` (and `/realm/:realmId`), so the URL is unchanged and these files and tests are untouched.                           |
| Route tests      | `routes.test.tsx` renders the real route table at `/atlas` and `/realm/hollow-hearth`, and expects the Atlas heading and the realm loading status.                                                                                                                   | With the gate, those two tests need an explorer chosen first. This needs one approved, minimal edit to an existing test (REQ-P10-03).                                   |
| Modal            | `src/ui/Modal` has `role="dialog"`, `aria-modal` and Escape-to-close, but no focus trap.                                                                                                                                                                             | The remove-explorer dialogs must manage focus themselves, as the Atlas panel does.                                                                                      |
| Tokens           | Palette tokens include moon-purple, lantern-amber, mist-blue, moss-green, copper-rust and ghost-white.                                                                                                                                                               | Lantern colours come only from these tokens.                                                                                                                            |
| Privacy rule     | `child-safety.md`: no personal data collection; progress saved in localStorage only.                                                                                                                                                                                 | The name is stored only on the device and never transmitted. The field asks for "Your name or a nickname".                                                              |

---

## 2. Decisions already made by the project owner

| #   | Decision                                                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------- |
| D1  | The name field is labelled **"Your name or a nickname"**.                                                                     |
| D2  | Explorers and their progress are stored locally only.                                                                         |
| D3  | At most **five** explorers.                                                                                                   |
| D4  | A parent-protected **"Remove explorer"** option, with confirmation.                                                           |
| D5  | Each explorer has a selectable **lantern colour and emblem** so younger children can recognise their profile without reading. |
| D6  | Selection comes **after** the Opening and Society Intro, **immediately before** the Enchanted Atlas.                          |
| D7  | The existing progress format is kept, and the current save is migrated safely into the first explorer.                        |
| D8  | Each explorer's kingdom visits, activities, rounds, creations and all other progress are completely independent.              |

---

## 3. Requirements

EARS notation. Numbering: `REQ-P<group>-<item>`.

### REQ-P01 — Where selection happens

**REQ-P01-01** WHEN the child arrives at `/atlas` and no explorer has been chosen in the current browser session, the system SHALL show the explorer selection screen in place of the Atlas, without changing the URL.

**REQ-P01-02** WHEN an explorer is chosen, the system SHALL load that explorer's progress and then show the Enchanted Atlas.

**REQ-P01-03** WHEN the child loads `/realm/:realmId` directly and no explorer has been chosen in the session, the system SHALL show the selection screen first and then open that kingdom for the chosen explorer.

**REQ-P01-04** WHILE an explorer is chosen in the session, returning to the Atlas from a kingdom or refreshing the page SHALL NOT show the selection screen again.

**REQ-P01-05** The Opening (`/`) and Society Intro (`/intro`) SHALL behave exactly as today. Their files SHALL NOT be modified.

**REQ-P01-06** WHEN the child presses "Continue to the Atlas" or "Begin Adventure", the system SHALL show the selection screen, even if an explorer was chosen earlier in the session, so a different child can take a turn.

**REQ-P01-07** The Atlas SHALL offer a way to change explorer (for example a "Change explorer" control showing the current lantern). Choosing it SHALL return to the selection screen. _(Approval point P3 in the design.)_

### REQ-P02 — The selection screen

**REQ-P02-01** The screen SHALL show every existing explorer as a large card showing their lantern (colour and emblem) and their name.

**REQ-P02-02** Selecting a card SHALL continue that explorer's saved progress.

**REQ-P02-03** Cards SHALL be ordered by when each explorer was created, so a child's card is always in the same place.

**REQ-P02-04** WHILE fewer than five explorers exist, the screen SHALL show a "New explorer" card.

**REQ-P02-05** WHEN no explorer exists and there is no save to migrate, the screen SHALL go straight to creating the first explorer.

**REQ-P02-06** The screen SHALL be wrapped in the shared `Transition` component and use the existing palette, type roles and z-index levels.

**REQ-P02-07** The selection screen's code SHALL be lazy-loaded, so the Opening does not download it.

### REQ-P03 — Creating an explorer

**REQ-P03-01** The name field SHALL be labelled "Your name or a nickname".

**REQ-P03-02** A name SHALL be 1 to 20 characters after trimming, with inner runs of spaces collapsed to one. Letters from any language, digits, spaces, hyphens and apostrophes SHALL be accepted.

**REQ-P03-03** A name SHALL be unique on the device, ignoring letter case.

**REQ-P03-04** IF the name is empty, too long, uses other characters, or is already taken, THEN the system SHALL keep the create button disabled and show a short, kind hint next to the field (for example "That name is already on a lantern. Try another!"). The hint SHALL NOT use "wrong", "error", "invalid" or "failed".

**REQ-P03-05** The child SHALL choose a lantern (REQ-P04) before creating. A lantern not used by another explorer SHALL be preselected.

**REQ-P03-06** WHEN the child presses "Start exploring", the system SHALL create the explorer, choose them, and show the Atlas.

**REQ-P03-07** The name field SHALL turn off autocomplete, autocorrect and spellcheck, and its value SHALL never be written anywhere except the explorer record in `localStorage`.

### REQ-P04 — Lanterns (colour and emblem)

**REQ-P04-01** The system SHALL offer at least six lanterns. Each SHALL have a distinct palette-token colour **and** a distinct emblem shape (for example moon, star, leaf, key, feather, heart), so lanterns differ by shape as well as colour (WCAG 1.4.1).

**REQ-P04-02** No two explorers SHALL share a lantern. Lanterns already in use SHALL be shown as taken and SHALL NOT be selectable.

**REQ-P04-03** Each lantern SHALL have an accessible name made of its colour and emblem (for example "Purple moon lantern").

**REQ-P04-04** An explorer's card and accessible name SHALL include the lantern (for example "Ada, purple moon lantern").

### REQ-P05 — Full slots

**REQ-P05-01** WHEN five explorers exist, the "New explorer" card SHALL be replaced by a friendly message: "All five lanterns are lit! Every explorer seat is taken."

**REQ-P05-02** The full-slots message SHALL be visible on screen and announced politely to screen readers, and SHALL mention that a grown-up can make room.

**REQ-P05-03** The store layer SHALL refuse to create a sixth explorer even if the UI is bypassed, and SHALL return a result the screen can show, never throw.

### REQ-P06 — Removing an explorer (parent-protected)

**REQ-P06-01** The selection screen SHALL offer a small "For grown-ups" control that opens a parent check before any removal option is shown.

**REQ-P06-02** The parent check SHALL be a simple question a 5–8-year-old is unlikely to answer, such as multiplying two numbers from 6 to 9 and typing the answer. It SHALL have no time limit. A miss SHALL show a neutral message and a new question.

**REQ-P06-03** After the parent check, each explorer card SHALL show a "Remove explorer" button.

**REQ-P06-04** WHEN "Remove explorer" is pressed, the system SHALL ask for confirmation, naming the explorer and saying that their adventures on this device will be erased. "Keep explorer" SHALL be the default focused choice.

**REQ-P06-05** WHEN removal is confirmed, the system SHALL delete the explorer's record and their progress key, and SHALL NOT touch any other explorer's data.

**REQ-P06-06** WHEN the removed explorer was the one chosen in this session, the system SHALL clear the session's choice.

**REQ-P06-07** Leaving the grown-up area (a "Done" button or Escape) SHALL hide all removal controls again. The parent check SHALL be asked again next time.

**REQ-P06-08** The parent check is a deterrent for young children, not a security control. The design SHALL say so.

### REQ-P07 — Storage and independence

**REQ-P07-01** The explorer list SHALL be stored in `localStorage` under `nevermore-profiles`, with its own version number.

**REQ-P07-02** Each explorer's progress SHALL be stored in exactly the existing `ProgressState` save format, under that explorer's own key. The first explorer to own the existing key keeps `nevermore-progress`. Every other explorer uses `nevermore-progress:<id>`.

**REQ-P07-03** Visits, unlock times, completed activities, discovered activities, rounds in progress, finale flags, entrance flags, `hasSeenOpening` and saved creations SHALL be independent between explorers. The 12-per-kind creation limit SHALL apply to each explorer separately.

**REQ-P07-04** Switching explorers SHALL NOT carry any value from the previous explorer into the next, including when the next explorer's save is missing, partial or damaged.

**REQ-P07-05** `resetProgress()` SHALL reset only the active explorer.

**REQ-P07-06** The chosen explorer SHALL be remembered for the current browser session only, in `sessionStorage`.

**REQ-P07-07** IF the explorer list is missing, unreadable or damaged, THEN the system SHALL recover without throwing. It SHALL keep every well-formed record, drop damaged ones, enforce the five-explorer and unique-lantern rules, and never delete a progress key during recovery.

**REQ-P07-08** IF `localStorage` is unavailable or full, THEN play SHALL continue in memory for the session, without a crash, and without a frightening message.

**REQ-P07-09** No explorer data SHALL be transmitted, logged or sent to any third party.

### REQ-P08 — Migration of the existing save

**REQ-P08-01** On first load after this feature ships, IF `nevermore-progress` holds real progress (any kingdom visited, any activity completed or discovered, any rounds, any finale or entrance seen, or any creation) and no explorer owns that key, THEN the selection screen SHALL show: "We found an adventure already saved here. What's this explorer's name?", followed by the name field and lantern choice.

**REQ-P08-02** Creating that explorer SHALL make them the owner of `nevermore-progress`. The saved data SHALL NOT be copied, rewritten, reformatted or deleted by the migration.

**REQ-P08-03** IF `nevermore-progress` exists but holds no real progress (for example only `hasSeenOpening`), THEN the first explorer created SHALL own it, and the screen SHALL behave as a normal first visit.

**REQ-P08-04** Migration SHALL be repeatable without harm. Running it again, or after a reload part-way through, SHALL NOT create duplicates or lose data.

**REQ-P08-05** Loading the migrated explorer SHALL give exactly the same progress as the current build reads from the same save.

**REQ-P08-06** WHEN any explorer is chosen, the system SHALL record `hasSeenOpening` for them, so the Opening keeps offering "Continue to the Atlas" whoever played last.

**REQ-P08-07** A rollback to the previous build SHALL still find the first explorer's progress under `nevermore-progress`. Other explorers' progress would not be visible to the old build. This SHALL be stated in the release notes.

### REQ-P09 — Accessibility, language and safety

**REQ-P09-01** The screen SHALL meet WCAG 2.1 AA, including 4.5:1 text contrast, visible focus rings, and full keyboard use: Tab, Enter and Space, with arrow keys between lanterns.

**REQ-P09-02** Explorer cards SHALL be at least 56 × 56 px (`touch-comfortable`). Every other control SHALL be at least 44 × 44 px.

**REQ-P09-03** The screen SHALL have one `h1` (for example "Who's exploring tonight?"). Cards SHALL be a labelled list of buttons, and lantern choices a radio group.

**REQ-P09-04** Animations SHALL use CSS keyframes (ambient) or Framer Motion (enter and exit), and SHALL respect `prefers-reduced-motion`.

**REQ-P09-05** All child-facing text SHALL be short, warm and readable by a 5-year-old with help. The forbidden-word scan used for realms SHALL also cover this screen.

**REQ-P09-06** There SHALL be no timers or countdowns. Any sound used SHALL have a visual counterpart.

**REQ-P09-07** Names SHALL be rendered as plain text, never as HTML.

### REQ-P10 — Protecting the existing game

**REQ-P10-01** No file under `src/realms/`, `src/scenes/Atlas/`, `src/scenes/Opening/` or `src/scenes/SocietyIntro/` SHALL be modified.

**REQ-P10-02** The progress save format (`ProgressState` and `mergeProgress.ts`) SHALL NOT change. Only these may change: the store's persist `merge` fallback, a parse-safe storage adapter, and the code that selects the store's key (design §3).

**REQ-P10-03** Existing tests SHALL NOT be edited, with one exception if you approve it: `src/core/routing/routes.test.tsx` may choose an explorer before its `/atlas` and `/realm/hollow-hearth` render tests. Nothing it asserts may change.

**REQ-P10-04** All other existing tests SHALL pass unchanged. The pre-existing environment failure in `atlasAssets.test.ts` is recorded at the baseline and is out of scope.

**REQ-P10-05** No dependency, `overrides` or `package.json` change SHALL be made.

**REQ-P10-06** `npm test`, `npm run lint`, `npx tsc -b` and `npm run build` SHALL pass, run separately, at the end of every code task, compared with the baseline in task 0.

---

## 4. Acceptance summary

| Scenario                                 | Expected result                                                                         |
| ---------------------------------------- | --------------------------------------------------------------------------------------- |
| Existing player, first load after update | Migration prompt. Naming them keeps all their progress, which is identical to before.   |
| New device                               | The Opening and Intro as today, then "Create your explorer", then the Atlas.            |
| Two explorers                            | Each sees only their own visited kingdoms, lanterns, rounds, finales and Atelier shelf. |
| Five explorers                           | The full-slots message. No way to make a sixth.                                         |
| Parent removes an explorer               | Only that explorer's record and key are gone. Everyone else is untouched.               |
| Refresh in a kingdom                     | Same explorer, same kingdom, no selection screen.                                       |
| Damaged `nevermore-profiles`             | Recovers without a crash, and no progress key is deleted.                               |
| Roll back to the previous build          | The first explorer's progress is still there.                                           |
