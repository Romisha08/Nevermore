# The Awakening Lanterns

Entrance cinematic specification for Phase 7, The Hollow Hearth (Emotional Intelligence kingdom).

Status: **Revision 4, approved by the owner with implementation conditions. Implemented in Phase 7** (see §14 for what was built, what differs and what is still open). _The status line of the specification-only draft read: "No code, art, audio, token, dependency, `tasks.md`, `design.md` or shared-runtime change has been made. Phase 7 implementation is not started and is not authorised."_

Audience: children aged 5–8. Bound by `child-safety`, `design-system`, `coding-standards`, `dependency-policy` and `realm-authoring`.

**Legend.** **[APPROVED]** marks a decision you made in review. **[PROPOSAL]** marks something I filled in that you have not approved. Open items are in §0.2.

---

## 0. Decisions

### 0.1 Approved decisions

**Rounds 1 and 2 (still in force)**

| #   | Decision                                                                                                                                                                                               | Where      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| 1   | **[APPROVED]** Four Hollow Hearth colour tokens with the proposed hexes, and the protected-file allowance. No unrelated token changes.                                                                 | §3.1, §7.1 |
| 2   | **[APPROVED]** `realm.config.ts` keeps rose `#8B2252` and amber `#FFCF7A`. Emerald and blue are lantern illumination. Teal and navy are environmental. The Wilds and Thornveil palettes do not change. | §3         |
| 3   | **[APPROVED]** SVG, CSS and Framer Motion only. No WebGL. No new dependencies.                                                                                                                         | §7         |
| 4   | **[APPROVED]** About 25 s, on the beat windows 0–3, 3–7, 7–11, 11–15, 15–19, 19–22 and 22–25 s.                                                                                                        | §5.1       |
| 5   | **[APPROVED]** Audio: gentle wind from the start, soft lantern chimes and activation sounds, distant village ambience, a soft door-opening hush. No creaking, horror sounds or sudden silence.         | §6         |
| 6   | **[APPROVED] HH1:** a Hollow Hearth-specific entry cap of **26 000 ms**.                                                                                                                               | §5.4       |
| 7   | **[APPROVED]** Narrow Hollow Hearth use of `playSfxHandle`, and the necessary SFX event entries. Other realms are unaffected.                                                                          | §6.4, §7.1 |
| 8   | **[APPROVED]** The full cinematic plays on **every** entry, including refresh. `entranceSeen` is never read or written.                                                                                | §5.4       |
| 9   | **[APPROVED]** No repeat-entry version and no replay control. Still scene is the 1.8 s static fade and writes no flag.                                                                                 | §5.2, §5.4 |
| 10  | **[APPROVED]** The warm-light (P3) exception stays for this entrance. No yellow, purple or amber lantern light.                                                                                        | §3.2       |

**Round 3**

| #   | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Where            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| B1  | **[APPROVED] Threshold dissolve, with a correction.** The child is **approaching** the mansion, not entering it. The doorway's green-blue light fills the frame. The view then dissolves from that light into the actual **outdoor village street** of design §5.6. No interior is shown and nothing implies the hub is inside the mansion. The hub's green-blue tint eases into its rose-and-amber identity. The returning child's saved restoration state is preserved. | §2.4, §5.1, §5.3 |
| B2  | **[APPROVED] The 3.0 fallback.** End scale about 3.0, the door about 28% of the frame width and 83% of its height. Motion is gentle and continuous, within 6% average and 8% peak scale rate. Remaining visual uncertainty is documented for implementation testing.                                                                                                                                                                                                      | §2.1, §2.5       |
| B3  | **[APPROVED]** The Awakening Lanterns replaces "The lantern lights the street". The old entrance is marked superseded and kept as history. No unrelated Phase 7 task is deleted. No estimate changes.                                                                                                                                                                                                                                                                     | §5.5, §11        |
| B4  | **[APPROVED]** No fireplace ambience beneath the outdoor entrance. The approved gentle wind is used during the approach. `RealmShell` audio-layer ordering is not changed. Realm-specific configuration or entrance-owned handling is used, with no effect on other realms. Unapproved cues stay proposals.                                                                                                                                                               | §6.2             |
| B5  | **[APPROVED]** Silent visual playback when browser audio is locked. The cinematic is complete without sound. A gesture may unlock audio but is not needed to understand or finish the entrance, and must not dismiss it by accident.                                                                                                                                                                                                                                      | §5.2, §6.2       |
| B6  | **[APPROVED]** Skip and keyboard and pointer dismissal are kept. The 25 s is a **maximum**, not a mandatory wait. Cleanup and accessibility are preserved.                                                                                                                                                                                                                                                                                                                | §5.2, §6.4       |
| B7  | **[APPROVED]** Preserved: eight lanterns alternating emerald and blue, a maximum lantern scale of 1.5×, the 1.8 s Still scene, no `entranceSeen` reads or writes, the full cinematic on every entry and refresh, the rose-and-amber identity, SVG, CSS and Framer Motion only, no new dependencies, no change to other kingdoms.                                                                                                                                          | throughout       |
| B8  | **[APPROVED, limit]** The 15 proposed SFX event names are **not** approved. At implementation I inspect the existing audio architecture first and then propose the smallest necessary additions.                                                                                                                                                                                                                                                                          | §6.3             |

### 0.2 Open items (all **[PROPOSAL]**)

| #   | Open item                                                                                                                                                                                                                                                  | Proposal                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | **How to keep `fireplace` out of the entrance (B4).** The shell starts the realm's music and its **first** ambience bed at mount, and the config lists `fireplace` first. An entrance cannot reliably stop that bed, because the soundscape re-applies it. | **Realm-specific configuration:** at slot 7.10, list `village-wind` first in the Hollow Hearth's `ambienceLayers`. The shell then plays the gentle wind as the hub bed from mount, which is the approved wind cue, and `fireplace` stays out of the entrance. No shell, shared or other-realm change. I do **not** edit `realm.config.ts` now. The hub may start the fireplace layer itself as the warm sources rise (§5.3). Needs your confirmation. |
| P2  | **Dismissal policy (B5 and B6).** The shell ends an entry on any key or press, which would also end it on the press that unlocks audio, and on Tab while a keyboard user reaches Skip.                                                                     | An entrance-owned filter (§5.2): a short grace period, a first press that unlocks audio without dismissing, Tab and modifier keys that never dismiss, and a 0.4 s visual hand-over. It relies on the entrance's listeners running before the shell's (the Thornveil entrance comment says they do, but I have not run it).                                                                                                                            |
| P3  | **Brightness metric.** My earlier "10% per second" was vague.                                                                                                                                                                                              | Replace it with a mean relative luminance change of at most **0.05 per second** (§4.4).                                                                                                                                                                                                                                                                                                                                                               |
| P4  | **Lantern cap mechanism (B7).** A lantern that stays on screen while the camera reaches 3.0 would be 3× its size.                                                                                                                                          | Lantern positions follow the camera, but each lantern's own drawing (glass, core, bloom) stops growing at 1.5× (§2.3). My revision-3 "lanterns leave the frame first" claim was wrong and is withdrawn.                                                                                                                                                                                                                                               |
| P5  | **Music under the entrance.** The shell also starts the hub's music at mount.                                                                                                                                                                              | Unchanged. Slot 7.10 keeps the Hollow Hearth music quiet and night-suitable. Not verified until audio exists.                                                                                                                                                                                                                                                                                                                                         |
| P6  | **Unapproved cues, screen-reader lines, SFX names, effort.**                                                                                                                                                                                               | Cues S2 to S4 and S6, the seven lines (one reworded for B1) and the 18 h stay proposals. SFX names are withdrawn pending inspection (§6.3).                                                                                                                                                                                                                                                                                                           |
| P7  | **Requirements and design text.** REQ-R01-07 still says 2.5 s, and design §5.6 still describes the old entrance.                                                                                                                                           | HH1 and the supersession are recorded here only. Amend `requirements.md` and `design.md` when you next change them. I have not edited either.                                                                                                                                                                                                                                                                                                         |

