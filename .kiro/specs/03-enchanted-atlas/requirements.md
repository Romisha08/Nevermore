# Spec 03 — Enchanted Atlas: Requirements

## Nevermore: The Curious Children's Society

**Version:** 0.6
**Status:** Approved (v0.5), with platform priorities updated in v0.6 (desktop and laptop primary, phones secondary, tablets not required). Design v0.3 and the revised tasks await your approval. Implementation has NOT started.

**Revision 0.6:** Platform priorities. Primary: desktop and laptop (Windows and standard PC and laptop screen sizes). Secondary: phones, where practical, with a responsive layout and usable basic navigation. Not required: dedicated tablet optimisation, tablet-specific testing or tablet performance guarantees. Changed only where a requirement named a tablet: REQ-A10-01, A10-02, A10-09, A01-03, A05-02, A11-01, A11-02, A15-01, A15-04, goal 5 and decision D3. Added decision D14. No feature, state, art layer or phone behaviour was removed.

**Revision 0.5:** Added: AtlasStub retained as legacy, test-only code (REQ-A01-06); fixed ring layout (REQ-A02-09); Morrow's welcome limited to the first arrival and silent on every return (REQ-A08-02, A08-03, A08-08); lite-mode signals and performance measurement (REQ-A10-04, A10-09 to A10-11); stage and dock rules (REQ-A11-05 to A11-07); the Atlas does not read `hasSeenOpening` (REQ-A13-03).

**Revision 0.4:** Confirmed the four v0.3 assumptions as decisions (visited only on Enter; no completion screen; fixed reading order; `challengesCompleted` and `unlockedAt` unused). Added: unvisited kingdoms must be clearly interactive (REQ-A04-08), no compulsory route (REQ-A04-09), no completion moment (REQ-A04-11), reading order rule (REQ-A06-01, A06-01a), and the store-fields rule (REQ-A04-12).

**Revision 0.3:** D1 changed. All six kingdoms are open from the start and can be explored in any order. Each kingdom's visited status is tracked independently and persisted locally. Sequential unlocking, locked kingdoms and challenge-based access are removed (REQ-A04 rewritten; D4 no longer applies). Visited kingdoms get a subtle indicator and unvisited kingdoms keep a mysterious look.

**Revision 0.2:** Applied decisions D2–D10: phones added to scope with responsive scaling and optional pan/zoom (REQ-A05, A10, A11); no realm characters on the Atlas (REQ-A03-04); non-modal info panel (REQ-A05-07); `markVisited` on actual entry (REQ-A13-02); placeholder audio through the existing generator (REQ-A09-07).

**Depends on:** Spec 01 Foundation (frozen), Spec 02 Opening Experience (approved, untouched)

**Routes covered:** `/atlas`

---

## 1. Feature Specification

### 1.1 Purpose

The Enchanted Atlas is the central world map. It replaces the `AtlasStub` at `/atlas`. A child arrives from "Begin Adventure" (or "Continue to the Atlas") and sees one continuous illustrated world: a central castle island, six kingdoms around it, and golden roads running from the castle to each kingdom. The child taps a kingdom, learns what it is, and enters it. Any kingdom can be entered at any time, in any order.

The map should feel like an old atlas that has come alive, not a level-select screen.

### 1.2 Goals

1. One continuous world, not six cards or six screens.
2. Touch-first, and fully usable by keyboard, mouse and screen reader.
3. Free exploration: the child chooses where to go. The map never enforces a fixed journey and never feels like punishment.
4. Atmosphere that matches the approved gothic-fairytale identity: warm inside its darkness.
5. Smooth on an ordinary Windows laptop and desktop (primary) and usable on phones (secondary), with a lighter fallback for weaker devices.
6. No change to the approved Opening Experience, realm names, themes or characters.

### 1.3 Non-goals

- Realm hubs and realm activities (Spec 04 onward). Entering a kingdom goes to the existing `/realm/:realmId` stub.
- Sequential unlocking, locked kingdoms, challenge-based access restrictions, rewards, scores or completion tracking beyond each kingdom's visited status.
- Final illustrated artwork and final mastered audio. This spec uses replaceable placeholders, like Spec 02.
- Changes to Morrow's approved appearance.
- Settings screen, parent dashboard, accounts or cloud save.

### 1.4 Findings from inspecting the project

| Area       | What exists today                                                                                                                                                                                                                               | Consequence for Spec 03                                                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route      | `/atlas` renders `AtlasStub` in `RouteStubs.tsx`. `src/scenes/Atlas/index.ts` is an empty export.                                                                                                                                               | Replace the stub. Only the `/atlas` element in `routes.tsx` changes.                                                                                          |
| Realm data | `realmRegistry` holds all six configs: `id`, `name`, `tagline`, `educationalTheme`, `colorPalette`, `audio`, `placeholderIcon`.                                                                                                                 | The Atlas reads realm names and taglines from the registry. It does not hard-code them.                                                                       |
| Progress   | `progressStore` (persisted as `nevermore-progress`) has per-realm `visited`, `challengesCompleted`, `unlockedAt`, plus `hasSeenOpening`. `markVisited` sets `visited` and the first-visit timestamp.                                            | **No unlock rules exist, and none are added (D1).** The existing `visited` flag, set by `markVisited`, is all the Atlas needs. No store changes are expected. |
| Audio      | `audioManager`, `soundscape.ts`, `useSoundscape`, `soundCatalog`. `ui.realm-select` and `ui.realm-enter` events exist but have no files yet (missing files fail silently). Placeholder WAVs come from `scripts/generate-placeholder-audio.mjs`. | Reuse the soundscape system. New Atlas sounds are `SfxEvent` entries.                                                                                         |
| UI         | `Button`, `DialogBox`, `Modal` (no focus trap yet), `Morrow` (final art, moods `idle`/`speaking`/`happy`), `Transition`, `AudioControls`.                                                                                                       | Reuse. The info panel must not rely on the Modal's missing focus trap.                                                                                        |
| Art        | Placeholder realm icons at `src/assets/realms/<id>.svg`. Layered 1600×900 SVG scene convention from Spec 02.                                                                                                                                    | The design decides whether the Atlas follows this convention (D2, D3).                                                                                        |
| Stack      | Frozen: React 19.1, Vite 6, Framer Motion, Zustand, Howler, React Router 7. **No Three.js or React Three Fiber.**                                                                                                                               | Any 3D option needs dependency approval at the design review.                                                                                                 |
| Characters | Approved characters exist for three realms only.                                                                                                                                                                                                | Resolved by D6: no realm characters on the Atlas.                                                                                                             |

