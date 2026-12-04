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

| Slot | Work | Depends on | Est. |
| --- | --- | --- | --- |
| 4.0 | **Three.js install and gates** (design 5.3.4). After you authorise Phase 4, install `three@0.187.0` and `@types/three@0.187.0` exactly (`save-exact`, no `--force`, no `--legacy-peer-deps`), with the resolved set in design 5.3.4 (eight packages). Measure the six gates. Run the standard verification separately (`npm ci`, `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`, `npm audit --omit=dev` and a full `npm audit`). Update `DEPENDENCIES.md` with every package, version, licence and reason. If any gate fails: revert the install, record the result, ship the CSS entrance, skip 4.5s, 4.5a to 4.5e | your authorisation of Phase 4 | 4 h |
| 4.1 | Realm config audio paths, `scene.tsx`, registration, hotspots (690,600), (930,620), (800,360) pass the layout test | 1.x | 1.5 h |
| 4.2a | **Art brief and layer manifest** for your ChatGPT work: per layer the exact box, aspect ratio, pixels, alpha rule, what is allowed and forbidden in the picture (design 5.3.5 intake rules), file names and the manifest `content/layers.ts`; the Crypt palette including `wine-red`; a composite contact-sheet script (`.verify/crypt-composite.mjs`) that stacks whichever of SVG or WebP exists per layer and overlays the hotspot circles | 4.1 | 3 h |
| 4.2b | **SVG placeholder layers and gothic overlays**: one vector placeholder per layer at the same box, taller Clockhouse silhouette, pointed windows, stained-glass panes, ironwork, wine-red banners, 5 curiosity sprites, lamps | 4.2a | 8 h |
| 4.2c | **Painted-layer intake and integration**: validate each file you deliver (WebP, exact size, alpha present where required, budget), the layer loader (decode, swap over the placeholder, progressive order), `check-realm-budget.mjs` extension, up to two revision rounds with you per layer group, and the composite contact sheet with the real art | 4.2b, your art files | 8 h |
| 4.5s | **Still-render harness**: a script that renders the watch and the portal at fixed times in headless Edge at 1366×768 and 1920×1080 and writes PNG stills to `.verify/crypt-stills/` | 4.0 | 1.5 h |
| 4.5b | **Pocket watch** (design 5.3.3): case, bow, crown, chain, dial, raised numerals, hands, crystal, the sleepy face, engraving textures. Stills: closed (front, three-quarter), a face close-up, open | 4.5s | 9 h |
| 4.5c | **Gear mechanism and portal geometry**: five instanced rings with spokes, teeth, rivets and brass and copper materials. Stills: the open mechanism with the rings separated, and the assembled portal. The motion between them is built later in 4.5d | 4.5b | 6 h |
| **Checkpoint 4a** | **Mandatory visual gate. Requires your review of:** (1) the pocket watch stills, (2) the face design and its parameters, (3) the open gear mechanism, (4) the assembled portal, (5) the environment artwork as a layered composite with the hotspot circles drawn on top, at 1366×768, 1920×1080 and a 568×320 crop. If the generated art is not delivered yet, the composite shows the SVG placeholders and this item stays open. **Decisions:** keep, soften or remove the face; accept or change each layer; accept the resolution and format against the measured budget. **No later slot starts until all five items are approved** | 4.0 to 4.2c, 4.5b, 4.5c | |
| 4.3 | `Extrusion` hub gears (at most 6 turning), pendulum, platforms, steam, fog bands, waterfall shimmer, floating numerals; gears stay still at level 0 | Checkpoint 4a | 8.5 h |
| 4.4 | Tick-Tock: head turn up to 40°, eyes, wing plates, chest gears (unchanged) | Checkpoint 4a | 3 h |
| 4.5 | CSS "Through the clockwork" transition (three gear faces, 2.2 s). It is the repeat-entry transition and the fallback for every case in REQ-R13-09 | Checkpoint 4a | 2 h |
| 4.5a | **Entrance engine and progress flag**: decision function (all fallbacks), lazy loader with the 2 s ready rule, the top-level `entranceSeen` progress property with its migration, pure `entranceTimeline.ts`, skip handling (press, key, Skip button), live region, lifecycle and disposal, one-context check, the `three` lint restriction, the Atlas-context wait. Files: `src/realms/ClockworkCrypt/entrance/`, `src/core/types/progress.ts`, `progressStore.ts`, `eslint.realmZones.js` | Checkpoint 4a | 7 h |
| 4.5d | **Choreography**: ring separation and assembly motion, lighting, fog, dust, camera spline, brightness ramp, hand-off to the DOM valley, caption lines | 4.5a, 4.5c | 6 h |
| 4.5e | **Entrance tests and measurement**: timeline, face, fallbacks, skip, lifecycle, flag behaviour, colour-literal scan; `.verify/crypt-entrance-perf.mjs`, `.verify/crypt-entrance-luma.mjs`, memory peak | 4.5d | 5 h |
| 4.5f | **World reveal and songbirds**: the 3 s reveal, six songbirds in three lanes both ways (one-time, first-entry only), perching, numerals fade-in, reuse of the bird in the finale | 4.2c, 4.3, 4.5a | 6 h |
| 4.6 | **Repair the Gears** (as approved) | 4.3 | 5.5 h |
| 4.7 | **Number Bridge** (as approved) | 4.3 | 5 h |
| 4.8 | **Balancing Machine** (as approved) | 4.3 | 5.5 h |
| 4.9 | Finale per §5.3, soft wooden tick no more often than every 1.5 s (as approved) | 4.5f | 3 h |
| 4.10 | Music, two ambience layers, `realm.crypt.gear-lock`. No sound for the entrance. No third layer (as approved) | 4.1 | 1 h |
| 4.11 | Hub tests and performance (animated and layer caps, hotspot layout, budgets, keyboard and DOM interaction) | 4.2c to 4.9 | 3.5 h |
| 4.12 | **Close-out**: the one steering sentence in `design-system.md` (design 5.3.8), `DEPENDENCIES.md` final figures, the protected-files allowed list, notes for `as-built.md` | 4.5e, 4.11 | 1 h |
| | **Phase 4 total** | | **103 h** |

Subtotals: before Checkpoint 4a 41 h (4 + 1.5 + 3 + 8 + 8 + 1.5 + 9 + 6); after it 62 h. Check: 41 + 62 = 103.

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