---

## 1. Concept

Many small lanterns wake up one at a time along a winding wet cobblestone lane. Each lantern reveals a little more of a sleeping village. The path leads toward a very large old mansion on its hill. Its windows light up, its front door opens, and soft green-blue light pours out and spreads over the whole village. The child is approaching the mansion, and the light carries them into the Hollow Hearth's village street. They never go inside.

Tone: a cosy room seen through a foggy window at night. Mysterious, never menacing.

The lanterns are the main visual focus. Everything else is revealed only by their light and stays dimmer than any lantern.

### 1.1 Welcoming, not frightening (design rules)

- Lantern glass is rounded and friendly. No faces, no flames shaped like eyes.
- Windows are never arranged as a pair of glowing "eyes". Vary window sizes and heights.
- No figures, shadows of figures, or moving shadows.
- Iron gates are open or ajar, with curling ironwork. No closed bars, spikes pointing at the viewer, or cages.
- Houses are crooked in a storybook way, never towering over the viewer.
- Ivy is soft and leafy, with no thorns or reaching tendrils.
- Nothing appears suddenly, moves toward the camera quickly, or stops abruptly.
- No interior of the mansion is ever shown.

---

## 2. Staging

### 2.1 Artboard and camera

- One scene on the shared **1600×900 artboard**, `preserveAspectRatio="xMidYMid slice"`, `object-fit: cover`.
- The door, steps and main windows stay inside the **safe area x 500–1100, y 150–750**. The mansion's roofline and tower may rise above y 150, where a portrait screen crops only sky.
- The camera is a continuous push-in with parallax. Each depth layer scales and translates at its own rate, written to CSS variables (the approved Spec 03 camera exception). No layer scales faster than 1.25× the camera.
- The camera's focus point moves from the frame centre (800, 450) up to the door centre (800, 375), a pan of about 75 units over 19 s.

**Mansion door and facade [PROPOSAL].**

- Door: 150 wide × 250 tall, base at y 500, top at y 250. A short flight of steps runs from y 500 to y 540. The path ends at about y 560.
- Facade: about x 560–1040, with a clock tower above, matching the hub's mansion ("a clock face on its tower", design §5.6).
- The drawing may bleed past the safe area on the left, right and top. The door, steps and windows do not.

**Camera path [APPROVED target, B2].** End scale about **3.0**. Gentle and continuous, with one steady rate of about 5.0% scale per second from 3.0 s to 25.0 s.

| Time (s) | Camera scale | Door width on screen | Door height on screen |
| -------- | ------------ | -------------------- | --------------------- |
| 0–3      | 1.00 (still) | 150 units, 9%        | 250 units, 28%        |
| 11       | 1.49         | 223 units, 14%       | 41%                   |
| 15       | 1.82         | 273 units, 17%       | 51%                   |
| 19       | 2.22         | 333 units, 21%       | 62%                   |
| 22       | 2.58         | 387 units, 24%       | 72%                   |
| 25       | 3.00         | 450 units, **28%**   | 750 units, **83%**    |

- **Limits:** average at most **6%** scale per second in every beat, peak at most **8%**. The path uses about 5.0% on average. Ease in over the first 1.5 s of movement (from 3.0 s) and ease out over the last 0.8 s, so the peak stays near 6%. No other starts, stops or direction changes.
- **Readability over zoom [B2].** I chose a readable composition and smooth movement over a bigger zoom. The door is 21% wide when its windows start to light (19.6 s) and 24% wide as it opens (22 s). The doorway light fills the rest of the frame from 24.0 s (§5.3).
- Both limits and the door sizes are checked by pure tests over the timeline.

### 2.2 Depth layers (back to front)

1. Sky and far dark (midnight navy).
2. Distant rooftops and the mansion silhouette.
3. Far fog.
4. Mid-ground crooked houses, gates, ivy walls.
5. Mid fog.
6. Cobblestone path with lantern light pools and reflections.
7. Lantern posts and floating lanterns.
8. Near fog (thin, bottom edge only).
9. Skip button and screen-reader line (UI, outside the scene).

Layers 1–8 are `aria-hidden` and carry no information that is not also in the text alternative (§9).

### 2.3 Lantern inventory

Eight path lanterns. Positions are layout targets, finalised in the art pass and kept in one data module (as `atlasLayout.ts` does for the Atlas). The path winds in an S-curve through x 650–950, ending at the steps.

| #   | Colour  | Type                       | Approx. (x, y) | Relative size | Starts (s) | Full by (s) |
| --- | ------- | -------------------------- | -------------- | ------------- | ---------- | ----------- |
| L1  | Emerald | Hanging, crooked iron post | (690, 740)     | 1.00          | 0.3        | 3.0         |
| L2  | Blue    | Floating                   | (920, 700)     | 0.88          | 3.0        | 5.4         |
| L3  | Emerald | Hanging, iron post         | (680, 665)     | 0.78          | 3.6        | 6.0         |
| L4  | Blue    | Floating                   | (925, 630)     | 0.70          | 4.2        | 6.6         |
| L5  | Emerald | Hanging, iron post         | (700, 600)     | 0.62          | 4.8        | 7.2         |
| L6  | Blue    | Floating                   | (900, 575)     | 0.55          | 5.4        | 7.8         |
| L7  | Emerald | Hanging, iron post         | (655, 555)     | 0.50          | 6.0        | 8.4         |
| L8  | Blue    | Floating                   | (945, 545)     | 0.45          | 6.6        | 9.0         |

Rules:

- Colour alternates strictly: L1 emerald, L2 blue, and so on. Posts and floating lanterns alternate too.
- Lanterns sit on alternating sides of the path, so the S-curve is readable from position alone. L7 and L8 flank the steps.
- Colour only decorates. Direction is carried by position and order (WCAG 1.4.1).
- Each of the seven lanterns after L1 starts inside the 3–7 s window at a distinct moment. Each takes at least 2.4 s to reach full brightness, so L8 is full at 9.0 s, during Beat 3.
- **Maximum lantern scale 1.5× [APPROVED, B7].** A lantern keeps its place in the world, so its position follows the camera. Its own drawing (glass, core, bloom, pool) scales with the camera only up to 1.5× its starting size and then stops growing. Lanterns near the door therefore stay small beside it. A pure test checks the cap over the layout and the camera path.

### 2.4 Hub composition (inspected)

I read `design.md` §5.6, the Phase 7 slots in `tasks.md`, the current `scene.tsx`, and `RealmShell`, `RealmTransitionShell`, `useRealmShell`, `shellCamera`, `soundscape.ts` and `audioManager.ts`.

**What the hub is.** An eye-level view down a **cobbled village street at dusk, outdoors.** Houses lean in on both sides. The street opens into a square with a fountain, and a great mansion sits on a low hill beyond. Warm light spills from windows. The sky is hushed and moonlit.

| Layer | Content                                                      |
| ----- | ------------------------------------------------------------ |
| L0    | Moonlit sky, soft clouds                                     |
| L1    | **The mansion on its hill, a clock face on its tower, haze** |
| L2    | Far houses, chimneys, a small bridge                         |
| L3    | Village square, fountain, garden beds, a lit bakery          |
| L4    | Cobbles, villagers, Tobias the lamplighter, hotspots         |
| L5    | Near houses with windows and doors                           |
| L6    | Lamp posts and flower boxes at the edges                     |
| L7    | Vignette with a warm pool of light                           |