---

## 2. Requirements

EARS notation. Numbering: `REQ-A<group>-<item>`.

### REQ-A01 — Route and Entry

**REQ-A01-01** The `/atlas` route SHALL render the Enchanted Atlas in place of `AtlasStub`. The scene SHALL be lazy-loaded, so the Opening routes do not download Atlas code.

**REQ-A01-02** The Opening scenes (`/`, `/intro`) and their files SHALL NOT be modified. Existing Opening tests SHALL still pass.

**REQ-A01-03** When the child arrives from "Begin Adventure" or "Continue to the Atlas", the Atlas SHALL show a visible first frame within 1 second on an ordinary laptop, with no blank or white screen. A gentle themed loading state SHALL be shown if artwork is still loading.

**REQ-A01-04** The Atlas SHALL be wrapped in the shared `Transition` component.

**REQ-A01-05** When a `RealmId` is not recognised, the Atlas SHALL ignore it. Routing for unknown paths stays as in Spec 01.

**REQ-A01-06** The `AtlasStub` export in `RouteStubs.tsx` SHALL be retained, with its behaviour unchanged, because approved Spec 02 tests import it. It SHALL carry a comment marking it legacy and test-only. No application source file other than `RouteStubs.tsx` SHALL import or render it, and the live `/atlas` route SHALL render the Enchanted Atlas. Automated tests SHALL enforce both statements.

---

### REQ-A02 — World Layout

**REQ-A02-01** The map SHALL be one continuous world containing a central island and six kingdom landmasses. It SHALL NOT be presented as six separate screens or a grid of cards.

**REQ-A02-02** The central island SHALL contain a visually prominent castle of the Curious Children's Society. The castle SHALL be recognisably the same castle as in the Opening (friendly storybook silhouette, tall central tower, turrets, warm amber windows).

**REQ-A02-03** Each of the six landmasses SHALL have a different silhouette, so a child can tell the kingdoms apart by shape alone, without reading text.

**REQ-A02-04** Six golden roads SHALL run from the castle to the six kingdoms. Each road SHALL be continuous, visible at all times (including for unvisited kingdoms), and geographically plausible, crossing water only by bridges.

**REQ-A02-05** Landmasses SHALL be separated by dark rivers or ocean, and connected by ancient stone bridges.

**REQ-A02-06** Each kingdom's main landmark SHALL be visible at once and not overlapped by scenery, ships, fog or other decoration.

**REQ-A02-07** The map SHALL include environmental details: ruined towers, stone bridges, ships on dark water, small islands and rocky coasts, glowing lights, magical vegetation, fog and moonlight. These details SHALL be decorative, hidden from assistive technology, and SHALL NOT overlap any interactive region.

**REQ-A02-08** The map SHALL avoid crowding. Interactive landmarks SHALL remain the highest-contrast, most visible elements.

**REQ-A02-09** The castle SHALL be at the centre of a 2200×2200-unit world artboard, at (1100, 1100). The six kingdoms SHALL be placed on a ring of radius 700 around it, at 330°, 30°, 90°, 150°, 210° and 270° measured clockwise from north, in the order The Whispering Wilds, The Midnight Athenaeum, The Clockwork Crypt, The Thornveil Conservatory, The Peculiar Atelier, The Hollow Hearth. The six roads SHALL have equal width and brightness.

---

### REQ-A03 — The Six Kingdoms

Names, themes and characters are exactly as approved. Names and taglines come from `realmRegistry`. The row order below is a list order only. It implies no journey or recommended sequence.

| #   | Kingdom (id)                                          | Landmark on the map     | Required look                                                  |
| --- | ----------------------------------------------------- | ----------------------- | -------------------------------------------------------------- |
| 1   | The Whispering Wilds (`whispering-wilds`)             | Ancient Whispering Tree | Enchanted forest, twisted branches, mushrooms, streams         |
| 2   | The Midnight Athenaeum (`midnight-athenaeum`)         | Towering gothic library | Moonlit mountains, tall towers, glowing windows                |
| 3   | The Clockwork Crypt (`clockwork-crypt`)               | Grand Clockhouse        | Mechanical valley, giant gears, Victorian industrial buildings |
| 4   | The Thornveil Conservatory (`thornveil-conservatory`) | Moonflower Conservatory | Gothic greenhouse, enchanted gardens, unusual plants           |
| 5   | The Peculiar Atelier (`peculiar-atelier`)             | Grand Inventorium       | Inventor district, odd towers, workshops, whimsical buildings  |
| 6   | The Hollow Hearth (`hollow-hearth`)                   | Hollow Hearth Mansion   | Welcoming village, warm glowing windows                        |

**REQ-A03-01** Each kingdom SHALL show its named landmark and the visual identity listed above.

**REQ-A03-02** Each kingdom SHALL use its `colorPalette` from the realm config as its accent, so colours come from `tokens.ts` and no new hex values are invented.

**REQ-A03-03** Each kingdom SHALL be visually distinct in architecture, environment and atmosphere while sharing the Atlas's lighting, palette family and illustration style.

**REQ-A03-04** The Atlas SHALL NOT change any realm's name, theme or character. The Atlas SHALL NOT display any realm character (Salem, Professor Quill, Tick-Tock or others) on the map, in the info panel or in dialogue art (D6). Morrow is the only character shown.

---

### REQ-A04 — Free Exploration and Visited Status

Approved progression (D1, revised): there is none. All six kingdoms are open and accessible from the first moment, and the child may explore them in any order, with no prerequisites. The Atlas tracks which kingdoms the child has visited so it can show a subtle indicator.

"Visited" means the child pressed "Enter" on that kingdom and actually entered it (D5), recorded as `visited` for that realm in the progress store. Selecting a kingdom, opening its panel, focusing it or closing the panel does not count. A kingdom becomes visited only on that "Enter" action.

Two child-facing visual states. Both are fully interactive and enterable:

- **Unvisited** (`unvisited`): keeps its mysterious look: softly misted, a faint violet glow, details half-hidden in the dusk.
- **Visited** (`visited`): the same kingdom with a subtle visited indicator, such as a small lit lantern or a warm glow on its landmark windows.

**REQ-A04-01** All six kingdoms SHALL be enterable from the first launch of the Atlas, on a fresh save, with no prerequisite. No kingdom SHALL be disabled, hidden, gated or non-interactive at any time.

**REQ-A04-02** The Atlas SHALL NOT implement sequential unlocking, locked or veiled-and-blocked kingdoms, unlock rules, challenge-based access restrictions, or any condition (such as score, streak, timer or completed activity) that limits entering a kingdom.

**REQ-A04-03** Each kingdom's visited status SHALL be tracked independently of the others. Visiting one kingdom SHALL NOT change the appearance, availability or status of any other kingdom.

**REQ-A04-04** The visited status SHALL be read from the existing persisted progress store (`realms[id].visited`), which saves to `localStorage` only. Components SHALL read it through `useProgress`. No separate unlock or state-derivation logic is required.

**REQ-A04-05** A returning child SHALL see exactly the same visited indicators they had when they left, after a reload or a return from a kingdom, with no replay of any effect.

**REQ-A04-06** A visited kingdom SHALL show a subtle, permanent visited indicator. The indicator SHALL NOT rely on colour alone (WCAG 1.4.1): it SHALL also differ by shape or icon, and be named in text. It SHALL be noticeable on a second look but SHALL NOT dominate the landmark or hide it. It SHALL stay once earned. The only exception is `resetProgress()`, which resets everything (Spec 01 REQ-F06-05).

**REQ-A04-07** The visited indicator SHALL be communicated by more than colour: by a shape or icon, a text label in the info panel, and the accessible name (REQ-A06-03). The indicator SHALL meet 3:1 non-text contrast against what is behind it.

**REQ-A04-08** An unvisited kingdom SHALL keep its mysterious appearance (misty and softly glowing) but SHALL be clearly interactive: its landmark outline, road and name stay readable, its glow invites a tap, and it shows the same affordances as a visited kingdom (a visible focus ring, a pointer cursor for mouse users, and a gentle press response). The mist SHALL never hide the landmark or make it look unavailable. The mysterious look SHALL NOT resemble a disabled or locked control: no padlocks, chains, greyed-out styling, red or "X" imagery, reduced opacity that suggests "unavailable", or the words "locked", "blocked", "denied" or "forbidden" in any child-facing text or accessible name.

**REQ-A04-09** The Atlas SHALL encourage free exploration. It SHALL NOT impose a compulsory route, highlight a "next" or "recommended" kingdom, number the kingdoms as steps, draw a path through them in a fixed order, show a progress bar or completion percentage (for example "3 of 6"), or use wording such as "next", "first" or "finish". All six roads from the castle SHALL look equally inviting. Morrow's wording SHALL invite the child to choose any kingdom (REQ-A08).

**REQ-A04-10** Both states SHALL have the same interaction: select, read the info panel, and choose "Enter". A visited kingdom can be entered again any number of times.

**REQ-A04-11** When all six kingdoms have been visited, the Atlas SHALL show nothing special: no celebration, completion screen, badge, banner, message or change of scenery. The map simply shows six visited indicators and stays fully explorable.

**REQ-A04-12** The Atlas SHALL NOT read or write `challengesCompleted` or `unlockedAt`, and SHALL NOT change their meaning or shape. They remain unchanged in the progress store for later specs. The Atlas SHALL only read `visited` and call `markVisited`.

### REQ-A05 — Interaction

**REQ-A05-01** Each kingdom landmark SHALL be a real interactive control. A tap, click, Enter or Space SHALL select it.

**REQ-A05-02** Every interactive region (the six landmarks and the castle) SHALL have a hit area of at least 44×44 CSS px (WCAG 2.5.5) at every zoom level the child can reach, including the whole-map overview on a 1280 × 720 desktop window. Landmarks SHALL aim for 56×56 px or larger, SHALL NOT be smaller than the visible landmark art, and SHALL NOT overlap each other's hit areas. Where the whole-map overview would make a hit area smaller than 44 px (phones), REQ-A05-12 applies.

**REQ-A05-03** Selecting a kingdom SHALL open an info panel showing: the kingdom name, its tagline, one short child-friendly sentence about what the child can do there, its status ("Not explored yet" or "Visited"), and an "Enter" button. The "Enter" button SHALL be shown for every kingdom.

**REQ-A05-04** The info panel SHALL NOT enter the kingdom automatically. Entering SHALL need a separate, explicit "Enter" action, so an accidental tap never leaves the map.

**REQ-A05-05** The "Enter" button SHALL use the shared `Button` (primary variant, at least 56 px tall). Activating it SHALL play `ui.realm-enter`, call `markVisited(realmId)` (REQ-A13-02) and navigate to `/realm/<id>`.