- **Palette:** `dusk-blue`, `smoky-violet`, `burgundy`, `glow-gold`, `lantern-amber`.
- **Hotspots:** (700, 600), (920, 640) and (810, 380). The mansion clock curiosity is at (800, 130).
- **Restoration:** level 0 has only three windows lit and a dry fountain. At level 3 the square is warm and welcoming. The state is saved, so a returning child sees their own level.
- **Slots:** 7.1 hotspots, 7.2 street, houses, mansion, square and fountain, 7.3 glows, doors, fireplace and floating lanterns, 7.5 the old entry (now superseded, §5.5).
- **Shell behaviour:** `entering` is `true` on every mount. The realm's `Transition` is drawn over the already-mounted hub with only `still` and `onDone`. The hub is blocked until the entry ends, then the camera settles from zoom 1.06 to 1.0 over 1.6 s. `scene.tsx` is still the placeholder, so the hub is not built.

**Reading for B1.** The hub is the village street seen from its start, with the mansion far away on its hill. The entrance walks the same street toward that mansion and stops at its door. The hub is outdoors and never inside the mansion, and the specification shows no mansion interior anywhere.

### 2.5 Remaining visual uncertainty (for implementation testing)

1. Whether a door 24% wide at opening and 28% wide at the end reads clearly enough, especially at 568×320 landscape. On a 390×844 portrait screen the visible width is only about 416 units, so the door fills the width by the end.
2. Whether the doorway light (§5.3) reads as "light pouring out" with the door at 83% height, or needs a larger or brighter spill within §3.2.
3. Whether lanterns capped at 1.5× look too small beside a 450-unit door.
4. Whether the 1.5 s ease-in at 3.0 s and the 0.8 s ease-out look gentle in practice.
5. Whether the mansion's tower and roofline crop acceptably on portrait.
6. Whether the hub's mansion door glow is visible enough from the street at the hub's own scale.

Each is checked with stills and a playable build at 1366×768, 568×320 and 390×844, and **requires your review**.

---

## 3. Colour direction

### 3.1 Approved tokens **[APPROVED]**

| Role                                                | Hex       | Token added to `src/core/tokens/tokens.ts` |
| --------------------------------------------------- | --------- | ------------------------------------------ |
| Emerald lantern light                               | `#176B52` | `COLOR_REALM_HEARTH_EMERALD`               |
| Luminous deep blue (lantern, door and window light) | `#286B9B` | `COLOR_REALM_HEARTH_BLUE`                  |
| Midnight teal (fog, wet stone, ivy)                 | `#173D4A` | `COLOR_REALM_HEARTH_TEAL`                  |
| Midnight navy (sky, deep shadow, start frame)       | `#101D32` | `COLOR_REALM_HEARTH_NAVY`                  |

- Only these four lines are added. No existing token changes. `realm.config.ts` does not reference them.
- Names follow the existing `COLOR_REALM_<REALM>_<ROLE>` pattern, as listed unless you say otherwise.
- The entrance reads them through the realm's own palette module, not by raw hex.
- Thornveil's palette already has an art colour called `emerald` (`#2E8F6A`). The prefix prevents a clash, and neither realm uses the other's.
- `tokens.ts` is on the protected-files list (task 1.0). The allowance is exactly these four lines (§7.1). At implementation I check whether the `@core/tokens` barrel re-exports the new names and whether any test needs a Tailwind mirror. `tailwind.config.ts` mirrors only realm primaries today.

### 3.2 Usage rules

- **Lantern illumination [APPROVED]:** emerald and blue only, with roughly equal lit area over the piece.
- **Emerald is illumination only [APPROVED].** Never foliage, walls, ivy, roofs or any surface.
- **Environment [APPROVED]:** teal and navy are environmental colours. Blue also tints window and door light. Fog, wet stone, sky haze and ivy use teal and navy. The environment is never brighter than the dimmest lantern's bloom.
- **Other kingdoms:** no colour or palette from another kingdom is used, and none changes.
- **Warm-light exception [APPROVED].** Design principle P3 says every dark scene has a warm light source near its focal point. The entrance has none and uses no yellow, purple or amber lantern light. The hub meets P3 through §5.3.
- **Derived tints [PROPOSAL].** A lantern's hot core and bloom may be a lighter tint of the same hue (within about 5°), so the glow reads as light. Each tint is named in the entrance's palette module and needs your approval. A change of hue is a new colour and is not allowed.
- **Banned in lantern light and every glow before the hand-off:** purple, yellow, gold, warm amber, orange, red, pink, white-hot highlights.
- **Mansion windows:** the same two hues, at most **60%** of lantern core intensity.
- **Doorway light:** a mix of emerald and blue only, never white or near-white. Its peak full-frame mean relative luminance is no more than about 0.13, the luminance of `#286B9B`.
- **UI chrome:** the Skip button and focus ring follow the design system (parchment text, `moon-purple` ring). The purple ban applies to scene lighting only.
- **Contrast:** emerald on navy is about 2.6:1 before bloom. That is acceptable because lanterns are decoration and carry no text. The only text on screen is the Skip button, on its own opaque dark backing at 4.5:1 or better.

### 3.3 Identity colours stay put **[APPROVED]**

Rose `#8B2252` and amber `#FFCF7A` stay in `realm.config.ts`, the Atlas and the hub. They appear in the Hollow Hearth only after the hand-off, through §5.3.

---

## 4. Lighting and atmosphere

### 4.1 Lantern awakening (the main effect)

Every lantern wakes in four overlapping stages and never "pops":

1. **Ember (first 0.6 s):** a tiny core at about 5% intensity. The glass and frame are barely hinted.
2. **Swell (0.6 s to about 80% of the ramp):** core and bloom rise on an ease-in-out curve.
3. **Settle (the last part of the ramp):** an overshoot of at most 6% eases back to the resting level.
4. **Breathe (afterwards, continuous):** opacity varies by at most ±8% on a 4–6 s period, a different phase per lantern. Never faster than about 0.3 Hz.

The ramp from off to full is **at least 2.4 s** for every lantern. L1's ramp is 2.7 s. Neighbouring lanterns overlap, so up to four are mid-ramp at once and the path brightens as one smooth wave.

### 4.2 Bloom and falloff

- Core: small, bright, the lantern's own hue.
- Bloom: a radial gradient of radius about 120 artboard units at scale 1.0, about 35% at 0.4 of the radius and 0% at the edge, with a smooth, roughly quadratic falloff and no visible ring.
- Maximum bloom opacity 0.55. No clipping to white.
- Bloom is pre-rendered art on its own layer, animated through `opacity` and `transform` only, with no animated filter or blur.
- Overlapping blooms add (screen blend), but total light stays within the palette hues.

### 4.3 Wet cobblestones

- Dark teal cobbles with rounded stones and a few small puddle patches.
- Each lantern casts a flattened light pool on the path (about 1 : 0.35).
- Each pool has a soft vertical reflection streak, at most 0.35 of the bloom opacity, in the lantern's own colour.
- Where an emerald pool meets a blue pool, they blend into teal. No other hue appears.
- Reflections are separate opacity layers. They do not shimmer or sparkle. Their only motion is a very slow opacity sway tied to the lantern's breathing.

### 4.4 Brightness safety limits (every beat, every mode)

- No flash: no region brightens and dims by a noticeable amount within one second, and never three times in a second (WCAG 2.3.1).
- **[PROPOSAL, P3]** The full-frame mean relative luminance never changes by more than **0.05 per second**, including during Skip and the hand-off.
- Any single light source takes at least **2.4 s** to reach full brightness. The faint distant windows of Beat 5 take at least 2.0 s.
- No glow changes faster than about 0.3 Hz.
- The lit area stays under about 35% of the frame until Beat 7.
- The doorway light is the brightest moment and stays a green-blue mid-tone (§3.2).

### 4.5 Fog