**REQ-A05-06** The info panel SHALL have a clear "Close" or "Back to the map" control. Tapping an empty part of the map or pressing Escape SHALL also close it. Closing SHALL return focus to the landmark that opened it.

**REQ-A05-07** The info panel SHALL be non-modal (D7): it SHALL NOT use `aria-modal`, SHALL NOT trap focus, SHALL NOT block the rest of the map, and SHALL NOT hide the selected landmark. The panel SHALL NOT depend on the `Modal` component. Focus SHALL move to the panel when it opens and return to the landmark when it closes (REQ-A05-06). The panel SHALL be a labelled region (`role="region"` with an accessible name).

**REQ-A05-08** No interaction SHALL depend on hover. Hover MAY add a subtle highlight for mouse users, but no information or action SHALL be hover-only.

**REQ-A05-09** The castle SHALL be tappable. Tapping it SHALL bring up Morrow with a short, friendly line. The castle SHALL NOT be a navigation target.

**REQ-A05-10** The selected kingdom SHALL be visibly highlighted (glow and outline, not colour alone). Only one kingdom is selected at a time.

**REQ-A05-11** The Atlas SHALL NOT offer any control that takes the child outside the application (no external links).

**REQ-A05-12** Where a viewport is too small for the overview to keep hit areas at 44 px or more (phones), the Atlas SHALL provide optional pan and zoom (D3). Every pan and zoom action SHALL have a single-finger or single-pointer alternative: visible zoom in, zoom out and "Show the whole map" buttons that meet the 44 px touch target, and drag to pan. Pinch and wheel MAY be supported as extras but SHALL NOT be the only way. Keyboard users SHALL be able to pan and zoom with keys. Exploring the map SHALL NOT require any gesture beyond a tap or drag.

**REQ-A05-13** Pan and zoom SHALL keep the map inside sensible bounds, so the child can never pan to empty space or lose the map. The "Show the whole map" control SHALL always return to the overview in one tap. Zoom SHALL be limited to a range at which every landmark hit area reaches at least 44 px, and no further than needed to avoid blurry art.

**REQ-A05-14** Moving keyboard focus to a landmark, or choosing a kingdom from the list (REQ-A06-04), SHALL bring that landmark fully into view if it is panned out of view. Under reduced motion this SHALL be an instant move.

**REQ-A05-15** On phones, the Atlas SHALL provide a visible, non-pan way to pick any kingdom (for example a "Kingdoms" button listing the six), so reaching a kingdom never depends on finding it by panning.

---

### REQ-A06 — Keyboard, Screen Reader and Accessibility

**REQ-A06-01** All controls SHALL be reachable by keyboard in this fixed reading order: the castle first, then the six kingdoms clockwise around the castle starting from The Whispering Wilds (The Whispering Wilds, The Midnight Athenaeum, The Clockwork Crypt, The Thornveil Conservatory, The Peculiar Atelier, The Hollow Hearth), then the info panel when open, then the pan and zoom controls, with `AudioControls` last.

**REQ-A06-01a** This order is a reading order only. It SHALL NOT be shown as a visual sequence: no numbers, arrows, connected path or other sequence cue. The same order SHALL be used for the screen-reader list (REQ-A06-04) and the phone "Kingdoms" picker (REQ-A05-15). The map layout SHALL place the six kingdoms around the castle so this order runs clockwise; which kingdom sits at the starting position is a design choice.

**REQ-A06-02** Every interactive element SHALL show the Spec 01 focus ring (WCAG 2.4.7). The focus ring SHALL stay visible against both dark water and light parchment.

**REQ-A06-03** Each kingdom control SHALL have an accessible name that includes the kingdom name and its visited status, for example "The Midnight Athenaeum, not explored yet" or "The Thornveil Conservatory, visited".

**REQ-A06-04** The six kingdoms SHALL be exposed to screen readers as a list of six items in the keyboard order, independent of the map's drawing order.

**REQ-A06-05** The scene SHALL have one accessible description of the map (for example "A map of a magical world with a castle in the middle and six kingdoms around it"). Decorative layers SHALL be `aria-hidden="true"`.

**REQ-A06-06** When a kingdom is selected, the info panel content SHALL be announced through a polite live region. The kingdom's visited status SHALL be part of that announcement.

**REQ-A06-07** All text SHALL meet WCAG 2.1 AA contrast (4.5:1 normal, 3:1 large) against its actual background, including over water and mist. Text over artwork SHALL sit on a backing panel.

**REQ-A06-08** Text SHALL meet the Spec 01 minimums (body 16 px, UI 14 px) and SHALL remain legible when the browser text size is increased to 200%.

**REQ-A06-09** Map labels drawn in the artwork SHALL NOT be the only place a kingdom's name appears. Names SHALL be real text.

**REQ-A06-10** `lang="en"` SHALL remain set on the document. Child-facing text SHALL use simple words suitable for age 5.

---

### REQ-A07 — Motion and Visual Effects

**REQ-A07-01** Ambient effects (drifting fog, glowing lights, flickering windows, sailing ships, water shimmer) SHALL be loops using only `transform` and `opacity`, following the `design-system.md` ambient conventions. Any duration outside 2–8 s (for example slow fog and ships) SHALL be recorded as an approved exception in `design-system.md` during design.

**REQ-A07-02** The Atlas SHALL contain no flashing, strobing or sudden brightness changes, and no more than 3 flashes in any 1-second period (WCAG 2.3.1). Lightning SHALL NOT appear on the Atlas.

**REQ-A07-03** Under `prefers-reduced-motion: reduce`, drifting, sailing, camera moves and parallax SHALL be replaced by static or opacity-only states. Every function SHALL still work.

**REQ-A07-04** Camera movement, if any (including animated pan and zoom), SHALL be slow, user-initiated or one-off (for example a gentle intro drift), SHALL NOT cause motion sickness through fast zooms or spins, and SHALL be skippable by the child's first input. Under reduced motion, pan and zoom SHALL move instantly or fade, with no travelling animation.

**REQ-A07-05** One-off story beats (entry drift, panel enter and exit) MAY use Framer Motion. Looping ambience SHALL stay in CSS or the renderer approved in design.

**REQ-A07-06** No visual effect SHALL be threatening. Ships SHALL look friendly and mysterious, not ghostly or menacing. Ruins SHALL look old and charming, not dangerous.

---

### REQ-A08 — Morrow on the Atlas

**REQ-A08-01** Morrow SHALL appear as the Atlas guide, using the existing `Morrow` component and approved art. The appearance SHALL NOT be changed.

**REQ-A08-02** On the child's first arrival at the Atlas, defined as no kingdom ever having been entered and the welcome not yet having ended in the current page session, Morrow SHALL give a welcome of 3 lines (each 15 words or fewer, age-5 vocabulary) via `DialogBox`, advanced only by the child tapping "Next →" ("Okay!" on the last line). A "Skip" control SHALL end the welcome at any line. Lines SHALL NOT advance on a timer, and the map SHALL stay fully usable during the welcome.

**REQ-A08-03** After the welcome has ended, and on every arrival after at least one kingdom has been entered, Morrow SHALL be present and quiet: idle with a static caption. Morrow SHALL NOT speak, play a sound or trigger a screen-reader announcement on arrival. This includes every return from a kingdom. The welcome SHALL show again only after `resetProgress()` or, in a new page session, while no kingdom has ever been entered. Morrow SHALL speak again only when the child asks (Help, tapping Morrow or the castle, or the dialogue controls).

**REQ-A08-04** Morrow's Atlas wording SHALL invite free choice ("Where shall we explore?") and SHALL NOT direct the child to a particular kingdom or order (REQ-A04-09). Morrow SHALL speak like a kind, curious friend, never as an authority or teacher.

**REQ-A08-05** Morrow SHALL NOT cover any kingdom landmark, road or control. Morrow's position SHALL adapt to the viewport.

**REQ-A08-06** Morrow's dialogue SHALL live in a data file and SHALL be drafted in the design document for your review (D9). Spec 03 SHALL NOT use any AI or language-model chat.

**REQ-A08-07** Morrow's speech SHALL play `character.morrow-speak` as in Spec 02. Every line SHALL also be shown as text.

**REQ-A08-08** Morrow SHALL NOT speak, prompt, nudge or call attention to himself on a timer, or in response to the child selecting a kingdom. Selecting a kingdom SHALL show the info panel only.

---

### REQ-A09 — Audio

**REQ-A09-01** On arrival the Atlas SHALL claim a soundscape using the existing `useSoundscape`/`soundscape.ts` (a calm, mysterious Atlas music bed and 0–2 light ambience layers such as distant water). It SHALL crossfade from the Society hall soundscape without a silent gap.

**REQ-A09-02** Selecting a kingdom SHALL play `ui.realm-select`. Entering SHALL play `ui.realm-enter`. Any other new sound SHALL be a named `SfxEvent` in `soundCatalog.ts`. Components SHALL NOT reference file paths.

**REQ-A09-03** All Atlas audio SHALL follow `child-safety.md`: soft, no sudden loud sound, no buzzer or failure sound, no horror tropes, seamless loops. No thunder on the Atlas. SFX SHALL peak at or below the music bed.

**REQ-A09-04** Selecting a kingdom SHALL use the same soft select sound whether it is visited or not. No kingdom SHALL have a different or negative sound.

**REQ-A09-05** Every audio cue SHALL have a visual counterpart. The Atlas SHALL be fully usable with sound muted or blocked.

**REQ-A09-06** When the child leaves `/atlas`, Atlas-only audio SHALL stop or crossfade to the next scene's soundscape.

**REQ-A09-07** Missing audio files SHALL fail silently (Spec 01 REQ-F07-06). Placeholder Atlas audio (a music bed, up to two ambience layers, and the `ui.realm-select` and `ui.realm-enter` sounds) SHALL be generated by extending the existing dependency-free `scripts/generate-placeholder-audio.mjs`, deterministically and using only Node built-ins (D8). Final files SHALL replace them at the same paths with no code change.

---

### REQ-A10 — Performance, Devices and Fallbacks

**REQ-A10-01** Platform priorities. **Primary:** desktop and laptop, meaning Windows PCs and standard laptop and monitor sizes from 1280 × 720 up to 3440 × 1440 and 4K, with display scaling of 100–200%. Visual quality, performance, interaction and every acceptance gate are decided on this platform. **Secondary:** phones from 360 px wide, where practical, through responsive scaling, a usable layout and basic navigation (select, enter, the kingdom picker, and zoom buttons), with no frame-rate or visual-parity guarantee (REQ-A05-12 to A05-15). **Not required:** dedicated tablet optimisation, tablet-specific testing or tablet performance guarantees. A tablet simply receives the responsive layout.

**REQ-A10-02** Ambient animation SHALL stay smooth: 60 fps target and no frame longer than 50 ms during interaction on an ordinary laptop.

**REQ-A10-03** Interaction response (tap to visible selection) SHALL be under 100 ms.

**REQ-A10-04** The Atlas SHALL provide a lower-detail mode (fewer ambient elements, no parallax, simpler fog, static ships) that applies automatically when the device is judged weak, when `prefers-reduced-motion` is set, or when frame rate stays low. The mode SHALL keep every function and every landmark. Lite mode SHALL be chosen when any of these is true: low reported device memory or core count, the Save-Data hint, WebGL unavailable or software-rendered, a lost WebGL context, or a runtime frame monitor seeing sustained slow frames (design §11.4). A QA override `?atlasDetail=lite` or `?atlasDetail=full` SHALL exist and SHALL NOT be shown in the interface.