- Three layers (far, mid, near) in midnight teal `#173D4A`, tinted slightly by nearby lantern light, with navy at the edges for depth.
- Starting opacity: far 0.70, mid 0.55, near 0.40. The near layer is a thin bottom-edge band.
- **Parting (Beat 4, 11–15 s)** is a one-off story beat (Framer Motion `animate()`). Each layer slides and thins by about 15–25% of its opacity over 2.6 s. Far starts at 11.0 s, mid at 11.7 s, near at 12.4 s. Fog never disappears, and some always stays around the houses.
- **Ambient drift** is CSS only, in a 35–70 s loop (the approved fog exception), `transform` and `opacity` only.
- No fast swirls, fog "creatures" or faces in the fog.

### 4.6 Particles

At most about **12** tiny motes in total, near lanterns, in lantern colours, slow (2–8 s periods, `transform` and `opacity` only), from 8.0 s. No sparkles, stars, bursts or trails.

---

## 5. Cinematic timeline

### 5.1 The seven beats

The beat windows are **[APPROVED]**. The sub-timings inside them are **[PROPOSAL]**. Beats overlap at their edges because light spreads continuously. Times are seconds from the start. **25 s is the maximum** (§5.2).

| Beat                        | Window (s) | What happens                                                                                                                                                                                                                                                                                                               |
| --------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. The First Lantern        | 0–3        | The frame starts on midnight navy. The wind is audible when audio is unlocked (§6.2). At 0.3 s L1 (emerald) begins to wake and is fully lit at 3.0 s. Camera still.                                                                                                                                                        |
| 2. The Awakening            | 3–7        | The remaining seven lanterns wake individually, alternating blue and emerald: L2 at 3.0, L3 at 3.6, L4 at 4.2, L5 at 4.8, L6 at 5.4, L7 at 6.0, L8 at 6.6 s. The camera begins its push at 3.0 s (§2.1).                                                                                                                   |
| 3. The Winding Trail        | 7–11       | Light pools and wet-stone reflections complete the S-curved path. The whole path is readable by 9.0 s and holds until 11.0 s. Only cobbles and lantern posts are visible. Motes begin at 8.0 s.                                                                                                                            |
| 4. The Fog Parts            | 11–15      | Far, mid and near fog thin (§4.5). Roof silhouettes appear in three depth tiers, nearest first, at 11.4, 12.2 and 13.0 s, each fading in over 2.0 s. Silhouette only.                                                                                                                                                      |
| 5. Camera Follows the Trail | 15–19      | The camera follows the lantern path. Detail fades in tier by tier: open iron gates at 15.0 s, crooked rooftops and ivy-covered walls at 15.8 s, and up to 12 small distant windows from 16.6 to 18.4 s. Windows are dim blue or emerald, at most 40% of lantern intensity, and may finish up to 1.4 s into Beat 6.         |
| 6. The Central Mansion      | 19–22      | The mansion, with its clock tower, emerges from the fog at 19.0 s. Its windows light in three groups (lower, middle, upper) from 19.6, 20.2 and 20.8 s, alternating emerald and blue. The last group finishes at 23.2 s, inside Beat 7.                                                                                    |
| 7. The Door Opens           | 22–25      | The camera keeps approaching. The door swings open on one slow arc from 22.0 to 24.4 s. Soft green-blue light pours out from 22.2 s, and the doorway light fills the frame from 24.0 s. From 24.2 to 25.0 s the view dissolves from that light into the outdoor village street (§5.3). The camera ends at scale about 3.0. |

The spill is a soft trapezoid on the steps, emerald at the edge and blue at the centre. It is a glow only. No room, furniture or figure is visible through the door, and the child does not go inside.

### 5.2 Skip, dismissal, Still scene and reduced motion (preserved)

**Maximum, not a wait [APPROVED, B6].** The entrance lasts at most 25 s and ends earlier whenever the child dismisses it. The shell's own 26 s cap (HH1) is a backstop.

**Skip.**

- The Skip button is on screen from the first frame. It sits on the right, below the realm toolbar row, as Thornveil's does. At least 44×44 px, `font-ui` at least 14 px, parchment text on an opaque night-surface background, visible `moon-purple` focus ring, reachable by keyboard.
- Skip, and every other dismissal below, stops every entrance sound at once, with no fade (§6.4), and hands the picture over as in §5.3.
- If an entrance asset fails to load, the entrance is skipped and the hub opens with a plain fade. No error is shown.

**Dismissal policy [PROPOSAL, P2].** The shell ends any entry on any key or press, in capture listeners on `window`. That is not changed. The entrance registers its own capture listeners on `window` first and, for presses it filters out, stops them reaching the shell's. This serves B5 and B6 together:

1. Skip, a press on Skip, and Escape dismiss at once.
2. For the first 0.8 s, other presses and keys are ignored, so a double-tap or a carried-over press from the Atlas does not end it.
3. Tab, Shift+Tab and modifier keys never dismiss, so a keyboard user can reach Skip.
4. While audio is locked, the first other press or key calls `audioManager.unlock()` and does **not** dismiss. Audio then starts from that moment, and no cue is replayed. The entrance never needs it.
5. Any later key or press dismisses (B6).

**Hand-over on dismissal.** Dismissal never cuts brightness suddenly. The entrance fades over 0.4 s while a navy dim veil over the hub starts at the entrance's current brightness and lifts at no more than 0.05 mean luminance per second (§4.4). Sound stops and the Skip button responds within one frame. The hub becomes interactive when the 0.4 s ends.

**Still scene and reduced motion [APPROVED].** The `still` prop covers both. The mode is decided once, at mount.

- One static frame for **1.8 s**: the composed final state (lanterns lit, mansion lit, door open, soft doorway light) fades up from midnight navy in 0.4 s, holds 1.0 s, and fades into the hub in 0.4 s. Opacity only.
- No camera movement, drift, breathing, bobbing or door swing. No sound cues. The shell's default dismissal applies, with no filter.
- **No entrance-seen flag is written** (§5.4). The hub arrival (§5.3) still applies, with opacity fades only.
- Under `prefers-reduced-motion`, every animated component reads `useReducedMotion()`, and ambient CSS loops are disabled in a `@media (prefers-reduced-motion: reduce)` block.

**No replay control [APPROVED].** The realm gets no `ToolbarExtra`. The cinematic returns on every entry (§5.4).

### 5.3 Threshold dissolve and identity bloom **[APPROVED principle, B1; numbers PROPOSAL]**

**What the child sees.** They approach the mansion's door. Green-blue light pours out and fills the frame. The light dissolves into the village street of design §5.6, seen outdoors from its start, with the mansion on its hill at the top centre. The street is tinted by the same light. Then it eases into its own rose-and-amber dusk. There is no interior, no passing through the door, and no suggestion that the street is inside the mansion.

**Dissolve.**

1. The camera ends at scale about 3.0 at 25.0 s, with the door open (§2.1).
2. The doorway light, a green-blue mid-tone (§3.2), grows over the frame from 24.0 s.
3. From 24.2 to 25.0 s the doorway light fades out and the hub, already mounted beneath and tinted by the arrival wash, shows through.
4. The hub's mansion door carries a faint green-blue glow, so the mansion in the distance is recognisably the one just approached. The glow fades with the wash.
5. The shell then ends the entry and settles the hub camera from zoom 1.06 to 1.0 over 1.6 s (existing behaviour, not changed).

**Arrival wash and identity bloom.**