**REQ-A10-05** Ambient animated elements SHALL be bounded, with limits fixed in design (for example no more than N fog layers, M ships, K particles), and SHALL NOT trigger layout on each frame.

**REQ-A10-06** If any GPU/WebGL rendering is used and cannot start (unsupported browser, lost context, blocked), the Atlas SHALL fall back to a complete, interactive 2D version automatically, with no error shown to the child.

**REQ-A10-07** Atlas artwork and code SHALL load without blocking the first visible frame. A total payload budget for the Atlas route SHALL be set in design and verified at build time. The existing app's baseline (JS 446 kB, 143 kB gzip, from `DEPENDENCIES.md`) SHALL NOT grow for routes other than `/atlas`.

**REQ-A10-08** Leaving the Atlas SHALL release all its timers, listeners, animation loops and GPU resources.

**REQ-A10-09** Atlas performance SHALL be measured on the desktop and laptop classes D1 to D3, plus a phone usability pass (real devices, or simulated with the simulation stated) using the script and pass criteria in design §11.6. The results, including an A/B comparison of the WebGL sea against the CSS sea, SHALL be reported before sign-off.

**REQ-A10-10** A QA performance overlay SHALL appear only when `?atlasPerf=1` is present. It SHALL store nothing, make no network request, and not be loaded otherwise.

**REQ-A10-11** The WebGL sea SHALL be decoration only. A complete CSS sea SHALL always be mounted beneath it. The canvas SHALL be capped at 1 million pixels and about 24 frames per second, SHALL pause when the page is hidden, SHALL release its context on unmount, and SHALL be replaced by the CSS sea, with no message, on failure or context loss.

---

### REQ-A11 — Responsiveness

**REQ-A11-01** The Atlas SHALL work from 360 px wide phones to 3440 px wide ultrawide desktops (display scaling 100–200%), in portrait and landscape, without distorting the artwork.

**REQ-A11-02** On desktops and laptops, and in any window 768 px wide or more, the default overview SHALL show the complete archipelago: the castle island, all six kingdoms, and their roads, with no kingdom or landmark cropped (D3). Where the screen shape leaves spare space, the Atlas SHALL fill it with extended ocean or sky scenery, not blank bars, and SHALL NOT crop kingdoms to do so.

**REQ-A11-02a** On phones (360–767 px wide), the Atlas SHALL scale the whole map to fit as the default overview, and SHALL offer optional pan and zoom (REQ-A05-12 to A05-15). No kingdom SHALL be cropped out of reach, and every kingdom SHALL be selectable at a hit area of at least 44 px.

**REQ-A11-02b** The Atlas SHALL NOT make landmarks "too small to select": no landmark SHALL be presented with a hit area under 44×44 px in any view.

**REQ-A11-03** Controls (`AudioControls`, "Help", info panel) SHALL NOT cover landmarks and SHALL stay inside the viewport and safe areas.

**REQ-A11-04** Resizing or rotating the device SHALL keep the current selection and state, with no reload and no lost progress. The pan and zoom position SHALL stay valid after a resize (re-clamped to the new bounds).

**REQ-A11-05** Layers SHALL stay aligned at every aspect ratio. The Atlas SHALL use a 2200×2200 world artboard scaled to fit the map area, with a full-viewport sea filling the remaining space, as set out in design amendment A1 (§14). The 1600×900 artboard and safe area remain in force for the Opening and Society scenes.

**REQ-A11-06** The map area and the dock SHALL NOT overlap. The dock SHALL have a fixed size that does not change when a kingdom is selected, so the map never moves or rescales on selection. The dock SHALL be transparent apart from its cards.

**REQ-A11-07** At the viewports listed in design §9.3, the dock SHALL cost the map no more than 7% of its side length compared with a full-screen map. The idle dock SHALL be a single compact row of about 80 px. The bottom row of any dock card SHALL leave a 68 px right gutter so `AudioControls` is never covered.

---

### REQ-A12 — Child Safety and Privacy

**REQ-A12-01** The Atlas SHALL contain no ads, purchases, public chat, open AI chat, user-generated sharing, external links, analytics or third-party scripts.

**REQ-A12-02** The Atlas SHALL contain no jump scares, gore, frightening characters, countdowns, time limits, leaderboards or comparisons with other children.

**REQ-A12-03** The Atlas SHALL contain no wording such as "wrong", "failed", "locked" or "mistake". Status wording SHALL be warm and encouraging (for example "Not explored yet", "Visited").

**REQ-A12-04** Atlas state SHALL be saved only in `localStorage` and never transmitted.

---

### REQ-A13 — Progress Persistence and Reuse

**REQ-A13-01** The Atlas SHALL read and write progress only through the existing `progressStore` and `useProgress`. The Atlas SHALL need no new persisted fields and SHALL NOT use `challengesCompleted` or `unlockedAt` (REQ-A04-12). If the design finds one is necessary, it SHALL be added with a default, SHALL load correctly from older saves without migration, SHALL be reset by `resetProgress()`, and SHALL be flagged for your approval at the design review.

**REQ-A13-02** The Atlas SHALL call `markVisited(realmId)` at the moment the child activates "Enter" on a kingdom (D5), before navigating. Selecting a kingdom or opening its panel SHALL NOT call `markVisited`. The Atlas SHALL NOT depend on Spec 04 to record visits.

**REQ-A13-03** The Atlas SHALL NOT read `hasSeenOpening`. Whether the welcome shows SHALL depend only on whether any kingdom has been entered (`visited`) and an in-memory session flag. The Atlas SHALL still load if `hasSeenOpening` is `false` (for example a direct visit to `/atlas`).

**REQ-A13-04** The Atlas SHALL reuse `Button`, `DialogBox`, `Morrow`, `Transition`, `AudioControls`, `useAudio`, `useSoundscape`, `useProgress`, `realmRegistry`, the design tokens and the keyframes. It SHALL NOT duplicate them.

**REQ-A13-05** Realm data SHALL come from `realmRegistry`. The Atlas SHALL NOT import from any `src/realms/<Realm>/` directory directly, and realm directories SHALL NOT import from the Atlas (cross-realm rule).

---

### REQ-A14 — Placeholder Art and Replaceability

**REQ-A14-01** Atlas artwork SHALL be placeholder art that communicates the intended look, organised under `src/assets/scenes/atlas/`, using kebab-case file names.

**REQ-A14-02** Replacing a placeholder with final art at the same path SHALL need no code change. All interactive regions (hit areas) SHALL be defined in a data file, not baked into the art.

**REQ-A14-03** Every meaningful image SHALL have descriptive `alt` or `aria-label` text. Decorative images SHALL be hidden from assistive technology.

**REQ-A14-04** Art placement data (landmark positions, road paths, bridge positions) SHALL live in one typed data file, so all six kingdoms are placed and tested from the same source.

---

### REQ-A15 — Testing and Verification

**REQ-A15-01** Automated tests SHALL cover: `/atlas` renders the Atlas and not the stub; six kingdoms are listed with names from the registry; all six kingdoms are enterable on a fresh save with no prerequisite; visiting one kingdom does not change another's status; each kingdom's visited status is independent and persists across a reload; the visited indicator appears only on visited kingdoms; the unvisited and visited states have no disabled or locked styling and no forbidden words in child-facing text; no "next", "recommended", step number, progress bar or completion percentage appears; tapping a kingdom opens the panel without navigating or calling `markVisited`; "Enter" marks the realm visited, then navigates to `/realm/<id>`; "Enter" is shown for visited and unvisited kingdoms; the panel is non-modal (no `aria-modal`, no focus trap); no realm character art on the Atlas; pan and zoom controls (buttons, bounds, reset, focus brings landmark into view); every hit area is at least 44 px at the smallest desktop overview (1280 × 720) and in the zoom range on a 360 px viewport; the full archipelago is visible without cropping at desktop and laptop sizes; Escape closes the panel and returns focus; keyboard order; accessible names include visited status; reduced motion removes ambient motion; lite-mode selection; that `resetProgress()` clears all visited indicators; that nothing special appears when all six are visited; that `challengesCompleted` and `unlockedAt` are never read or written by the Atlas; that the visited indicator differs from the unvisited state by more than colour; and that the keyboard and screen-reader order matches REQ-A06-01 with no sequence cue on screen; the real `/atlas` route renders the Atlas and not the stub, and `AtlasStub` is mentioned only in `RouteStubs.tsx` and test files; the welcome shows only on first arrival, never advances on a timer, ends on Skip or Okay or any map action, and a return from a kingdom is silent (no line, chime or announcement); the dock keeps the same size idle and with a panel open; the stage layout numbers match design §9.3; the WebGL sea is replaced by the CSS sea on failure, context loss and in lite mode, and draws one frame under reduced motion; the QA overlay is absent without `?atlasPerf=1`.

**REQ-A15-02** Tests SHALL mock Howler and any GPU or network calls.

**REQ-A15-03** All existing tests (Spec 01 and Spec 02) SHALL still pass. `npm test`, `npm run lint`, `npx tsc -b`, `npm run build` and `npm audit --omit=dev` SHALL each exit with code 0.

**REQ-A15-04** Manual verification checklist (design to detail): contrast checks over artwork, a screen reader walk-through, touch on a touch-screen laptop (if available) and a phone, a reduced-motion pass, and a muted pass.

---

## 3. Dependencies on Existing Systems