- The hub owns an **arrival wash**: a full-scene tint layer made only from the four approved colours, drawn below the HUD, toolbar, speech bubble and any text. The HUD is never tinted and keeps its contrast.
- At hub time h = 0 (the entrance's 25.0 s) the wash is at full strength, with mean luminance no more than about 0.13. The hub's warm sources (window glows, floating lanterns, bakery fireplace, vignette pool) are at their lowest level.
- **h 0–3 s:** the hub holds the green-blue look. The hotspots are usable, because the shell has ended the entry.
- **h 3–12 s:** the warm sources come up one at a time, each over at least 2.4 s, while the wash eases from 100% to 0%. Warm layers fade up as layers. They never change hue, so no lantern passes through yellow-green. The warm hues are the realm's own `#8B2252` and `#FFCF7A` and the hub's dusk palette. §4.4 applies throughout.
- **The saved restoration state is preserved.** The bloom's end state is the hub's current level. A first-time child sees level 0 (three windows lit, dry fountain). A returning child at level 3 sees the warm, welcoming village. The wash never changes saved progress, and the bloom adapts to whatever is drawn.
- **After h = 12 s** the established identity is fully in place.
- **Every entry uses the same arrival:** full, Still and early dismissal all land on the tinted hub. Under Still the bloom uses opacity fades only.
- If the hub later plays its `fireplace` layer, it starts it as the warm sources rise (h 3 s onward), never during the entrance. That is a hub decision (P1).
- **Dependencies.** Slots 7.2 and 7.3 must expose the wash layer, the hub mansion's door-glow overlay and the ordered warm sources. This is hub work, scoped in slot 7.5d (§11).

**Verification:** a pair of stills (the entrance at 24.9 s and the hub's first frame) is compared. A pure test checks the wash colours are the four approved tokens. The visual match **requires your review**.

### 5.4 Entry rules (every visit)

**Approved.**

- **The full cinematic plays on every entry.** An entry is each mount of the Hollow Hearth scene: from the Atlas, a browser refresh, a direct URL, or Back. Closing an activity, the finale, or toggling Still scene inside the hub is not an entry.
- **There is no repeat-entry version.** The only two modes are the full cinematic (25 s at most) and the 1.8 s Still scene.
- **`entranceSeen` is never read and never written.** A saved `entranceSeen['hollow-hearth'] = true` has no effect.
- **Entry cap (HH1):** `entryMaxMs: 26000` in the realm's own scene spec, as Thornveil does with its length plus 1 s. Still ends itself at 1.8 s.

**Inspected.**

| Finding                                                                                                                                                                                              | Source                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `entering` starts `true` on every mount of `RealmShell`, and nothing there reads `entranceSeen`.                                                                                                     | `useRealmShell.ts`, `RealmShell.tsx`                               |
| The shell passes only `still` and `onDone` to the realm's `Transition` and ends it on any key or press.                                                                                              | `RealmTransitionShell.tsx`                                         |
| The shell's `maxMs` prop, from `spec.entryMaxMs`, replaces the 2500 ms default.                                                                                                                      | `RealmTransitionShell.tsx`, `types.ts`                             |
| Only the Crypt and Thornveil entrance components read and write `entranceSeen`, each for itself. The store keeps it for every realm id and persists it under `nevermore-progress` in `localStorage`. | `ThornveilEntrance.tsx`, `entranceDecision.ts`, `progressStore.ts` |

So "play every time" needs no shared change. The existing greeting logic is unchanged: a first visit gets the greeting line, later visits a happy gesture, after the entry ends.

**Tests (planned):** with `entranceSeen['hollow-hearth']` set to `true` the full cinematic still plays; remounting plays it again; the flag is unchanged afterwards; Still plays 1.8 s and writes nothing.

**Not verified:** the Atelier's own entrance code (only its `tasks.md` notes were read) and the real listener order of the entrance and the shell (§5.2).

### 5.5 The superseded entrance **[APPROVED, B3]**

For history, the entrance this replaces. It is **superseded by The Awakening Lanterns** and is kept here, not deleted.

- **Design §5.6, "The lantern lights the street":** on the dark veil, a single lantern held by Tobias glows in the centre, then swings forward and its light spreads outward along the street (a radial gradient over 1.2 s), revealing the village in the pool of light. The camera settles. Total 2.0 s. Still: a 0.4 s cross-fade with the lantern shown lit.
- **`tasks.md` slot 7.5 (2 h):** "The lantern lights the street".
- **What happens to it:** it is not built. `design.md` and `tasks.md` are **not edited in this step**, so they still describe the old entrance until you amend them (P7). No other Phase 7 slot (7.1 to 7.4, 7.6 to 7.11) changes. No estimate changes (§11).

---

## 6. Audio direction

No audio files are created now. This section is the brief.

### 6.1 Global rules (from `child-safety`)

- Every SFX peaks at or below the ambient music level. Music, ambience and SFX each have their own volume and mute, and the whole piece works with all audio off.
- No sudden loud sounds. Every sound has an attack of at least 150 ms.
- **No creaking** anywhere, including the door, posts, signs and shutters.
- No horror sounds, screaming, heartbeat-like pulses, thunder, alarms or barking.
- **No sudden silence.** The wind is audible from the start when audio is unlocked, so the dark opening is never silent and nothing falls silent and then makes a noise.
- Loops are seamless.
- Every cue has a visual counterpart. No information is audio-only.

### 6.2 How the hub's audio interacts (inspected) and the plan for B4 and B5

- **What the shell does.** `RealmShell` calls `useSoundscape(soundscapeFor(...))` at mount. That starts the realm music and only the **first** configured ambience bed (`REALM_MAX_BEDS = 1`, gain 0.45, fade-in 1.5 s). For the Hollow Hearth the config lists `fireplace` first and `village-wind` second. Without a change, `fireplace` would play under the outdoor entrance.
- **Why not stop it from the entrance.** The soundscape manager re-applies its channels when audio unlocks and when the level changes, so an entrance that stops channel 0 would be undone.
- **Plan [PROPOSAL, P1].** Realm-specific configuration: list `village-wind` first in the realm's `ambienceLayers` at slot 7.10. The gentle wind then plays from mount as the hub's own bed (cue A1), and continues into the hub with no seam. `RealmShell` and its ordering, and every other realm, are untouched. The `realm.config.ts` change is audio order only, and is **not made now**.
- **Entrance-owned layer.** The distant village (A2) is played by the entrance on ambience channel 1 with `audioManager.playAmbience`. Channel 0 is the hub bed and channel 2 is unused (the Hollow Hearth has no third layer). It starts only when audio is unlocked. After an unlock it is started after the soundscape's own re-apply, because that re-apply stops any channel it does not want. This ordering is a design-phase check.
- **Music.** The shell also starts the hub music at mount, which this spec does not change. Slot 7.10 keeps it quiet and night-suitable, and S6 is mixed against it (P5).
- **Audio lock [APPROVED, B5].** After a refresh or direct URL, audio stays locked until a gesture. The entrance then plays silent and is complete: every cue has a visual twin and the live-region lines carry the story (§9). A gesture may unlock audio (§5.2 step 4) but is never needed. Audio that unlocks mid-entrance joins at the current time, and earlier cues are not replayed.
- **If you decline P1,** the only other way to keep `fireplace` out is a shared change to the shell or soundscape, which B4 rules out. I would then ask you again rather than choose.

### 6.3 Cue sheet

Levels are relative to the realm music bed (0 dB). "Peak" is a maximum, not a target. **[APPROVED]** cues are the four types you listed. The others are **[PROPOSAL]**, not requirements.

| Cue                       | Status       | Owner                                 | When (s)                        | Description                                                                                                                                                                                                                                      | Peak                 |
| ------------------------- | ------------ | ------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| A1 Night wind             | **APPROVED** | Hub bed (shell), once P1 is confirmed | from mount, fades in over 1.5 s | Gentle low wind, softly filtered, no gusts or whistling, variation under 3 dB.                                                                                                                                                                   | −9 dB                |
| A2 Distant village        | **APPROVED** | Entrance, ambience channel 1          | fades in 11–15, out 23.5–25     | Very distant soft night sounds: faint far-off wind-chimes and gentle crickets. No voices, barking, hooting or creaking.                                                                                                                          | −12 dB               |
| S1 Lantern awakening (×8) | **APPROVED** | Entrance, `playSfxHandle`             | at each lantern's start (§2.3)  | A soft rising glass hum with a tiny chime that blooms with the light swell, each at most 2 s. Emerald lanterns glassy, blue ones softer and slightly metallic. Pitches rise through a major pentatonic set. Level tapers about 1 dB per lantern. | −6 dB (L1), tapering |
| S5 Door hush              | **APPROVED** | Entrance, `playSfxHandle`             | 22.0–24.4                       | A soft, breathy hush with a low, round settle. No creak, no latch click.                                                                                                                                                                         | −9 dB                |
| S2 Footsteps              | PROPOSAL     | Entrance, `playSfxHandle`             | 7.0–21.0                        | Soft, light steps on damp cobbles, about 1.8 per second with ±8% timing variation so they read as walking and not a pulse. High-passed above about 200 Hz so there is no low thud. Fades out before the door.                                    | −12 dB               |
| S3 Fog parting            | PROPOSAL     | Entrance, `playSfxHandle`             | 11–15                           | A slow, airy filtered-noise swell and release. No sharp onset.                                                                                                                                                                                   | −14 dB               |
| S4 Mansion windows (×3)   | PROPOSAL     | Entrance, `playSfxHandle`             | 19.6, 20.2, 20.8                | Three quiet ascending bell tones, softer than the lantern chimes.                                                                                                                                                                                | −9 dB                |
| S6 Light pouring out      | PROPOSAL     | Entrance, `playSfxHandle`             | 22.0–25.0                       | A gentle, mysterious pad swell with a slow shimmer of soft bells. It peaks near 24 s and settles into the hub's own music.                                                                                                                       | −6 dB                |

**SFX event entries [B8: names not approved].** I do not propose names now. At implementation I will first read `audio.ts`, `soundCatalog.ts`, the generator script and the realm audio tests, then propose the smallest set. The handle plays a file as is with no pitch control, so distinct pitches need distinct files. Candidates to inspect before adding anything: the five existing shared `realm.note-1` to `realm.note-5` cues (their pitches and levels are not verified) and `realm.reveal`, for S1 and S6. The existing `realm.hearth.glow` is not changed.

### 6.4 Audio cleanup (preserved)

- On **Skip**, **any dismissal that ends the entry**, **leaving the kingdom** and **unmount**, every entrance-owned sound stops at once, with no fade: every `playSfxHandle` handle is stopped and the entrance's ambience channel is stopped with a 0 ms fade. The hub bed (A1) is the hub's own and keeps playing.
- On a natural end, the entrance's village layer fades out over 23.5–25.0 s.
- No cue scheduled for later fires after any of those events.
- Tests confirm no entrance sound is still playing and no timer, listener or scheduled cue survives, including after a 10-run mount and unmount stress run and under React StrictMode's double mount.
- **Narrow `playSfxHandle` use [APPROVED].** It may be called inside `src/realms/HollowHearth/entrance/` as well as the Atelier. The isolation test is updated to name exactly those two places. `playSfx`, `playSfxHandle` itself, the audio manager and every other realm's audio are unchanged. I have not located that isolation test, so its file and edit are confirmed at implementation.
- No per-channel volume controls and no unrelated audio refactor.

---

## 7. Implementation constraints for the later build phase

These constrain how it may be built. They are not an instruction to build it.

- **No dependency changes [APPROVED].** React, Framer Motion, Howler (through the existing audio manager), Tailwind and CSS only. `package.json`, the lockfile and `DEPENDENCIES.md` are untouched.
- **No WebGL and no Three.js [APPROVED].** Layered SVG, CSS and Framer Motion only.
- **Animation split:**
  - One-off story beats (lantern awakening, fog parting, window lighting, door, camera): Framer Motion, with camera values written to CSS variables.
  - Looping ambience (breathing, bobbing, fog drift, motes): CSS keyframes, `transform` and `opacity` only. Bobbing and sway stay within 2–8 s, and fog drift within 35–70 s.
  - No animated `filter`, `box-shadow` or layout properties.
- **Art budget:** at most 40 MB decoded and 3.5 MB transferred (the Spec 03 budget), and the realm's lazy chunk within its 60 kB budget. Code-drawn SVG first, raster only where texture needs it.
- **Structure:** all code lives in `src/realms/HollowHearth/`, with an `entrance/` folder for pure modules (timeline, mode decision, lantern layout, camera path, dismissal filter, palette tints) and `components/entrance/` for drawing, as Thornveil does. Each has a barrel `index.ts` and co-located tests. No import from another realm. The entrance does not use `entranceSeen`.
- **Spec markers:** deferred items use `// Spec N:` comments, with no TODO or FIXME.
- **Privacy:** the entrance stores nothing. No analytics and no network calls.

### 7.1 Allowed changes outside the realm

The protected-files check lists exactly these entries. Every other kingdom, the Opening, the Atlas and all other shared runtime stay untouched.

| File                                                                        | Change                                                                                                                  | Status                                        |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `src/core/tokens/tokens.ts`                                                 | Four added lines (§3.1)                                                                                                 | **Approved**                                  |
| `src/core/types/audio.ts`, `src/core/audio/soundCatalog.ts`                 | The smallest set of new `SfxEvent` entries, after inspection (§6.3)                                                     | Approved in principle. Names **not** approved |
| `src/core/realm/audio.realm.test.ts`                                        | Extend event, format and peak coverage to any new files                                                                 | To confirm with the names                     |
| The `playSfxHandle` isolation test                                          | Allow `src/realms/HollowHearth/entrance/` as well as the Atelier                                                        | Approved in principle. File to locate         |
| `scripts/generate-placeholder-audio.mjs` and new WAVs under `public/audio/` | Recipes appended and new files only, never `--force`                                                                    | With the names                                |
| `src/realms/HollowHearth/realm.config.ts`                                   | `village-wind` listed before `fireplace` in `ambienceLayers`, and the planned slot 7.10 path strings. Colours unchanged | **Proposal P1**                               |

---

## 8. Asset list (planning only, nothing is created now)

- **Art (code-drawn SVG, as the Conservatory and Atelier):** emerald and blue lanterns, crooked iron post, floating-lantern variants, bloom and pool gradients, cobblestone path, puddle patches, reflection streaks, three roof-silhouette tiers, detailed house set, open iron gate, ivy wall set, distant window set, the mansion (silhouette, detail, clock tower), the door, steps and doorway light (no interior), three fog layers, the hub's arrival wash and mansion door-glow overlay.
- **Audio (placeholder WAVs first):** the distant village bed, the lantern tones and door hush, and the proposed footsteps, fog swell, window bells and light-pouring pad. The wind is the realm's existing `village-wind` layer. The number of files follows §6.3.
- **Tokens:** the four lines in §3.1, plus the named lantern tints.

---

## 9. Accessibility

- `lang="en"` on the document (already required).
- The entrance's scene has an `aria-label`: "Little lanterns glow one by one along a winding path through a quiet village. A big old house opens its front door, and soft light shines out over the village."
- A polite `role="status"` live region, portalled outside the shell's `aria-hidden` layer as Thornveil's is, updates once per beat. **[PROPOSAL, marked for review]** The seven lines, all unreviewed. Line 7 is reworded so it does not suggest going inside:
  1. 0.0 s: "A little green lantern wakes up."
  2. 3.0 s: "More lanterns wake up, one by one."
  3. 7.0 s: "The lanterns show a winding path."
  4. 11.0 s: "The fog drifts away and a sleepy village appears."
  5. 15.0 s: "We follow the path through the village."
  6. 19.0 s: "A big old house lights up its windows."
  7. 22.0 s: "The front door opens, and soft light shines over the village."
- The lines carry the whole story, so a child or a screen-reader user with audio locked or off loses nothing.
- Under Still, the live region carries the last line only.
- All decorative layers are `aria-hidden`.
- Every interactive element is at least 44×44 px with a visible focus ring. Tab reaches Skip without ending the entrance (§5.2).
- Meaning is never carried by colour or sound alone.
- The arrival wash never covers the HUD or text, and never lowers their contrast.

---

## 10. Acceptance checklist

Child safety

- [ ] No flash, no sudden brightness change (§4.4), no jump scare, no fast camera.
- [ ] No face-like lanterns or windows, no figures, no creaking, no heartbeat-like sounds, no sudden silence.
- [ ] No mansion interior is shown, and nothing implies the hub is inside the mansion.
- [ ] No sound peaks above the music bed. Nothing depends on audio.
- [ ] No ads, links, data collection or network calls.

Every entry, dismissal and Still

- [ ] The full cinematic plays on every mount: a remount, a refresh, and with `entranceSeen['hollow-hearth']` set to `true`.
- [ ] The entrance never reads or writes `entranceSeen`. There is no repeat version and no replay control.
- [ ] Still scene and reduced motion get the 1.8 s opacity-only version, with no camera movement, drift, breathing, bobbing or door swing, no sound cues and no flag.
- [ ] Skip is on screen from the first frame, is at least 44×44 px, has a visible focus ring and responds within one frame.
- [ ] The entrance can end at any moment before 25 s. Nothing forces a wait.
- [ ] The first 0.8 s ignores stray presses. Tab and modifier keys never dismiss. The press that unlocks audio does not dismiss. Escape and Skip always do.
- [ ] Every ambient CSS loop is disabled under `prefers-reduced-motion: reduce`.
- [ ] `entryMaxMs` is 26 000 ms in the Hollow Hearth's own spec only. The shell default and every other realm's cap are unchanged.

Audio and cleanup

- [ ] Skip, a dismissal, leaving the kingdom and unmount each stop every entrance-owned sound at once, with no fade, and no cue fires afterwards.
- [ ] No timer, listener, handle or ambience channel survives unmount, including after a 10-run stress test and under StrictMode.
- [ ] The entrance is complete with audio muted and with audio locked.
- [ ] No `fireplace` sound plays during the entrance.
- [ ] `playSfxHandle` is used only in the Atelier and `HollowHearth/entrance/`. No other kingdom's, the Opening's or the Atlas's audio changes, and `RealmShell`'s audio ordering is unchanged.

Colour

- [ ] Only the four approved tokens and approved same-hue tints appear in lantern and window light.
- [ ] No purple, yellow, gold or amber in any glow before the hand-off. The focus ring is the only purple.
- [ ] Emerald appears only as lantern illumination.
- [ ] Lanterns are the brightest, most prominent elements in every frame before Beat 6.
- [ ] `realm.config.ts` colours are unchanged, and so are the Wilds and Thornveil palettes.

Timing and camera

- [ ] The full cinematic is 25 s at most, and the beat windows match §5.1.
- [ ] Every light source takes at least 2.4 s to reach full brightness (Beat 5 windows, at least 2.0 s).
- [ ] The camera ends at about 3.0 with the door about 28% wide and 83% tall, averages at most 6% per second, peaks at most 8%, and matches the §2.1 table.
- [ ] No lantern's own drawing exceeds 1.5× its starting size (pure test).
- [ ] The door, steps and windows lie inside the safe area.
- [ ] The §2.5 uncertainties are tested and recorded.

Hand-off

- [ ] The hub's first visible frame is the outdoor village street, tinted green-blue, and matches the entrance's last frame (**requires your review**).
- [ ] The bloom ends at the hub's current saved restoration state, and changes no saved progress.
- [ ] The mean luminance change stays within 0.05 per second on every path, including Skip.
- [ ] The HUD is never tinted.

Technical

- [ ] Only `transform` and `opacity` are animated in loops. No WebGL.
- [ ] No dependency, `package.json`, lockfile or `DEPENDENCIES.md` change.
- [ ] The realm's lazy chunk stays within 60 kB and the art within the Spec 03 budget.
- [ ] The standard check passes, each run separately: `npm test`, `npm run lint`, `npx tsc -b`, `npm run build`. Phase end also runs `npm ci` and `npm audit --omit=dev`.
- [ ] The protected-files check lists exactly the §7.1 entries.

Release condition (REQ-R19, pending): an educator and child-development review of the entrance tone and the live-region lines. It does not block implementation. It has not been done, and nothing in the app or the documents says otherwise.

---

## 11. Effort **[PROPOSAL]**

`tasks.md` is **not changed**, and no task is deleted or replaced there. Phase 7 is 45.5 h today, and slot 7.5 "The lantern lights the street" (2 h) stays on the books until you amend `tasks.md`. Superseding it (B3) is approved. Removing its 2 h from the estimate is **not** approved. The extra stays at **18 h**, as a proposal. Figures are rough and exclude your review time and any recorded audio.

| Slot | Work                                                                                                                                                       | Hours  |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 7.5a | Engine: pure timeline and camera path, mode decision (full or Still), Skip and dismissal filter, Still version, `entryMaxMs`, captions, cleanup            | 3      |
| 7.5b | Lanterns, path and light: eight lanterns with the awakening stages and the 1.5× cap, bloom, pools, reflections, camera, breathing, motes                   | 4      |
| 7.5c | Fog, village and mansion: fog layers and parting, roof tiers, village detail, mansion with door and steps, windows, spill, doorway light                   | 4      |
| 7.5d | Hub arrival wash, mansion door-glow and identity bloom (needs 7.2 and 7.3)                                                                                 | 2.5    |
| 7.5e | Audio: inspect the architecture, add the smallest SFX set and placeholder recipes, scheduling, `playSfxHandle` and ambience cleanup, isolation-test update | 2      |
| 7.5f | Tests and review build: limit tests, colour scan, every-entry, dismissal and Still tests, cleanup and stress tests, 1366×768, 568×320 and 390×844 stills   | 2.5    |
|      | **Total**                                                                                                                                                  | **18** |

- Phase 7 would be 63.5 h with the old 7.5 left in the estimate, or 61.5 h if you later remove it.
- The project total shown in `tasks.md` (419.5 h) would become 437.5 h or 435.5 h. Neither is applied.

---

## 12. Out of scope

- The Hollow Hearth hub scene, activities, characters, finale and Morrow dialogue (slots 7.1 to 7.4 and 7.6 to 7.11), except the dependencies in §5.3.
- Changing `realm.config.ts` colours, the Atlas marker or the realm identity.
- Any code, art, audio file, token or dependency change.

---

## 13. Changes from revision 3

- Added round 3 approvals B1 to B8 and rewrote the open items (§0.2).
- **B1:** the child approaches the mansion and never enters. The concept, beat 7, the hand-off, the aria-label and live-region line 7 are rewritten. The doorway light dissolves into the outdoor street of design §5.6. No interior. The revision-3 line "we go inside" is removed.
- **B2:** the camera path now ends at scale about 3.0 (door 28% wide and 83% tall), at about 5.0% per second. The 3.6 table is replaced. Remaining uncertainty is in §2.5.
- **Lantern cap:** revision 3 wrongly said lanterns leave the frame before reaching 1.5×. Replaced by a cap on each lantern's own drawing (§2.3).
- **B3:** the old entrance is recorded as superseded in §5.5. Estimates unchanged.
- **B4 and B5:** the plan is now a realm-config order change (P1), not an entrance-owned wind layer. The entrance-owned layer is only the distant village. Silent playback when audio is locked is approved. The dismissal filter (P2) keeps the shell's dismissal while protecting against accidental presses.
- **B6:** 25 s is a maximum. Dismissal hands over in 0.4 s through a dim veil, so no brightness jump. The brightness metric is now 0.05 mean relative luminance per second.
- **B8:** the 15 SFX names are withdrawn.

---

## 14. Implementation notes (Phase 7)

Built under the owner's approval of revision 4 and its implementation conditions. Sections 0 to 13 above are kept as approved; this section records what was built and where it differs.

**Built.**

| Part                                                                                       | Files                                                             |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Pure timeline, camera, lantern cap, brightness model, captions and cues                    | `src/realms/HollowHearth/entrance/entranceTimeline.ts`            |
| Pure press rules (grace, unlock, Tab, Escape, Skip)                                        | `src/realms/HollowHearth/entrance/dismissal.ts`                   |
| The entrance on the shell's transition contract                                            | `components/HearthEntrance.tsx`                                   |
| Drawing: lanterns, path, pools and reflections, village, fog, mansion, door, doorway light | `components/entrance/*`                                           |
| Threshold dissolve, arrival wash, door glow, dim veil, identity bloom                      | `components/arrival.ts`, `components/environment/ArrivalWash.tsx` |
| HH1 cap                                                                                    | `hollowHearthSpec.ts`, `entryMaxMs: 26000`                        |
| Tokens                                                                                     | the four approved lines in `src/core/tokens/tokens.ts`            |

**Where it differs from the text above.**

- **Camera origin.** The camera zooms about the door centre (800, 375) instead of panning toward it. The door stays put on screen and grows; the result is the same framing without a separate pan. Door widths in the built curve: 21.6% at 19.6 s, 24.5% at 22 s, 28% × 83% at 25 s. Peak rate 5.3% per second.
- **Isolation test.** `playSfxHandle` is allowed in exactly one Hollow Hearth file, `components/HearthEntrance.tsx` (where the entrance component lives), rather than the whole `entrance/` folder.
- **Audio (B8).** After inspecting the audio architecture, the smallest addition is **none**: the lantern chimes use the existing `realm.note-1` to `note-5` (notes 1 to 5, then 3, 4, 5 for the last three lanterns) and the light from the door uses the existing `realm.hearth.glow`. No `SfxEvent`, catalog entry or file was added. The approved **door hush, night wind and distant-village bed are not built**: they need new placeholder WAVs, and the generator (`node scripts/generate-placeholder-audio.mjs`) is not in the commands allowed for Phase 7.
- **Wind before fireplace (B4).** `realm.config.ts` lists `village-wind` first, so the shell's one bed is never the fireplace. Both paths are still `.mp3` files that do not exist, so the hub is silent until slot 7.10 runs the generator.
- **Hub music.** The shell starts the realm music at mount, under the entrance. There is no music file yet, so nothing plays and there is no conflict today. When slot 7.10 adds the track, it must be quiet and night-suited; if it is not, the smallest safe fix is the track itself, not code.
- **Audio after unlock and refresh.** After a refresh nothing is unlocked: the entrance plays silent and complete. The first ordinary press calls `audioManager.unlock()`, which re-applies the hub soundscape at once; entrance cues after that moment play, earlier ones are not replayed. The entrance owns no ambience channel, so the re-apply cannot cut it. This is tested with the audio manager mocked; it has not been heard in a browser.
- **Identity bloom.** Three wash bands (square, left, right), 1.5 s apart, each fading over 6 s after the 3 s hold, so the hub's identity is fully back at 12 s.

**Verified by tests (see `tasks.md`, Phase 7 completion notes, for the runs).** Every entry plays in full (also with a saved seen flag and on a remount), `entranceSeen` is never written, the natural end at 25 s, Skip with the 0.4 s hand-over and dim veil, Escape at once, Tab never, the unlocking press never, stray presses in the first 0.8 s ignored, later key and pointer presses end it, the shell's listener never sees a press (listener order), every entrance sound stopped at once on Skip, key, pointer, route change and unmount, no timer or listener left after 10 mounts, Still scene and reduced motion as the 1.8 s static fade with no sound and no flag, the camera limits, the door sizes, the 1.5× cap at every moment independent of zoom, the luminance model's rate, and the colour scan.

**Not verified (needs a running app or a person).** Browser stills at 1366×768, 568×320 and 390×844; how readable the door really is at 3.0; the real luminance of frames (only the model is tested); the look of the hand-off; frame times; screen readers; listening. All **require your review**.

---

## 15. Revision 5: the owner's visual review (implemented)

The owner reviewed screenshots and asked for a substantial visual improvement and a shorter entrance (12–15 s). Sections 0 to 14 are kept for history; where they differ, this section wins.

**Timing.** The cinematic is now **14 s** (was 25 s). The eight beats follow the owner's order with no pauses: darkness 0–0.4 s, first lantern 0.4–2.0, the other seven 2.0–4.5 (one every 0.35 s), path and village 4.5–6.5, camera travel 6.5–9.0, mansion windows 9.0–11.0, door opens 11.0–12.8, threshold dissolve 12.8–14.0. HH1 is now **15 s** (the cinematic plus 1 s).

**Lanterns.** Eight antique gothic lanterns, all **floating freely** with no post, chain or string: low ones hover over the path, high ones float well above it, alternating emerald and blue. Each has a wrought-iron frame with gothic tracery, a crown with a scalloped hood and finial, curling side scrolls, three glass panels lit from within, a bright core and a tapered base with a drop finial. Light: a large halo, a soft beam falling through the fog to the path, the fog around it catching its colour, a spreading pool and shimmering reflections on the wet cobbles. Each waking is its own event: a spark, a swelling halo, one ring of light spreading outward and three rising motes.

**Village and mansion.** The entrance and the hub now share one illustrated kit (`components/art/`): crooked Victorian houses (stone foundations, half-timber framing, fish-scale shingle roofs with carved barge boards and finials, brick chimneys, framed and shuttered windows with sills and flower boxes, arched plank doors with fanlights, dormers, iron balconies, signs, ivy), the great mansion (wings under mansard roofs, round turrets with conical caps, a central gable with the clock, a belfry and spire, a porch on columns, steps), twisted trees, iron railings and gates. The entrance draws them in teal and navy; the hub in its dusk colours, and its mansion on the hill is the same drawing.

**Changed numbers that need your confirmation (safety-related).**

| Item                         | Revision 4            | Revision 5                                          | Why                                                                                                                                                                                   |
| ---------------------------- | --------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Minimum ramp of any light    | 2.4 s                 | **1.6 s**                                           | Eight lanterns in 2.5 s cannot each take 2.4 s without overlapping into a blur. Still smooth (ember, swell, settle), still no flash; the brightness model stays under 0.05 per second |
| Camera average rate per beat | 6%                    | **8%** (peak still 8%)                              | A 14 s journey with a readable door needs it; the built peak is 7.6%                                                                                                                  |
| End scale                    | 3.0                   | **2.5** on a larger door (190 × 300, was 150 × 250) | Keeps the approved door framing: about 30% × 83% of the frame                                                                                                                         |
| Mansion window light         | 60% of a lantern core | **80%**                                             | Brighter, as asked; lanterns remain brighter                                                                                                                                          |
| Distant windows              | 40%                   | **50%**                                             | The same                                                                                                                                                                              |
| Mansion windows group times  | 19.6, 20.2, 20.8 s    | 9.0, 9.4, 9.8 s                                     | The shorter timeline                                                                                                                                                                  |

Everything else is unchanged: every entry plays it, no `entranceSeen` use, Skip, Escape, Tab never, the press that unlocks audio never dismisses, the 0.8 s grace, the 0.4 s hand-over and dim veil, Still scene as the 1.8 s static fade, reduced motion, the stop-at-once sound cleanup, the 1.5× lantern cap, only emerald and blue light, SVG, CSS and Framer Motion, no new dependency.