| System                                                                          | Used for                       | Change needed                                                                                                                                       |
| ------------------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routes.tsx`                                                                    | Mount Atlas at `/atlas` (lazy) | Swap one route element. `AtlasStub` stays exported from `RouteStubs.tsx` as legacy, test-only code (REQ-A01-06). `routes.tsx` no longer imports it. |
| `realmRegistry`, `realm.config.ts`                                              | Names, taglines, colours       | None                                                                                                                                                |
| `progressStore`, `useProgress`, `types/progress.ts`                             | State, persistence             | Read `visited` and call `markVisited`. No change expected.                                                                                          |
| `audioManager`, `soundscape`, `useSoundscape`, `soundCatalog`, `types/audio.ts` | Atlas music and SFX            | New `SfxEvent`s and soundscape data only.                                                                                                           |
| `Button`, `DialogBox`, `Morrow`, `Transition`, `AudioControls`, `Modal`         | UI                             | None. The info panel is non-modal and does not use `Modal` (D7).                                                                                    |
| `tokens.ts`, `tailwind.config.ts`, `keyframes.css`, `global.css`                | Colours and ambient loops      | Possibly new keyframes (drift, ship, water shimmer).                                                                                                |
| `design-system.md`                                                              | Artboard and ambient rules     | Needs amendments (artboard and safe area, ambient durations). Proposed at the design review (D10). Not changed now.                                 |
| `scripts/generate-placeholder-audio.mjs`                                        | Placeholder Atlas audio        | Extension only (D8, approved).                                                                                                                      |
| `DEPENDENCIES.md`, `package.json`                                               | Dependency freeze              | No change in this stage. Any later change needs approval.                                                                                           |

---

## 4. Decisions

### 4.1 Resolved (your decisions)

| ID           | Decision                                                                                                                                                                                                                                                                                                                                                                               | Where applied                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| D1 (revised) | All six kingdoms are unlocked and accessible from the beginning, in any order, with no prerequisites. Each kingdom's visited status is tracked independently and persisted locally. Visited kingdoms get a subtle indicator. Unvisited kingdoms keep their mysterious look. No sequential unlocking, locked kingdoms or challenge-based access. The Atlas encourages free exploration. | REQ-A04-01 to A04-10, A08-04                           |
| D2           | Requirements stay technology-neutral. The design compares SVG, Three.js and hybrid approaches. Visual quality is high priority. Performance and accessibility also matter.                                                                                                                                                                                                             | REQ-A10, section 4.3                                   |
| D3           | The complete archipelago is visible in the desktop and laptop overview (tablet was dropped as a target in v0.6). Phones are supported with responsive scaling and optional pan and zoom. No accidental cropping and no landmarks too small to select.                                                                                                                                                                           | REQ-A05-02, A05-12 to A05-15, A10-01, A11-01 to A11-05 |
| D4           | Superseded by D1 (revised). There are no locked or veiled kingdoms, so no hint-only state exists.                                                                                                                                                                                                                                                                                      | Removed                                                |
| D5           | A kingdom is marked visited when the child actually enters it, not when selecting it.                                                                                                                                                                                                                                                                                                  | REQ-A04 intro, A05-05, A13-02                          |
| D6           | No realm characters on the Atlas.                                                                                                                                                                                                                                                                                                                                                      | REQ-A03-04                                             |
| D7           | Non-modal information panel.                                                                                                                                                                                                                                                                                                                                                           | REQ-A05-07                                             |
| D8           | Placeholder Atlas audio through the existing generator.                                                                                                                                                                                                                                                                                                                                | REQ-A09-07                                             |
| D9           | Morrow's Atlas dialogue is drafted in the design document for review.                                                                                                                                                                                                                                                                                                                  | REQ-A08-06                                             |
| D10          | Design-system and realm-authoring amendments were proposed at the design review and are now applied to the steering files.                                                                                                                                                                                                                                                             | REQ-A07-01, A11-05, section 3                          |
| D11          | Hybrid rendering: illustrated layered world, dependency-free WebGL sea with a CSS fallback, and an HTML control layer. No new dependencies.                                                                                                                                                                                                                                            | REQ-A10-04, A10-09 to A10-11                           |
| D12          | `AtlasStub` retained as legacy, test-only code, unused by the live app.                                                                                                                                                                                                                                                                                                                | REQ-A01-06                                             |
| D13          | Morrow welcomes the child on first arrival only and stays silent on every return. No new persisted field (option W-A).                                                                                                                                                                                                                                                                 | REQ-A08-02, A08-03, A08-08, A13-03                     |
| D14 | Platform priorities: desktop and laptop primary, phones secondary, tablet optimisation, testing and guarantees not required. No feature or visual scope removed. | REQ-A10-01, A10-02, A10-09, A01-03, A05-02, A11-01, A11-02 |

### 4.2 Confirmed assumptions (your v0.3 confirmations)

| #   | Confirmation                                                                                                                                                    | Where applied                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| 1   | A kingdom becomes visited only when the child presses Enter and actually enters it.                                                                             | REQ-A04 intro, A05-05, A13-02 |
| 2   | No special celebration or completion screen when all six kingdoms have been visited.                                                                            | REQ-A04-11                    |
| 3   | The keyboard and screen-reader order is the castle, then the kingdoms clockwise from The Whispering Wilds. It is a reading order only, never a visual sequence. | REQ-A06-01, A06-01a           |
| 4   | `challengesCompleted` and `unlockedAt` stay unchanged. The Atlas must not use them.                                                                             | REQ-A04-12, A13-01            |

Additional requirements you gave, and where they are applied:

| Requirement                                                                             | Where applied                        |
| --------------------------------------------------------------------------------------- | ------------------------------------ |
| Unvisited kingdoms stay mysterious, misty and softly glowing, but clearly interactive.  | REQ-A04-08                           |
| Visited kingdoms have a subtle, permanent indicator that does not rely on colour alone. | REQ-A04-06, A04-07                   |
| No progress bar, compulsory route, recommended next kingdom or completion percentage.   | REQ-A04-09                           |
| Free exploration across all six kingdoms is preserved.                                  | REQ-A04-01 to A04-03, A04-09, A04-10 |

### 4.2a Working assumptions carried forward

These are low-risk and unchanged. Say so if any is wrong.

1. The visited indicator is permanent until `resetProgress()`. Re-entering a visited kingdom is allowed and changes nothing beyond what `markVisited` already does.
2. Phones start from the whole-map overview with a visible way to zoom. The design can propose a different start view for review.
3. The phone range is 360 px wide and up, the same lower bound as Spec 02.

### 4.3 Decided at the design review (design v0.2, approved)

- Rendering: hybrid (illustrated layered world, dependency-free WebGL sea with CSS fallback, HTML control layer). No new dependencies (D11).
- Artboard and safe area: a 2200×2200 world artboard for the Atlas (design amendment A1).
- Unvisited and visited visual treatment: design section 6.
- Lower-detail mode signals, ambient limits and payload budgets: design sections 8.5 and 11.
- Morrow's Atlas dialogue and the six kingdom descriptions: design section 15.
- Morrow's welcome: first arrival only, silent on every return, no new persisted field (option W-A, D13).

---

## 5. Out of Scope

- Realm hubs, activities and educational content (Spec 04 onward).
- Final artwork and final mastered audio.
- Any change to the Opening Experience, Morrow's appearance, the six realm names/themes/characters or the project architecture.
- Any dependency change. The approved design adds none.
- Parent dashboard, settings, accounts, cloud save, localisation.

---

## 6. Process Status

| Step                                             | Status                            |
| ------------------------------------------------ | --------------------------------- |
| Feature spec and requirements                    | **Approved (v0.5)**               |
| Design (including rendering technology decision) | **Approved (v0.2)**               |
| Tasks                                            | Drafted. Awaiting your approval.  |
| Implementation                                   | Not started. Needs task approval. |
