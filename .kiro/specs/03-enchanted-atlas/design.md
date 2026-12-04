# Spec 03 — Enchanted Atlas: Design

## Nevermore: The Curious Children's Society

**Version:** 0.3 (approved; platform priorities updated)
**Status:** **Approved.** All approval points P1 to P10 are approved, with option W-A for Morrow's welcome. The requirement amendments (section 19) are applied to `requirements.md` v0.5, and the steering amendments (section 14) are applied to `design-system.md` and `realm-authoring.md`. Tasks are in `tasks.md`. No code has been written and no dependency or package file has been changed.
**Implements:** `requirements.md` v0.5 (approved). The v0.5 amendments in section 19 are applied.

**Revision 0.2:** Responds to your eight refinements and the request for exact requirement changes. Section 0 lists what changed and every approval point.

**Revision 0.3:** Platform priorities updated. Desktop and laptop (Windows and standard PC screen sizes) is primary. Phones are secondary: a responsive layout with usable basic navigation. Dedicated tablet optimisation, tablet testing and tablet performance guarantees are not required. All tablet-specific acceptance rows and device classes are removed, desktop and laptop guidance is added (new 0.4 and 9.7), and no feature or art scope is removed. Sections changed: 0.1, 0.4, 1.3.4, 2.3, 3 to 4.11, 5.10, 7.3, 7.5, 9, 11.2, 11.6, 16, 17.

**Approval record:** P1 hybrid rendering, no new dependencies. P2 stage-and-dock layout and phone rules. P3 `AtlasStub` kept as legacy, test-only code. P4 steering amendments. P5 **W-A**: no new persisted field. P6 copy. P7 five placeholder audio files, placeholder art level and final-art brief. P8 ring layout and clockwise order. P9 performance plan and QA overlay. P10 `requirements.md` v0.5 amendments.
**Stack:** the frozen Spec 01 stack. The recommended architecture adds **no dependencies**.

---

## 0. Review pack

### 0.1 What changed since v0.1

| Your refinement                      | Where it is addressed                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| 1. Hybrid sea, fallback, measurement | New **1.3** (how the WebGL sea works and falls back), **3.5** (keeping the world rich), **11.6** (how performance is measured) |
| 2. Stage and dock on narrow phones   | **9** rewritten: dock rules, a map-size table for 15 viewports (desktop and laptop first), phone layout sketches                                            |
| 3. AtlasStub                         | **12.1**: retained, marked legacy and test-only, enforced by a test. Exact requirement text in **19**                          |
| 4. Exact steering amendments         | **14**: exact text for `design-system.md` and `realm-authoring.md`. now applied to both files                                  |
| 5. Morrow's welcome                  | **15.1** and **5.1**: first visit only, never on return, **no new persisted field** (reasoning in 0.3)                         |
| 6. All dialogue and descriptions     | **15**: every Morrow line, all six kingdom descriptions, every other child-facing string                                       |
| 7. Audio files and final-art brief   | **12.3** (five files: purpose and where each is used), **7.5** (final-art brief), **7.6** (placeholder level)                  |
| 8. Ring layout                       | **4.11**: positions, clockwise order, roads, and how it adapts to desktop screens and phones |
| Requirement-level amendments         | **19**: exact old and new text for `requirements.md`. now applied to `requirements.md` (v0.5)                                  |

Also corrected from v0.1: the key-art circle is radius **1000** world units, not 970. The outermost land edge is 1000 units from the centre, which leaves at least 100 units of sea inside the 2200-unit world.

### 0.2 Decisions and approval points (one table)

| #   | Approval point                                                                                                     | Recommendation              | Detail         |
| --- | ------------------------------------------------------------------------------------------------------------------ | --------------------------- | -------------- |
| P1  | Hybrid rendering: WebGL sea, CSS fallback, illustrated world, HTML controls. No new dependencies.                  | Approve                     | 1, 2, 3.5      |
| P2  | Stage and dock layout, with the narrow-phone rules                                                                 | Approve                     | 9              |
| P3  | `AtlasStub` kept as legacy, test-only code, unused by the live app, enforced by a test                             | Approve                     | 12.1, 19       |
| P4  | Exact amendments to `design-system.md` and `realm-authoring.md`                                                    | Approve                     | 14             |
| P5  | Welcome behaviour and persistence (choose W-A or W-B, see 0.3)                                                     | **W-A**, no new saved field | 15.1           |
| P6  | All Morrow lines, six kingdom descriptions and other child-facing copy                                             | Review wording              | 15             |
| P7  | Five placeholder audio files, final-art brief, placeholder art level                                               | Approve                     | 12.3, 7.5, 7.6 |
| P8  | Ring layout, clockwise reading order, adaptation to desktop screens and phones     | Approve                     | 4.11           |
| P9  | Performance measurement plan and pass criteria, including a local-only QA overlay (`?atlasPerf=1`, off by default) | Approve                     | 11.6           |
| P10 | The amendments to `requirements.md` (new version 0.5)                                                              | Approve, then I apply them  | 19             |

### 0.3 The persistence question for Morrow's welcome

**What you asked for:** a welcome on the child's first Atlas visit, with no repeated interruptions when they come back from a kingdom. And no new saved field unless it is truly necessary.

**What I found:** the part that matters most, "never interrupt on return from a kingdom", needs **no new field**. The Atlas can already tell that a child has started exploring, because entering a kingdom saves `visited` for it. v0.1 had a "Welcome back" line on every return. That line is **removed**. On return, Morrow stays silent.

| Option                                     | How it works                                                                                                                                                  | Cost                                                                                                                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **W-A (recommended): no new field**        | The welcome plays only when **no kingdom has ever been entered** and it has not already been shown or dismissed **in this page session** (an in-memory flag). | One edge case: a child who opens the Atlas, sees the welcome, never enters a kingdom, and comes back on a different day sees the welcome once more. I count this as a gentle reminder. `resetProgress()` brings the welcome back too, which suits a parent's reset. |
| W-B: new saved field `hasSeenAtlasWelcome` | A boolean in `progressStore` (default `false`), set when the welcome ends. Matches "first visit" literally, including across days.                            | A schema change to the approved store. It needs a setter, a reset in `resetProgress()`, tests, and your approval. It protects only the edge case above.                                                                                                             |

**Decision: W-A approved.** W-B is not used and no new persisted field is added. For the record: W-B is **not necessary** for the behaviour you described. I recommended W-A. If you prefer the literal "once ever" rule, choose W-B and I will add it as requirement `REQ-A13-04` with the exact field above.

### 0.4 Platform priorities (revision 0.3)

| Priority      | Platform                                                                                      | What it means                                                                                                                                                                                  |
| ------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primary**   | Desktop and laptop: Windows PCs and standard laptop and monitor sizes (1280 × 720 up to 3440 × 1440 and 4K, display scaling 100–200%). Chrome and Edge first, then Firefox. | Visual quality, performance, interaction polish and every acceptance gate are decided here. Touch-screen laptops work through the same pointer events.                                         |
| **Secondary** | Phones, from 360 px wide, where practical                                                     | A responsive layout and usable basic navigation: the whole map is visible, every kingdom can be selected and entered, the panel is readable, and the picker and zoom buttons work. No frame-rate or visual-parity guarantee. |
| **Not required** | Dedicated tablet optimisation, tablet-specific testing, tablet performance guarantees      | No tablet row in any acceptance table, no tablet device class in measurement, no tablet check in the audits. A tablet simply gets whatever the responsive layout gives it.                      |

**Scope is unchanged.** Every feature, every layer of art, every state, the sea, the dock, the pan and zoom controls and the audio stay. Phone support is kept as designed. What changes is where the effort and the pass or fail gates go: desktop and laptop first (new section 9.7), phones as a usability check, tablets not measured.

**The dock rule changes slightly for desktop:** the landscape dock width cap moves from 360 to 420 px (section 9.1), because a wide screen is limited by its height, so a wider dock costs the map nothing and gives larger, easier text.

---

## 1. Architecture and technology recommendation

### 1.1 Recommended: "Illustrated world, live sea, real-HTML controls"

Three layers, each with a different job and a different technology:

| Layer                | Job                                                                                | Technology                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Sea** (back)       | The dark ocean and rivers, moonlit swell and glints. Fills any screen shape.       | One `<canvas>` with a small hand-written WebGL fragment shader. CSS fallback layer if WebGL is unavailable. |
| **World** (middle)   | Six kingdoms, castle island, roads, bridges, ruins, ships, fog, mist, lights.      | Image layers (SVG now, painted WebP/SVG later) inside one container moved by a single CSS transform.        |
| **Controls** (front) | Kingdom buttons, labels, status glyphs, info panel, Morrow, zoom controls, picker. | Plain React and HTML, positioned in screen pixels so text and touch targets never shrink with zoom.         |

Why this split works:

- **Visual quality comes from art direction plus a few high-value effects.** The sea is the largest surface on the map and the one that most benefits from real-time rendering. Everything else is illustrated art, which suits a storybook gothic look better than lit 3D primitives.
- **Accessibility is native.** Every interactive element is a real `<button>` in a real list. No canvas or 3D scene is ever the only way to reach something.
- **It reuses what exists.** Framer Motion for one-off beats, CSS keyframes for ambience, Zustand for selection, `useProgress` for visited status, `useSoundscape` for audio, `Morrow`, `DialogBox`, `Button`, `Transition`.
- **It degrades gracefully.** WebGL sea, then CSS sea, then a static sea. The art and controls are identical at every step.

### 1.2 Fallback ladder

| Level               | When                                                               | Sea                                  | Ambience                                     |
| ------------------- | ------------------------------------------------------------------ | ------------------------------------ | -------------------------------------------- |
| **Full**            | WebGL works, device is healthy, motion allowed                     | WebGL shader, about 24 fps           | Everything: fog, mist, ships, lights, sparks |
| **Lite**            | Weak device, sustained low frame rate, `Save-Data`, or QA override | CSS sea, one slow shimmer layer      | Fog 1 band, static ships, static lights      |
| **Static**          | `prefers-reduced-motion: reduce`                                   | One still frame (WebGL once, or CSS) | Nothing moves. Every function still works    |
| **Art unavailable** | Images fail to load                                                | Whatever the level above gives       | Buttons, panel and picker still work         |

Details are in sections 11 and 12.

### 1.3 The WebGL sea: how it is built, how it falls back, how it is measured

#### 1.3.1 Implementation

The sea is one `<canvas>` behind the world art. It is decoration only: it never receives input and nothing depends on it.

**Module boundary.** `createSeaRenderer(canvas, options)` returns either a renderer or a failure reason. The rest of the app only sees this small interface, so the sea can be replaced later without touching anything else.

| Method                   | Purpose                                                       |
| ------------------------ | ------------------------------------------------------------- |
| `start()` / `stop()`     | Begin or pause the draw loop                                  |
| `renderOnce()`           | Draw a single still frame (reduced motion)                    |
| `setCamera(x, y, scale)` | Keep the sea aligned with the map during pan and zoom         |
| `resize(cssW, cssH)`     | Recompute the canvas size                                     |
| `onLost(callback)`       | Called once if the context is lost, so the CSS sea takes over |
| `dispose()`              | Release every GPU resource and listener                       |

**Setup.**

1. Request a WebGL 1 context with `alpha: false`, `antialias: false`, `depth: false`, `stencil: false`, `powerPreference: "low-power"` and `failIfMajorPerformanceCaveat: true`. The last setting makes browsers refuse software rendering, so a slow CPU-rendered sea is never used. WebGL 1 is chosen for the widest support, and this shader needs nothing newer.
2. Check that the fragment shader supports `highp` floats. If it does not, use `mediump` with the same code (the sea is soft, so precision loss does not show).
3. Compile one vertex shader (a single oversized triangle that covers the screen) and one fragment shader. Any compile or link error returns a failure reason.
4. Create one 3-vertex buffer. There are no textures, so there are no image downloads, no cross-origin issues and nothing to load.

**What the fragment shader draws**, per pixel, in world coordinates (`world = (pixel − cameraOffset) / cameraScale`), so the sea stays attached to the map:

1. **Base colour:** a smooth blend from `night-deep` to `night-mid`, darker toward the edges (a vignette).
2. **Swell:** two layers of smooth value noise, at about 420 and 170 world units wide, drifting in different directions (about 6 and 11 units per second). A third, very slow noise bends both a little, so the pattern never looks like a repeating tile.
3. **Tint:** the brighter parts of the swell take a small amount of `moon-purple` (at most 10%).
4. **Moon glint path:** a soft band running from the moon (world position 2300, −100, upper right) toward the castle. Inside the band, the fine ripples catch light in `moon-purple-light` (at most 18%) and `mist-blue-light` (at most 10%).
5. **Dither:** a tiny noise (about half a colour step) to stop visible banding. Dark gradients band badly on 8-bit screens, so this matters.

The land has no shoreline in the shader. Coast shadows and foam are painted into the land art, so the shore stays crisp at every zoom and the sea does not need to know where land is.

**Uniforms:** `uTime`, `uResolution`, `uCameraOffset`, `uCameraScale`, `uMoon`, and five palette colours. Palette colours come from one shared `seaPalette.ts` that also feeds the CSS fallback, so both seas use the same token colours.

**Draw loop.**

| Setting        | Value                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frame rate     | Capped at about 24 fps (a draw every 41.7 ms). The rest of the page stays at 60 fps.                                                                                                        |
| Resolution     | Canvas size is half the CSS size, and the total is capped at **1 million pixels** (`scale = min(0.5, √(1 000 000 ÷ pixels))`, never below 0.25). So a 4K screen costs the same as a laptop. |
| Time           | Runs slowly. The pattern moves at most about 11 world units per second.                                                                                                                     |
| Pauses         | When the tab is hidden, when `stop()` is called, or when the canvas has no size                                                                                                             |
| Resize         | Debounced by 150 ms                                                                                                                                                                         |
| Reduced motion | `renderOnce()` at a fixed time, then the loop never starts                                                                                                                                  |
| Camera         | `setCamera` stores values. The next scheduled draw uses them. No extra draws.                                                                                                               |

**Safety.** The pattern never changes faster than about 0.3 Hz and never exceeds the glint caps above. There are no flashes, so WCAG 2.3.1 is not at risk, and the sea never carries information.

#### 1.3.2 The CSS fallback

A complete CSS sea is **always mounted underneath** the canvas. The canvas fades in over it, so there is never a bare frame.

| Part       | Full CSS sea                                                                                            | Lite CSS sea     |
| ---------- | ------------------------------------------------------------------------------------------------------- | ---------------- |
| Base       | Same `night-deep` to `night-mid` gradient and vignette                                                  | Same             |
| Moon glint | One radial gradient, upper right, softly pulsing (`glow-pulse`)                                         | Static           |
| Swell      | Two tiled `sea-shimmer.svg` layers drifting slowly in opposite directions (`sea-shimmer-a/b`, 90–120 s) | One static layer |
| Cost       | Two `transform` animations                                                                              | None             |

**Parity rule:** the two seas must be recognisably the same place. Same colours, same moon direction, same vignette. The CSS sea is flatter and its movement is simpler. A manual side-by-side check is part of verification (`?atlasDetail=lite`).

**Hand-off:**

- When the canvas draws its first frame, it fades in over 400 ms.
- If the context is lost or a draw fails, the canvas fades out over 400 ms and is removed. The CSS sea is already there. The child sees nothing change except the swell becoming gentler. No message appears.
- A lost context is not restored in the same session. This keeps the behaviour simple and predictable.

#### 1.3.3 When each sea is used

| Order | Check                                                        | Result                                       |
| ----- | ------------------------------------------------------------ | -------------------------------------------- |
| 1     | `?atlasDetail=lite` in the address (QA only)                 | CSS sea, lite                                |
| 2     | Weak-device signals (low memory or cores, Save-Data)         | CSS sea, lite                                |
| 3     | `prefers-reduced-motion: reduce`                             | WebGL still frame, or CSS static             |
| 4     | WebGL missing, software-rendered, or shader fails to compile | CSS sea, full ambience on the rest           |
| 5     | Context lost while running                                   | CSS sea (canvas fades out)                   |
| 6     | Frame monitor sees sustained slow frames                     | Switch to lite: CSS sea and reduced ambience |
| 7     | None of the above                                            | WebGL sea                                    |

#### 1.3.4 How it is measured

Section 11.6 defines the devices, the metrics, the test script and the pass criteria for ordinary laptops and desktops, including an A/B comparison that isolates what the sea costs.

---

## 2. Technology comparison

### 2.1 Options evaluated

| Id    | Option                                                                                                                          |
| ----- | ------------------------------------------------------------------------------------------------------------------------------- |
| **A** | SVG and CSS only, layered artwork (the Spec 02 approach, extended)                                                              |
| **B** | Custom Canvas 2D or raw WebGL for everything (art and effects drawn by one custom renderer)                                     |
| **C** | Three.js / React Three Fiber, full 3D (modelled islands, lighting, camera)                                                      |
| **D** | Three.js / React Three Fiber, 2.5D (illustrated textures on planes, shader sea and fog, real lighting and parallax in 3D space) |
| **E** | **Hybrid (recommended):** layered illustrated world under a CSS camera, dependency-free WebGL sea, HTML interaction layer       |

### 2.2 Evidence gathered

Registry data fetched during this design review (not yet installed anywhere):

| Package              | Version found | Facts                                                                                                                                                                                                                                                                                                                           |
| -------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@react-three/fiber` | 9.8.2         | Peer dependencies: `react >=19 <19.4`, `react-dom >=19 <19.4`, `three >=0.156`. Our React 19.1.0 is compatible. Brings 9 runtime dependencies (`buffer`, `its-fine`, `scheduler`, `suspend-react`, `react-use-measure`, `use-sync-external-store`, `base64-js`, `@types/webxr`, `@babel/runtime`) and its own `zustand ^5.0.3`. |
| `three`              | 0.187.0       | Bundlephobia: 742 263 bytes minified, **185 679 bytes gzip** when imported whole. Tree-shaking helps less than for most libraries. Unpacked package: 21 MB.                                                                                                                                                                     |
| `@types/three`       | 0.187.0       | Needed for strict TypeScript. Brings 5 dependencies (`fflate`, `meshoptimizer`, `@tweenjs/tween.js`, `@dimforge/rapier3d-compat`, `@types/stats.js`).                                                                                                                                                                           |
| Today's bundle       | —             | `DEPENDENCIES.md`: JS 446 kB, **143 kB gzip**.                                                                                                                                                                                                                                                                                  |

So option C or D would add about 185 kB gzip for `three` plus the R3F layer (not measured), taking the whole app from 143 kB to well over 330 kB gzip. If loaded lazily on `/atlas` only, the Opening is unaffected, but the Atlas chunk itself would be more than three times the size of the entire app today.

### 2.3 Scoring

Scores are 1–5, my judgment, with the reasoning below. Weights follow your priorities: visual quality very high, then performance, accessibility and maintainability. **Revision 0.3:** desktop and laptop is now the primary platform, so "tablet compatibility" is replaced by "desktop and laptop compatibility" (weight raised from 10 to 15), and phone responsiveness (secondary) drops from 10 to 5.

| Criterion (weight)                          | A SVG/CSS | B Custom GL | C R3F 3D | D R3F 2.5D | **E Hybrid** |
| ------------------------------------------- | --------- | ----------- | -------- | ---------- | ------------ |
| Visual quality (25)                         | 3         | 4           | 4        | 5          | **4**        |
| Performance (15)                            | 4         | 4           | 2        | 3          | **4**        |
| Desktop and laptop compatibility (15)       | 5         | 4           | 3        | 4          | **5**        |
| Phone responsiveness (5)                    | 4         | 3           | 2        | 3          | **4**        |
| Accessibility (15)                          | 5         | 2           | 3        | 4          | **5**        |
| Complexity and maintainability (15)         | 5         | 2           | 3        | 3          | **4**        |
| Fit with art pipeline and conventions (10)  | 5         | 3           | 2        | 4          | **5**        |
| **Weighted total (out of 100)**             | 86        | 65          | 59       | 78         | **88**       |

Reasoning for the scores that matter most:

- **A (SVG/CSS only):** best on accessibility and maintenance, but the sea is a large static or tiled surface. That is the weakest part of any CSS-only map and the part you will notice first, and on a large desktop screen it is a bigger surface still.
- **B (custom renderer for everything):** gives full control but turns every landmark into pixels in a canvas. Accessibility and testing then need a parallel DOM anyway. It costs the most to maintain.
- **C (full 3D):** the project has no 3D models and no pipeline to make them. Placeholder 3D built from primitives would look cheaper than illustrated art. It breaks the replace-at-same-path art convention.
- **D (R3F with illustrated planes):** the highest ceiling for depth and lighting, and it still uses illustrated art. It carries the dependency, size and 3D-knowledge costs, and gains depth that a top-down storybook map does not strictly need.
- **E (hybrid):** keeps A's strengths, adds a live sea where the quality gain is largest (a big desktop screen shows it best), and falls back to A automatically.

**Sensitivity check.** E beats A whenever visual quality is weighted above about 17%. D overtakes E only if visual quality is weighted above about 50%, with everything else unchanged. Your priorities sit between those two points, so the recommendation holds. The change of platform priority did not change the ranking.

### 2.4 Conditions for choosing the Three.js option (D) instead

Choose D if you want real parallax between kingdoms and land layers when the child pans, dynamic lighting that reacts to selection, or a camera that tilts. D needs your approval of: `three@0.187.0`, `@react-three/fiber@9.8.2`, and `@types/three@0.187.0` (dev), with exact versions pinned, `DEPENDENCIES.md` re-verified, and a measured bundle report. The renderer boundary in section 11 is designed so the sea canvas could be replaced by an R3F scene later without touching the controls layer.

### 2.5 Why not simply SVG, since it already exists

Spec 02 chose SVG for a fixed scene. The Atlas differs in three ways: a large animated water surface, a pannable and zoomable camera on phones, and far more content (seven art pieces and six state overlays instead of about ten layers). SVG still draws the land. It is not the right tool for the sea.

---

## 3. Visual design direction

### 3.1 Look in one sentence

An old Victorian atlas that has come alive at night: dark purple sea, warm gold roads and windows, soft mist, and six very different lands that each feel like a different storybook.

### 3.2 Palette and light

All colours come from `tokens.ts`. No new hex values.

| Element                | Colours                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Sea                    | `night-deep` `#0D0A1A` to `night-mid` `#1A1430`, with `moon-purple` tint in swell highlights                        |
| Moonlight              | From the upper right. Glints `moon-purple-light` `#C4A8FF` and `mist-blue-light` `#A8C8E8` at low opacity           |
| Land shadows           | Fall toward the lower left. Coast shadow in `night-deep` at 40% where land meets water                              |
| Golden roads and lamps | `lantern-amber` `#F4A832` core, `lantern-amber-light` `#FFCF7A` highlights, soft glow underlay                      |
| Fog and mist           | `mist-blue-light` at 20–40%, `moon-purple-light` at 10–25% near glowing places                                      |
| Stone (bridges, ruins) | `night-elevated` `#2E2654` with `parchment-dark` `#C8A96E` edge highlights                                          |
| Kingdom accents        | Each realm's `colorPalette.primary` and `accent` from its config, used for coast glow, panel border and marker ring |
| Parchment details      | `parchment-mid`, `parchment-dark` for cartouche, compass rose, corner ornaments                                     |

Light direction is fixed everywhere: moon upper right, shadows lower left, warm lamp glow as local light.

### 3.3 What the Atlas must not look like

- No bright, saturated educational-map colours. The brightest things are gold lamps and windows.
- No flat cartoon cards. Each kingdom is a shaped landmass in the sea, not a rounded rectangle.
- No modern UI chrome on the map. Controls are parchment, brass and lantern styled, small and tucked away.
- Nothing frightening: no skulls, no sea monsters, no lightning, no looming shadows. Ships carry warm lanterns and violet sails. Ruins are mossy and charming and have glowing flowers in them.

### 3.4 Mood details

- Drifting fog bands pass in front of the sea and between kingdoms, never in front of a landmark.
- Gold lamps run along every road, so the roads read as invitations toward each land.
- A soft crescent moon sits at the upper-right screen corner, large and calm. It is decoration, not a clock.
- A parchment vignette darkens the screen edges, with corner ornaments and a compass rose on larger screens.

### 3.5 Keeping the illustrated world rich and distinctive

The shader adds life to the water. It does **not** carry the look. The look comes from the layered art, so the design sets a richness bar for the art itself, and the same art is used in every mode (lite mode removes motion, never scenery).

**Depth planes** (back to front): sea, coast shadow and foam, land, structures and props, lights and windows, kingdom mist, map-wide fog, screen frame. Each plane is its own layer, so light and mist can sit between them.

**Each kingdom has its own signature**, so no kingdom is a recolour of another:

| Kingdom                    | Silhouette                   | Palette                         | Signature light                                         | Signature motion (CSS, compositor only)                | Prop families (placeholder minimum)                                                                                       |
| -------------------------- | ---------------------------- | ------------------------------- | ------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| The Whispering Wilds       | Five-lobed canopy            | Moss-teal and violet            | Violet glowing mushrooms, amber glow in the tree hollow | Mushroom glow pulse (staggered), three drifting spores | Whispering Tree, about 12 mushrooms, stream, stepping stones, hedge archway, root bridge, fallen log, pole lanterns       |
| The Midnight Athenaeum     | Tall pointed massif          | Indigo and amber                | Rose window and spire windows                           | Three floating pages, window flicker                   | Five-spire library, flying buttresses, carved stair, observatory dome, balcony, mountain pines, lanterns                  |
| The Clockwork Crypt        | Stepped terraces             | Copper and warm brown           | Furnace orange, lit clock face                          | Two slow gear turns (60–90 s), three steam puffs       | Clockhouse tower, gear field, brass pipes, canal and lock gates, rail bridge, chimneys, round vault door, signal lamps    |
| The Thornveil Conservatory | Leaf shape with thorny coast | Deep green, pale blue-white     | Moonflower glow, glowing glass dome                     | Moonflower pulse, three drifting petals                | Glasshouse dome and wings, about 10 moonflowers, giant leaves, vine arches, blossom-dotted thorn hedge, fountain          |
| The Peculiar Atelier       | Main island and three islets | Violet with small jewel accents | Multi-tint workshop windows, tiny sparks                | Weathervane sway, balloon float                        | Five crooked towers, copper domes, telescope, tethered balloon, scaffolding, bridges between islets, paint-splash banners |
| The Hollow Hearth          | Round with keyhole cove      | Plum and warm amber             | Many warm windows, lantern lanes                        | Chimney smoke wisps, window flicker, boat bob          | Mansion, six cottages, harbour, boats, hearth-shaped archway, orchard, stone walls, lantern lanes                         |

**Richness bar for the placeholder art (reviewed before sign-off):**

1. Each kingdom has at least 20 distinct drawn elements across its prop families, plus its signature light and motion.
2. **Squint test:** blurred to a few pixels, all six silhouettes and the castle are still told apart.
3. **Greyscale test:** with colour removed, the six kingdoms still differ by shape and light pattern.
4. **Thumbnail test:** at 120 px wide, each landmark is still recognisable.
5. **Swap test:** swapping any two kingdoms' palettes must look wrong. If it does not, the kingdoms are too alike.
6. The shared threads are consistent: gold lamps on roads, the same moon direction, the same shadow side.

---

## 4. Map composition and kingdom placement

### 4.1 World space

The map lives in a **2200 × 2200 "world" coordinate system** (world units, not pixels). The castle is at the centre, (1100, 1100). Six kingdoms sit on a hexagonal ring of radius 700 around it.

A square world is deliberate. The same composition fits a landscape laptop or desktop, a narrow window and a phone by scaling to the smaller screen dimension. The sea canvas fills the remaining space, so there are never blank bars.

```
                 ┌────────────────────────── 2200 ──────────────────────────┐
                 │   ruin islet                              lighthouse     │
                 │          WHISPERING WILDS ·· ring ··  MIDNIGHT ATHENAEUM │
                 │            (750, 494)       bridge       (1450, 494)     │
                 │                       ╲                 ╱                │
                 │   HOLLOW HEARTH ─────── CURIOUS CHILDREN'S ─────── CLOCKWORK CRYPT
                 │   (400, 1100)           SOCIETY CASTLE            (1800, 1100)
                 │                          (1100, 1100)            │
                 │                       ╱                 ╲                │
                 │          PECULIAR ATELIER ·· ring ·· THORNVEIL CONSERVATORY
                 │            (750, 1706)      bridge       (1450, 1706)    │
                 │   moon-gate islet                       standing stones  │
                 └──────────────────────────────────────────────────────────┘
        Clockwise reading order starts at the Wilds (upper left).
```

Clockwise order: The Whispering Wilds (upper left), The Midnight Athenaeum (upper right), The Clockwork Crypt (east), The Thornveil Conservatory (lower right), The Peculiar Atelier (lower left), The Hollow Hearth (west). This is the reading order only (REQ-A06-01a). Nothing on the map shows it as a sequence.

### 4.2 Placement table

| Order | Kingdom                    | Centre (x, y) | Land radius | Hit circle (x, y, r) | Landmark                          |
| ----- | -------------------------- | ------------- | ----------- | -------------------- | --------------------------------- |
| 1     | The Whispering Wilds       | 750, 494      | 250–300     | 750, 474, 170        | Ancient Whispering Tree           |
| 2     | The Midnight Athenaeum     | 1450, 494     | 230–300     | 1450, 474, 170       | Towering gothic library           |
| 3     | The Clockwork Crypt        | 1800, 1100    | 240–290     | 1800, 1080, 170      | Grand Clockhouse                  |
| 4     | The Thornveil Conservatory | 1450, 1706    | 230–300     | 1450, 1686, 170      | Moonflower Conservatory           |
| 5     | The Peculiar Atelier       | 750, 1706     | 240–300     | 750, 1686, 170       | Grand Inventorium                 |
| 6     | The Hollow Hearth          | 400, 1100     | 250–290     | 400, 1080, 170       | Hollow Hearth Mansion             |
| —     | Society castle island      | 1100, 1100    | 250         | 1100, 1060, 190      | Curious Children's Society castle |

Geometry checks (enforced by a unit test, section 15):

- Neighbouring kingdom centres are exactly 700 apart. The largest land radius is 300, so there is at least 100 units of water between any two kingdoms, enough for a ring bridge.
- The castle island (radius 250) and a kingdom (radius up to 300) leave at least 150 units of water on each road, enough for a bridge.
- Hit circles never overlap: 170 + 170 = 340 < 700, and 190 + 170 = 360 < 700.
- At the smallest supported stage (a 320 px map area), the scale is 320 / 2100 = 0.152, so a 340-unit hit diameter is 52 px, above the 44 px minimum.

### 4.3 The six kingdoms

Each kingdom has its own silhouette (readable as a dark shape alone), architecture, environment and light mood. The silhouettes differ in structure, not just size, so a child can tell them apart without reading.

| Kingdom                        | Silhouette                                                                             | Environment and landmark                                                                                                                                                                                                                                                        | Light and mood                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **The Whispering Wilds**       | Wide, soft, five-lobed canopy shape, like a cloud of treetops.                         | Ancient Whispering Tree at the heart: huge, twisted branches spiralling into a wide canopy, a glowing hollow low in the trunk. Streams split around its roots. Mushrooms glow violet and teal. Mossy stepping stones. Road arrives from the south-east through a hedge archway. | Deep moss-teal ground, violet glow, mysterious but cosy.            |
| **The Midnight Athenaeum**     | Tall, narrow, pointed massif with a jagged ridge on top.                               | Gothic library towering on the mountain: five spires, flying buttresses, a huge rose window glowing amber. A carved stair climbs the rock. Tiny floating pages drift near the top (static in lite mode). The sky-moon motif sits behind its peaks at the screen corner.         | Indigo and violet stone, amber windows. The most "moonlit" kingdom. |
| **The Clockwork Crypt**        | Squared, stepped terraces with straight quays and a canal cutting across.              | Grand Clockhouse: a Victorian brick hall with a giant clock-tower face. Huge brass gears half-buried in the valley, copper pipes, canal lock gates, a small rail bridge. Soft steam puffs from chimneys. A round vault door marks the "crypt" (friendly, no tombs).             | Copper and warm brown, rust-orange lights, industrial but warm.     |
| **The Thornveil Conservatory** | Leaf or teardrop shape pointing at the castle, with a scalloped, thorny hedge coast.   | Moonflower Conservatory: a gothic glasshouse with an iron-ribbed glass dome, glowing pale moonflowers around it, giant curling leaves, vine arches. The thorn hedge is dense but dotted with tiny glowing blossoms.                                                             | Deep greens with pale blue-white bloom light, hushed and magical.   |
| **The Peculiar Atelier**       | A main island plus three small islets joined by short bridges, asymmetric and playful. | Grand Inventorium: crooked towers of different heights, copper domes, a telescope, weathervane contraptions, a tethered balloon, banners of paint splashes in muted jewel tones (teal, magenta, amber). Workshops on the islets.                                                | Violet with a few jewel-tone accents, eccentric and inventive.      |
| **The Hollow Hearth**          | Round island with a keyhole-shaped cove on the side facing the castle.                 | Hollow Hearth Mansion: a large, welcoming gabled house on a gentle hill, many glowing windows, a soft chimney. Cottages and lantern-lit lanes around a harbour in the cove, small boats, a hearth-shaped stone archway at the road landing.                                     | Plum and amber, the warmest kingdom, glowing windows everywhere.    |

### 4.4 Castle island

The Curious Children's Society castle is the centre and the largest single landmark. It is the same friendly storybook silhouette as the Opening (tall central tower with a pointed roof and flag, two turrets, arched amber windows, a big arched double door at the top of a winding path), standing on a round hill island with a lamp-lit courtyard. Six gateposts with gold lamps ring the courtyard, one at the start of each road, so all six roads begin equally at the castle. A faint gold aura rings the island. The castle is slightly larger than any kingdom landmark, and warmer-lit.

### 4.5 Roads

Six golden roads, one per kingdom, each a smooth winding curve.

- **Start:** the castle gate lamp at `C + 120·u` (u is the unit vector from castle to kingdom).
- **End:** the foot of the kingdom's landmark at `K − 50·u`.
- **Shape:** a cubic Bézier per road. Control points are offset sideways by 70–90 units in alternating directions, so every road has a gentle S-bend and no road looks like a spoke.
- **Crossing water:** the road meets its **bridge** where it crosses the gap. The bridge centre is at `C + 325·u` (between the castle shore at radius 250 and the kingdom shore, at radius about 400).
- **Look:** a gold core 14 units wide, a pale gold highlight line, a soft glow underlay 36 units wide, and gold lamp dots about every 60 units. All six roads are identical in brightness. No road is brighter, longer or more decorated than another (REQ-A04-09).
- **Data:** each road is an SVG path string in `atlasLayout.ts`, one SVG file `roads.svg` draws all six.

### 4.6 Bridges

- **Road bridges (6):** low stone arch bridges on each road, 40 units wide, with gold lamps on the parapets.
- **Ring bridges (6):** older, moss-covered stone bridges between each pair of neighbouring kingdoms, centred on the midpoint of the pair. They are intact, unlit (no gold), and form a closed loop, so the loop has no start or end and implies no sequence. They are decorative and not interactive.

### 4.7 Water

- **Sea and rivers:** one body of water. The wide ocean is the sea shader. The channels between kingdoms read as dark rivers because they are narrow and shaded by coast shadows painted into the land art.
- **Current lines:** faint drifting highlight lines in the inner channels (sea shader on full, one CSS shimmer layer on lite).
- **Waves at the coast:** soft pale foam lines painted into each landmass's edge. They are static art, so they stay aligned with the shoreline at every zoom.

### 4.8 Ruins, hidden landmarks and ships (decoration)

None of these are interactive. They are `aria-hidden`, drawn dimmer than the six kingdom landmarks, and never carry a glow, a marker or a pointer cursor, so they cannot be mistaken for controls.

| Item                  | World position | Notes                                                                            |
| --------------------- | -------------- | -------------------------------------------------------------------------------- |
| Ruined tower islet    | 300, 330       | Mossy broken tower with glowing flowers                                          |
| Lighthouse islet      | 1930, 330      | Steady warm lamp that pulses gently every 5 s. It does not sweep or strobe.      |
| Standing-stones islet | 1930, 1880     | Circle of stones with a faint violet glow                                        |
| Moon-gate arch islet  | 270, 1850      | A round stone arch with the sea visible through it                               |
| Sunken clock face     | 2000, 1400     | Half-submerged giant clock face, near the Crypt (hidden-landmark joke, friendly) |
| Tiny lantern shrine   | 1100, 300      | On a rock in the north channel                                                   |
| Small rocks and reefs | scattered      | Rocky coast detail in the outer ring                                             |
| **Ships (4)**         | see below      | Wooden sailing ships, violet sails, warm masthead lanterns, no flags             |

Ship tracks (each sails slowly back and forth along a straight track in open water, 60–90 s per leg):

| Ship | Track (start to end)         | Notes         |
| ---- | ---------------------------- | ------------- |
| 1    | (900, 220) to (1300, 250)    | North channel |
| 2    | (2040, 640) to (2010, 900)   | Outer east    |
| 3    | (160, 1560) to (180, 1320)   | Outer west    |
| 4    | (1000, 2030) to (1300, 2000) | South channel |

Ships stay clear of every landmark, label and hit circle. Lite mode keeps them parked at the track start.

### 4.9 Fog and mist

- **Fog (map-wide):** three soft bands drifting in front of the sea between kingdoms (45, 55, 70 s). They are always kept off hit circles and landmarks.
- **Kingdom mist:** each kingdom has its own mist layer. It is the visual difference between the two kingdom states (section 6).

### 4.10 Screen frame (decoration, screen space)

A parchment-toned vignette, corner ornaments, a compass rose (bottom left of the stage, larger screens only), the crescent moon at the upper-right corner, and a cartouche banner with the visible `<h1>` "The Enchanted Atlas" (display font, 24 px or larger, larger screens only). All are `aria-hidden` except the heading, and `pointer-events: none`.

### 4.11 Ring layout: positions, reading order and adaptation

#### Positions

World is 2200 × 2200 units. Castle at the centre (1100, 1100). Six kingdoms on a ring of radius 700. Angles are measured clockwise from straight up (north).

| Reading order | Kingdom                    | Angle | Position (x, y) | Road start (castle gate) | Bridge centre | Road end (landmark foot) |
| ------------- | -------------------------- | ----- | --------------- | ------------------------ | ------------- | ------------------------ |
| —             | Society castle             | —     | 1100, 1100      | —                        | —             | —                        |
| 1             | The Whispering Wilds       | 330°  | 750, 494        | 1040, 996                | 938, 819      | 775, 537                 |
| 2             | The Midnight Athenaeum     | 30°   | 1450, 494       | 1160, 996                | 1263, 819     | 1425, 537                |
| 3             | The Clockwork Crypt        | 90°   | 1800, 1100      | 1220, 1100               | 1425, 1100    | 1750, 1100               |
| 4             | The Thornveil Conservatory | 150°  | 1450, 1706      | 1160, 1204               | 1263, 1382    | 1425, 1663               |
| 5             | The Peculiar Atelier       | 210°  | 750, 1706       | 1040, 1204               | 938, 1382     | 775, 1663                |
| 6             | The Hollow Hearth          | 270°  | 400, 1100       | 980, 1100                | 775, 1100     | 450, 1100                |

Road start is 120 units from the castle centre toward the kingdom. Bridge centre is 325 units out. Road end is 50 units short of the kingdom centre.

```
 upper left                         upper right
 1  WHISPERING WILDS ·· ring ·· 2  MIDNIGHT ATHENAEUM
       (750, 494)      bridge       (1450, 494)
                  ╲                 ╱
  6  HOLLOW HEARTH ── CASTLE ── 3  CLOCKWORK CRYPT
     (400, 1100)    (1100, 1100)     (1800, 1100)
                  ╱                 ╲
 5  PECULIAR ATELIER ·· ring ·· 4  THORNVEIL CONSERVATORY
       (750, 1706)     bridge       (1450, 1706)
 lower left                         lower right

 Clockwise reading order: 1 → 2 → 3 → 4 → 5 → 6 (upper left, upper right, east, lower right, lower left, west)
```

The numbers are for this document and the code only. **No number, arrow or path ties the kingdoms into a sequence on screen.** The six roads are identical in weight and brightness, and the ring bridges form a closed loop.

#### Why this composition adapts well

- **It is nearly square.** The world is square, so the same picture fits a landscape laptop or desktop, a narrow window and a phone by scaling to the smaller screen side. Nothing is rearranged, rotated or cropped.
- **It is rotationally balanced.** Six kingdoms at equal distance means no side of the map is heavier, so a narrow screen loses no important region.
- **The sea fills the rest.** A full-viewport sea covers whatever space the square leaves, so there are no bars. Decorative corner pieces (moon, compass rose) use the spare corners on larger screens.
- **Hit circles stay safe.** Circles are 170 units (castle 190) and the centres are 700 apart, so they never touch at any scale.

#### Adaptation table

| Screen                                         | What the user sees                                                                                                                                                                     |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Laptop and desktop, landscape (primary)        | The whole map as tall as the window (720–1440 px), dock on the left (about 384–420 px wide), extra sea on the right. All six kingdom labels visible. No pan or zoom controls.        |
| Large and ultrawide monitors (2560 px and up)  | The map stays as tall as the window and scales up crisply. The extra width is open sea with the moon and compass rose anchored to the window edges. Labels and text step up to 18 px at 1920 px wide and above. |
| Browser window made narrow or tall (600 px+)   | The dock moves to the bottom. The whole map fits the window width. Labels visible. Pan and zoom controls appear if the map gets small.                                                |
| Phone portrait (secondary)                     | Whole map as wide as the screen (360–412 px), dock below it. Only the selected kingdom shows its label. Pan, zoom and the "Kingdoms" picker are offered.                              |
| Phone landscape (secondary)                    | Whole map as tall as the screen (320–390 px), dock on the left. Same controls as phone portrait.                                                                                       |

The exact sizes for fifteen viewports are in section 9.3.

---

## 5. Interaction specifications

### 5.1 State model

| State                                                 | Where it lives                                 | Notes                                                                                                         |
| ----------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Visited (per kingdom)                                 | `progressStore` (`realms[id].visited`)         | Existing, persisted. Read through `useProgress`. The Atlas never reads `challengesCompleted` or `unlockedAt`. |
| Selected kingdom                                      | `atlasUiStore` (Zustand, not persisted)        | `selectedId: RealmId \| null`, cleared when the Atlas unmounts                                                |
| Highlighted kingdom                                   | `atlasUiStore`                                 | Set by hover or keyboard focus, drives the glow                                                               |
| Welcome ended (this session), castle line index, help | `atlasUiStore` (in memory)                     | The welcome shows only if no kingdom has ever been entered and this flag is unset (15.1). Not saved.          |
| Camera                                                | `useCamera` (refs, no React renders per frame) | Writes CSS variables each frame                                                                               |
| Detail level                                          | module variable in `detailLevel.ts`            | Survives route changes within a session, so a weak device is judged once                                      |

### 5.2 Selecting a kingdom

1. The child taps, clicks, or presses Enter or Space on a kingdom marker.
2. `ui.realm-select` plays. The kingdom becomes selected. Any previous selection is replaced (REQ-A05-10).
3. The kingdom's glow rises to full and its marker shows a double selection ring (outer ring in the realm's accent colour, inner ring `parchment-light`). The ring is a shape, so selection is not colour alone.
4. The dock shows the **info panel** (section 5.3). The map does not move or resize (section 9.2).
5. Focus moves to the panel heading when the selection came from the keyboard or an assistive technology. For plain touch or mouse taps focus is left alone, so the page does not jump on iOS.
6. A polite, visually hidden live region announces "{name}. {status}. {sentence}" (REQ-A06-06).
7. Selecting the same kingdom again keeps the panel open. Selecting another kingdom replaces it.

### 5.3 Information panel (non-modal)

`KingdomPanel` is a `role="region"` labelled by its heading. It has no `aria-modal` and no focus trap (REQ-A05-07). It sits in the dock, so it never covers a landmark or the map.

Content, top to bottom:

| Part             | Source                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Heading (h2)     | `realmRegistry[id].name`, display font                                                      |
| Status chip      | Glyph plus text: "Not explored yet" or "Visited"                                            |
| Tagline          | `realmRegistry[id].tagline`                                                                 |
| Sentence         | One child-friendly line from `atlasContent.ts` (section 5.6)                                |
| **Enter** button | Shared `Button`, primary, 56 px tall, `sfxEvent="ui.realm-enter"`. Shown for every kingdom. |
| Close button     | Shared `Button`, secondary, label "Close"                                                   |

The panel border and heading underline use the realm's `colorPalette.accent`. The accent is decoration only. Text is `ink-black` on `parchment-pale` (about 16:1).

Closing: the Close button, the Escape key, or tapping empty map. Focus returns to the marker that opened the panel (REQ-A05-06). The panel enters and exits by opacity and a short rise (Framer Motion, 0.3 s; opacity only under reduced motion).

### 5.4 Entering a kingdom

1. The child presses **Enter**. The `Button` plays `ui.realm-enter`.
2. The scene calls `markVisited(id)` (REQ-A13-02), sets Morrow to `happy`, and shows Morrow's line "Off we go! Stay curious!".
3. A 600 ms travel beat: the camera eases 12% toward the kingdom (skipped under reduced motion) while a `night-deep` overlay fades in over the whole screen (opacity only).
4. At 600 ms, `navigate('/realm/<id>')`.
5. A guard ref ignores any further press while travelling, and all timers clear on unmount.
6. The Atlas soundscape is released. The realm stub claims none yet, so the sound fades out, exactly as it did leaving the hall in Spec 02.

Selecting, focusing, opening the panel and closing the panel never call `markVisited`.

### 5.5 Castle

- The castle is a `<button>` (name: "The Curious Children's Society castle"). It is tappable and focusable.
- Tapping it plays `character.morrow-speak`, sets Morrow to `speaking`, and shows the next castle line, cycling through four lines (section 15). It never navigates and does not open the panel.
- It is first in the reading order.

### 5.6 Child-facing content (`atlasContent.ts`)

All Atlas wording, including the six kingdom descriptions, is listed in section 15 for review. Every sentence is 15 words or fewer, uses age-5 vocabulary, and says what the child does. No "first", "next" (in kingdom text), "finish", "recommended" or "locked".

### 5.7 Markers and labels (screen space)

Each kingdom marker is an `<li>` containing one `<button>`:

| Part            | Details                                                                                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hit area        | A transparent circle, diameter `max(44 px, 340 × scale)`. Position `(world x, world y) × scale + camera offset`, updated through CSS variables.                                                                |
| Status glyph    | 24 px chip at the landmark's upper right. Unvisited: a four-point sparkle. Visited: a small lit lantern. Chip is `night-deep` at 85% so the glyph reaches 3:1 over any art.                                    |
| Label           | Parchment plate under the landmark, kingdom name in the UI font, 14–16 px, up to 2 lines, max 150 px wide. Shown when the overview scale is 0.26 or more. Otherwise only the selected kingdom shows its label. |
| Accessible name | The name text is always in the DOM, so on small screens it is visually hidden. A second hidden span adds ", not explored yet" or ", visited".                                                                  |
| ARIA            | `aria-expanded` (selected) and `aria-controls="atlas-panel"`.                                                                                                                                                  |
| Focus ring      | Two-tone: a 3 px `moon-purple-light` ring over a 2 px `night-deep` ring. Visible on dark water and on pale art.                                                                                                |
| Press feedback  | Scale 0.96 on the glyph chip and label plate for 120 ms. Opacity only under reduced motion.                                                                                                                    |
| Hover           | Raises the kingdom glow only (no information is hover-only, REQ-A05-08).                                                                                                                                       |

Because labels and markers render in screen pixels, they stay crisp and the same size at every zoom.

### 5.8 Keyboard

| Key                           | Action                                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| Tab / Shift+Tab               | Reading order: castle, six kingdoms, panel (when open), map tools (when shown), then `AudioControls` |
| Enter / Space on a marker     | Select the kingdom                                                                                   |
| Enter / Space on "Enter"      | Enter the kingdom                                                                                    |
| Escape                        | Closes the picker first, then the panel (focus returns to its marker)                                |
| Arrow keys (map focused)      | Pan, only when pan and zoom are available                                                            |
| `+` / `-` / `0` (map focused) | Zoom in, zoom out, whole map, only when pan and zoom are available                                   |

There are no hidden shortcuts and no keyboard traps. The reading order is only a DOM order (REQ-A06-01a).

### 5.9 Touch and mouse

- Every action is a tap or click on a visible control. No double-tap, long-press or multi-finger gesture is required.
- On small screens only, dragging the map pans it (pointer capture with an 8 px move threshold, so a tap never becomes a drag). Pinch and wheel zoom are optional extras and have button equivalents.
- Tapping empty map closes the panel. Mouse users get a pointer cursor over markers.

### 5.10 Phone navigation and zoom controls

Pan and zoom appear only when the whole-map overview is small (overview scale below 0.30, in practice phones and very small browser windows). On desktop and laptop screens the camera is locked, so a stray drag cannot move the map.

| Control            | Behaviour                                                                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zoom in / Zoom out | 44 × 44 px buttons. Zoom factor range 1.0 to 2.5, steps of 1.4×.                                                                                                                   |
| Show the whole map | 44 × 44 px button, always returns to the overview in one tap.                                                                                                                      |
| Kingdoms (picker)  | 44 × 44 px button opening a non-modal list of the six kingdoms in reading order, each with its status glyph. Choosing one selects it and brings it into view (REQ-A05-14, A05-15). |
| Drag to pan        | Clamped so the child can never lose the map (section 9.4).                                                                                                                         |

Tools sit at the top right of the stage. They never overlap a landmark or `AudioControls` (bottom right).

### 5.11 Camera behaviour summary

- **Fit:** the world is scaled to fit the stage (the map area outside the dock), centred.
- **Overview:** zoom factor 1. This is the default on every screen size.
- **Intro settle:** on arrival the camera starts 8% closer and eases to the overview over 1.8 s. The first pointer, key or touch cancels it. Not played under reduced motion.
- **Focus on a kingdom:** zoom factor up to 1.8, centred on its hit circle, 500 ms ease (instant under reduced motion).
- **Clamping:** section 9.4.

---

## 6. Visited and unvisited states

Both states are fully interactive and enterable (REQ-A04-01, A04-10). The difference is mood and a small badge.

| Element                  | Unvisited (mysterious, inviting)                                                                  | Visited (subtle, permanent)                 |
| ------------------------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Kingdom mist layer       | Full mist, drifting slowly. Drawn around the coast and lower slopes, **never over the landmark**. | Thin mist, about 35% strength.              |
| Soft violet glow         | Visible glow around the landmark, pulsing gently (4 s). Reads as "something is waiting here".     | Steady, calmer warm glow (no pulse)         |
| Windows / lanterns layer | Dim, a few lit                                                                                    | Warm and fully lit, flickering gently (3 s) |
| Status glyph (screen)    | Four-point sparkle in `moon-purple-light`                                                         | Small lit lantern in `lantern-amber`        |
| Panel status text        | "Not explored yet"                                                                                | "Visited"                                   |
| Accessible name          | "…, not explored yet"                                                                             | "…, visited"                                |

Rules that keep unvisited kingdoms from looking disabled (REQ-A04-08):

- The landmark is always drawn at full contrast. Mist never covers it and is never grey.
- No padlock, chain, red, X, greyed-out styling or reduced overall opacity. No "locked", "blocked", "denied" or "forbidden" text.
- Both states have the same marker, same focus ring, same pointer cursor and same press feedback.
- The sparkle glyph and pulsing glow are an invitation. The glow is brighter in the unvisited state than in the visited state, which is the opposite of how "disabled" is drawn.

Visited does not rely on colour alone (REQ-A04-07): the glyph changes shape (sparkle to lantern), the mist thins, the windows light up, and the panel and accessible name say "Visited". Mist and windows each differ in more than hue, and the glyph chip keeps 3:1 contrast.

The indicator is the same on every load. Returning children see it with no animation. Nothing special happens when all six are visited (REQ-A04-11). After `resetProgress()` every kingdom is unvisited again.

---

## 7. Component and asset architecture

### 7.1 Files

```
src/scenes/Atlas/
  index.ts                         barrel: exports AtlasScene
  AtlasScene.tsx                   composition root (~120 lines): layout, soundscape, wiring
  atlas.audio.ts                   ATLAS_SOUNDSCAPE
  atlasLayout.ts                   typed world data: positions, hit circles, art boxes, road paths, details, ship tracks
  atlasContent.ts                  kingdom sentences, status text, accessible-name builders
  atlasAssets.ts                   explicit imports of every art file (typed map)
  morrowAtlasDialogue.ts           Morrow's lines (data)
  atlasUiStore.ts                  Zustand: selection, highlight, welcome step, castle line
  detailLevel.ts                   full/lite decision and session memory
  camera/
    cameraMath.ts                  pure: fit scale, clamp, world<->screen
    useCamera.ts                   camera state, gestures, CSS variable writer, tweens
    useStageSize.ts                ResizeObserver on the stage
    layoutMath.ts                  pure: computeStageLayout (dock, stage, scale, label and zoom thresholds)
  sea/
    seaShader.ts                   GLSL source strings
    createSeaRenderer.ts           raw WebGL setup, draw loop, dispose, context loss
    SeaBackdrop.tsx                canvas or CSS fallback, picks one
    seaPalette.ts                  shared sea colours for the shader and the CSS sea
  hooks/
    useFrameMonitor.ts             rAF sampler that downgrades full to lite
    useFirstGestureUnlock.ts       calls audioManager.unlock() on the first gesture
  perf/
    PerfOverlay.tsx                QA overlay, loaded only with ?atlasPerf=1
  components/
    WorldView.tsx                  camera container and layer order
    KingdomArt.tsx                 one kingdom's art, mist, glow, lights (state aware)
    CastleArt.tsx
    RoadsAndBridges.tsx
    WorldDetails.tsx               ruins, islets, ships
    FogBands.tsx
    ScreenFrame.tsx                vignette, corners, compass, moon, cartouche
    MarkerLayer.tsx                castle button plus the kingdoms <ul>
    KingdomMarker.tsx              button, label, glyph, ring
    StatusGlyph.tsx                sparkle and lantern icons
    Dock.tsx                       dock container and Morrow area
    KingdomPanel.tsx               info panel
    MorrowGuide.tsx                Morrow plus DialogBox behaviour
    MapTools.tsx                   zoom, whole map, picker button
    KingdomPicker.tsx              phone list of six
    TravelFade.tsx                 enter-a-kingdom overlay
    AtlasLiveRegion.tsx            visually hidden announcements
src/core/routing/
  routes.tsx                       CHANGED: /atlas lazy-loads AtlasScene inside Suspense
  AtlasLoading.tsx                 NEW: tiny CSS-only loading screen (main bundle, under 1 kB)
  RouteStubs.tsx                   COMMENT ONLY: AtlasStub marked LEGACY / TEST-ONLY, still exported (12.1)
src/core/audio/soundCatalog.ts     CHANGED: ui.realm-select and ui.realm-enter point to .wav files
src/styles/keyframes.css           CHANGED: new keyframes (section 8.2)
scripts/generate-placeholder-audio.mjs   CHANGED: five new recipes (section 12)
public/audio/atlas/                NEW generated files
src/assets/scenes/atlas/           NEW placeholder art (section 7.3)
```

Components stay under about 150 lines, follow `<Name>Props` exports, named exports, barrel imports and import ordering from `coding-standards.md`. The Atlas imports realm data only through `realmRegistry` and never from `src/realms/*`.

### 7.2 Component tree and DOM order

```
<Transition>
  <main data-atlas>                         bg night-deep, h-dvh, overflow-hidden
    <SeaBackdrop />                         aria-hidden, full viewport
    <div class="atlas-grid">                grid, see section 9
      <section class="stage" aria-label="Map of the Enchanted Atlas" aria-describedby="atlas-desc">
        <WorldView />                       aria-hidden: all art layers under the camera
        <ScreenFrame />                     aria-hidden, pointer-events none, plus the h1
        <MarkerLayer />                     castle <button>, then <ul aria-label="The six kingdoms">
      </section>
      <aside class="dock">                  Morrow, DialogBox or KingdomPanel
    </div>
    <MapTools />                            only when pan/zoom is available (after the dock in DOM order)
    <TravelFade />                          aria-hidden
    <AtlasLiveRegion />                     visually hidden
  </main>
</Transition>
<!-- AudioControls is rendered by App.tsx after the router, so it is last in tab order -->
```

DOM order gives the reading order required by REQ-A06-01: castle, six kingdoms, panel, tools, `AudioControls`.

### 7.3 Art assets

All files under `src/assets/scenes/atlas/`, kebab-case, imported through Vite (fingerprinted, cacheable).

| Group             | Files                                                                                                                                 | Size in world units    | Notes                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Castle island     | `castle/island.svg`, `castle/lights.svg`                                                                                              | about 560 × 560        | Island, castle, courtyard lamps. Lights flicker.                                                                                                   |
| Each kingdom (×6) | `kingdoms/<id>/land.svg`, `glow.svg`, `mist.svg`, `lights.svg`                                                                        | about 640 × 640 each   | `land` is the silhouette, landmark, coast shadow and foam. `glow` is the soft violet rim. `mist` is the state mist. `lights` is the windows layer. |
| Roads and bridges | `roads.svg`, `bridges.svg`                                                                                                            | full world 2200 × 2200 | Vector, small                                                                                                                                      |
| Decoration        | `details/islets.svg`, `details/ship-a.svg` and further ship styles (reused for the 4 ships), `details/lamp.svg`, `details/lights.svg` | per item boxes         | Static art. Ship motion is CSS.                                                                                                                    |
| Fog               | `fog.svg` (one soft band, reused 3 times at different scales and opacities)                                                           | 3000 × 700             | Reused to keep payload small                                                                                                                       |
| Sea fallback      | `sea-shimmer.svg`                                                                                                                     | 512 × 512 tileable     | Used by the CSS sea                                                                                                                                |
| Screen frame      | `frame/corner.svg`, `frame/compass-rose.svg`, `frame/moon.svg`                                                                        | screen px sizes        | Corner is reused (rotated) four times                                                                                                              |

Rules:

- **Art lives in per-item boxes.** A kingdom's art is a 640 × 640 image placed at its box, not a 2200 × 2200 transparent canvas. This keeps decoded memory small, which is the main memory risk for large rasters on low-RAM laptops and phones.
- **No SVG filters.** Blur and drop-shadow filters are expensive to rasterise on integrated graphics and phones. Glow is drawn with radial gradients.
- **All files use the shared world coordinates**, so replacing a file at the same path with final art needs no code change (REQ-A14-02).
- **Hit areas, positions and boxes are data** in `atlasLayout.ts` (REQ-A14-02, A14-04), never baked into art.
- **Animated parts are separate sprites.** Art shown through `<img>` cannot have its inner parts animated by page CSS, so each individually moving item (gears, steam, floating pages, petals, spores, weathervane, balloon, smoke, boats, ships, lighthouse lamp) is a small standalone SVG, placed by data in `atlasLayout.ts` and animated as its own layer. One sprite file is reused for repeats (for example one `gear.svg` for both gears). Whole-layer effects (glow pulse, window flicker, mist drift) animate the whole `glow`, `lights` or `mist` image. This is an implementation detail of the approved design. It adds a few small files under `kingdoms/<id>/sprites/` and `details/`, and replaces the single `details/ships.svg` with one reusable ship file per ship style. The size budgets in 7.3 and 11.2 are unchanged.
- **Alt text:** every image is decorative (`alt=""`, `aria-hidden`). The stage has one description. Meaningful names come from the real-text labels.

### 7.4 Loading strategy

1. The route chunk is lazy. While it loads, `AtlasLoading` shows `night-deep`, a softly glowing lantern and "Opening the Atlas…" (`role="status"`). It is CSS only and lives in the main bundle.
2. On first paint the scene already has the sea fallback gradient, the vignette, the title, and **working markers and panel**. Controls never wait for art.
3. Art images are requested immediately, with `decoding="async"`. The castle island and roads are marked `fetchpriority="high"`. Each layer fades in by opacity over 300 ms as it decodes, with a short stagger (castle, roads, then kingdoms), like lamps being lit. No fade under reduced motion.
4. While a kingdom's `land` image has not loaded, its marker shows that realm's existing placeholder icon (`src/assets/realms/<id>.svg`) as a small emblem, so the child sees something at once.
5. The sea canvas starts after first paint (`requestAnimationFrame`, then `requestIdleCallback` where available).
6. Audio loads only after the first gesture unlock, through the existing audio manager. It never blocks rendering.
7. If the Atlas is entered without a prior gesture (a direct visit), `useFirstGestureUnlock` calls `audioManager.unlock()` on the first pointer or key press.

### 7.5 Final-art brief (for your review)

Final illustrations replace the placeholder files at the **same paths** with no code change. The brief below is what an illustrator would receive.

#### Format and technical rules

| Item                | Requirement                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| World               | 2200 × 2200 world units. The art is delivered in per-item boxes (below), not as one full-world image.                                                                |
| Resolution          | **1.5 px per world unit.** A 640-unit box is 960 px. Larger files cost memory and add no visible quality.                                                     |
| Format              | SVG for vector pieces. WebP (lossy, with alpha) for painted pieces. Same file stem and folder. Only the extension changes, plus the import line in `atlasAssets.ts`. |
| Colour              | Use the `tokens.ts` palette. A realm's accent comes from its realm config. No pure white, no pure black. The brightest tones are gold lamps and windows.             |
| Light               | Moon from the **upper right**. Shadows fall **lower left**. Warm gold for lamps and windows. Deep purple moonlight on stone and water.                               |
| Memory and transfer | At most 40 MB decoded and 3.5 MB transferred for all Atlas art. The castle island, roads and sea fallback must total under 400 kB so the first view is quick.        |
| Filters             | No filters, blurs or blend modes inside SVG. Soft glows are drawn with gradients.                                                                                    |
| Layers per kingdom  | Four separate files so the visited and unvisited states keep working: `land`, `glow`, `mist`, `lights` (see below).                                                  |
| Transparency        | Every file has a transparent background. The sea shows through.                                                                                                      |

#### Files and boxes

A kingdom box is 640 × 640 units centred on the kingdom position (section 4.11). The castle box is 560 × 560 centred on (1100, 1100).

| File                                                                                                           | Box (world units)   | Content                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `castle/island.svg`                                                                                            | 560 × 560           | Round hill island, the castle (same silhouette as the Opening), courtyard, six gold-lamp gateposts, coast shadow and foam                     |
| `castle/lights.svg`                                                                                            | 560 × 560           | Castle and courtyard windows and lamps (flickers)                                                                                             |
| `kingdoms/<id>/land.svg`                                                                                       | 640 × 640           | The kingdom's silhouette, landmark, props, coast shadow and foam. All six landmarks fully visible and clear of mist.                          |
| `kingdoms/<id>/glow.svg`                                                                                       | 640 × 640           | Soft violet rim light around the landmark and coast (radial gradients only)                                                                   |
| `kingdoms/<id>/mist.svg`                                                                                       | 640 × 640           | Soft mist banks around the coast and lower slopes. Leaves the landmark clear. Never grey. Tinted `mist-blue-light` and `moon-purple-light`.   |
| `kingdoms/<id>/lights.svg`                                                                                     | 640 × 640           | Windows, lanterns and lamps for this kingdom, on their own layer (the layer warms up when visited)                                            |
| `roads.svg`                                                                                                    | Full world          | Six identical gold roads with lamp dots, per the paths in `atlasLayout.ts`                                                                    |
| `bridges.svg`                                                                                                  | Full world          | Six road bridges (gold lamps) and six ring bridges (old stone, unlit)                                                                         |
| `details/islets.svg`, `details/ship-a.svg` (and further ship styles), `details/lamp.svg`, `details/lights.svg` | Per item boxes      | Ruined tower, lighthouse, standing stones, moon gate, sunken clock face, shrine, reefs, and four friendly ships (violet sails, warm lanterns) |
| `fog.svg`                                                                                                      | 3000 × 700          | One soft fog band, reused three times                                                                                                         |
| `sea-shimmer.svg`                                                                                              | 512 × 512, tileable | Faint glint strokes for the CSS sea                                                                                                           |
| `frame/corner.svg`, `frame/compass-rose.svg`, `frame/moon.svg`                                                 | Screen sizes        | Corner ornament (used four times), compass rose, crescent moon                                                                                |

#### Art direction per kingdom

The six descriptions in section 4.3 and the signatures in 3.5 are part of the brief. The landmarks are: Ancient Whispering Tree, towering gothic library, Grand Clockhouse, Moonflower Conservatory, Grand Inventorium, Hollow Hearth Mansion.

#### Must nots (child safety)

No skulls, no sea monsters, no lightning, no threatening faces or shadows, no flags on ships, no blood or injury, no sharp contrast flashes. Ruins are mossy and charming. Ships carry warm lanterns. No realm characters (Salem, Professor Quill, Tick-Tock or others) appear anywhere on the Atlas.

#### Delivery checklist

- Files at the exact paths and boxes above, kebab-case names.
- Squint, greyscale, thumbnail and swap tests passed (section 3.5).
- Unvisited and visited states reviewed together (mist, glow and lights layers together look right in both states).
- Budgets met (memory, transfer).
- Text-free: no words or numbers are drawn into the art. All text is real HTML.

### 7.6 Placeholder art level

I will draw the placeholders as composed SVG: real silhouettes, gradient lighting, each kingdom's landmark and main prop families readable, coast shadow and foam, golden roads with lamps, and the four state layers. They must pass the richness bar in 3.5 at placeholder level, and they will communicate each kingdom's identity and the mood. They will **not** match final illustration quality, and I want you to review them with that in mind.

---

## 8. Animation specification

### 8.1 Where each kind of motion lives

| Kind                                                                       | Tool                                                            | Rule                                          |
| -------------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------- |
| Looping ambience (fog, mist, ships, lights, sparks, glow)                  | CSS keyframes (`transform`, `opacity` only)                     | Never Framer Motion for loops (design system) |
| Sea swell and glints                                                       | WebGL fragment shader                                           | Ambient only. Never carries information.      |
| One-off beats (panel, travel fade, intro settle, focus-on-kingdom, Morrow) | Framer Motion (`motion` and imperative `animate()`)             | Allowed exception from Spec 02 design §12     |
| Camera while dragging                                                      | Pointer events writing CSS variables in `requestAnimationFrame` | No React re-render per frame                  |

### 8.2 Keyframes and timings

| Effect                                  | Name (existing or new)      | Element              | Duration              | Easing                | Properties             |
| --------------------------------------- | --------------------------- | -------------------- | --------------------- | --------------------- | ---------------------- |
| Fog bands                               | `fog-drift` (existing)      | 3 bands              | 45, 55, 70 s          | ease-in-out alternate | `transform`            |
| Kingdom mist                            | `fog-drift` (existing)      | 6 mist layers        | 50–65 s               | ease-in-out alternate | `transform`            |
| Soft glow (unvisited)                   | `glow-pulse` (existing)     | 6 glow layers        | 4 s                   | ease-in-out           | `opacity`              |
| Windows flicker                         | `flicker` (existing)        | 7 lights layers      | 3 s                   | ease-in-out           | `opacity`              |
| Sparkle glyph                           | `float` (existing)          | unvisited glyphs     | 4 s                   | ease-in-out           | `transform`            |
| Ships sail                              | `ship-sail` (**new**)       | 4 ships              | 60–90 s per leg       | ease-in-out alternate | `transform`            |
| Ships bob                               | `ship-bob` (**new**)        | 4 ships              | 5–7 s                 | ease-in-out alternate | `transform`            |
| Lighthouse pulse                        | `glow-pulse` (existing)     | 1 lamp               | 5 s                   | ease-in-out           | `opacity`              |
| Sea shimmer (CSS fallback)              | `sea-shimmer-a/b` (**new**) | 2 tiled layers       | 90–120 s              | linear drift          | `transform`            |
| Steam puffs (Crypt)                     | `steam-rise` (**new**)      | 3 puffs              | 6 s                   | ease-out              | `transform`, `opacity` |
| Gear turns (Crypt)                      | `gear-turn` (**new**)       | 2 giant gears        | 60–90 s               | linear                | `transform`            |
| Sway (Atelier weathervane, Hearth boat) | `sway` (**new**)            | 3 items              | 5–7 s                 | ease-in-out alternate | `transform`            |
| Floating pages (Athenaeum)              | `float` (existing)          | 3 pages              | 4 s, staggered        | ease-in-out           | `transform`            |
| Layer fade-in on load                   | Framer Motion               | each art layer       | 0.3 s                 | easeOut               | `opacity`              |
| Info panel in / out                     | Framer Motion               | `KingdomPanel`       | 0.3 s                 | easeOut / easeIn      | `opacity`, `y` 12 px   |
| Travel fade                             | Framer Motion               | `TravelFade`         | 0.6 s                 | easeInOut             | `opacity`              |
| Camera settle, focus, travel            | Framer Motion `animate()`   | camera variables     | 1.8 s / 0.5 s / 0.6 s | easeOut / easeInOut   | transform vars         |
| Press feedback                          | CSS transition              | glyph chip and label | 120 ms                | ease-out              | `transform`            |

The `ship-sail`, `sea-shimmer`, ship and lighthouse durations extend the slow-drift exception already approved for fog (Spec 02). They are recorded as design-system amendment A2 (section 14). No animation flashes, strobes or changes brightness faster than about 0.3 Hz.

### 8.3 Sea shader behaviour

The sea is specified in section 1.3, which is the single source of truth for the shader, its fallback and its limits. The shader draws the dark ocean with a slow swell and a moonlit glint path. It never carries information and never flashes.

### 8.4 Reduced-motion behaviour

Detection uses Framer Motion's `useReducedMotion()` in components, plus the Spec 01 global CSS rule. As in Spec 02, motion components do not mount their looping classes at all under reduced motion, so nothing freezes mid-pose.

| Item                           | Normal motion                         | Reduced motion                                         |
| ------------------------------ | ------------------------------------- | ------------------------------------------------------ |
| Sea                            | Animated shader (or CSS shimmer)      | One still frame                                        |
| Fog and mist                   | Slow drift                            | Static at rest position                                |
| Ships                          | Sail and bob                          | Parked at the start of each track                      |
| Lights, glow, sparkles         | Flicker, pulse, float                 | Steady at full strength                                |
| Layer fade-in                  | 0.3 s opacity                         | Appear at once                                         |
| Intro settle, focus on kingdom | Eased camera                          | Instant                                                |
| Panel enter and exit           | Opacity and 12 px rise                | Opacity only                                           |
| Travel into a kingdom          | Camera ease plus fade                 | Fade only (same 0.6 s)                                 |
| Pan and zoom                   | Drag follows the finger, buttons ease | Drag follows the finger, buttons jump                  |
| Morrow                         | Floats and bobs                       | Existing opacity pulse (`Morrow` already handles this) |

Every function and every state cue (glyph, labels, panel) is identical with and without motion.

### 8.5 Lite-mode behaviour

| Item                                      | Full              | Lite                                          |
| ----------------------------------------- | ----------------- | --------------------------------------------- |
| Sea                                       | WebGL shader      | CSS sea, one shimmer layer                    |
| Fog                                       | 3 bands drifting  | 1 band, static                                |
| Kingdom mist                              | Drifting          | Static                                        |
| Ships                                     | Sail and bob      | Parked, no bob                                |
| Lights and glow                           | Flicker and pulse | Steady                                        |
| Sparkle glyph                             | Floating          | Steady                                        |
| Steam, floating pages                     | Animated          | Hidden                                        |
| Intro settle                              | Played            | Skipped                                       |
| Landmarks, labels, panel, markers, picker | All present       | All present, identical behaviour (REQ-A10-04) |

---

## 9. Responsive layout

### 9.1 Stage and dock

The screen has two regions that never overlap:

- **Stage:** the map area. The world is scaled to fit it: `scale = min(stageWidth, stageHeight) ÷ 2100`. The map on screen is therefore a square of side `min(stageWidth, stageHeight)`.
- **Dock:** a fixed-size area for Morrow and the info panel.

| Viewport                                | Dock position | Dock size                           |
| --------------------------------------- | ------------- | ----------------------------------- |
| Landscape (width ≥ height)                | Left          | Width `clamp(248px, 30vw, 420px)`  |
| Portrait, narrower than 600 px (phones) | Bottom        | Height `clamp(300px, 42dvh, 380px)` |
| Portrait, 600 px or wider (narrow or tall windows) | Bottom | Height `clamp(232px, 30dvh, 300px)` |

The sea canvas fills the whole viewport, including behind the dock. The dock is **transparent**. Only the cards inside it (Morrow's speech, the info panel) have a background. So an idle dock is a small card on open sea, not a big panel.

### 9.2 Why the dock size is fixed

The dock keeps the same size whether it shows Morrow's caption or a kingdom panel. The stage therefore never changes size when a kingdom is selected, and the map never moves or rescales under the child's finger. Content taller than the dock scrolls inside it.

### 9.3 Does the dock cost the map any visibility? Fifteen viewports

"Map size" is the side of the square map in CSS pixels. "Without dock" is what the map would be if it had the whole screen. Display scaling matters only through the CSS size: for example a 1920 × 1080 laptop at 125% scaling is a 1536 × 864 window.

| Viewport (CSS px)                  | Dock                 | Stage         | Map size | Without dock | Map lost | Scale | Hit circle | Labels        | Pan and zoom |
| ---------------------------------- | -------------------- | ------------- | -------- | ------------ | -------- | ----- | ---------- | ------------- | ------------ |
| **Desktop and laptop (primary)**   |                      |               |          |              |          |       |            |               |              |
| Laptop 1280 × 720                  | 384 wide, left       | 896 × 720     | 720      | 720          | 0%       | 0.343 | 117 px     | All           | No           |
| Laptop 1280 × 800                  | 384 wide, left       | 896 × 800     | 800      | 800          | 0%       | 0.381 | 130 px     | All           | No           |
| Laptop 1366 × 768                  | 410 wide, left       | 956 × 768     | 768      | 768          | 0%       | 0.366 | 124 px     | All           | No           |
| Laptop 1536 × 864 (1080p at 125%)  | 420 wide, left       | 1116 × 864    | 864      | 864          | 0%       | 0.411 | 140 px     | All           | No           |
| Desktop 1600 × 900                 | 420 wide, left       | 1180 × 900    | 900      | 900          | 0%       | 0.429 | 146 px     | All           | No           |
| Desktop 1920 × 1080                | 420 wide, left       | 1500 × 1080   | 1080     | 1080         | 0%       | 0.514 | 175 px     | All           | No           |
| Desktop 2560 × 1440 (also 4K at 150%) | 420 wide, left    | 2140 × 1440   | 1440     | 1440         | 0%       | 0.686 | 233 px     | All           | No           |
| Ultrawide 3440 × 1440              | 420 wide, left       | 3020 × 1440   | 1440     | 1440         | 0%       | 0.686 | 233 px     | All           | No           |
| **Phones (secondary)**             |                      |               |          |              |          |       |            |               |              |
| Phone portrait 412 × 915           | 380 tall, bottom     | 412 × 535     | 412      | 412          | 0%       | 0.196 | 67 px      | Selected only | Yes          |
| Phone portrait 390 × 844           | 355 tall, bottom     | 390 × 489     | 390      | 390          | 0%       | 0.186 | 63 px      | Selected only | Yes          |
| Phone portrait 375 × 667           | 300 tall, bottom     | 375 × 367     | 367      | 375          | 2.1%     | 0.175 | 59 px      | Selected only | Yes          |
| Phone portrait 360 × 740           | 311 tall, bottom     | 360 × 429     | 360      | 360          | 0%       | 0.171 | 58 px      | Selected only | Yes          |
| Phone portrait 360 × 640           | 300 tall, bottom     | 360 × 340     | 340      | 360          | 5.6%     | 0.162 | 55 px      | Selected only | Yes          |
| Phone landscape 844 × 390          | 253 wide, left       | 591 × 390     | 390      | 390          | 0%       | 0.186 | 63 px      | Selected only | Yes          |
| Phone landscape 568 × 320          | 248 wide, left       | 320 × 320     | 320      | 320          | 0%       | 0.152 | 52 px      | Selected only | Yes          |

**What this shows:**

- **On desktops and laptops the dock costs the map nothing.** A wide screen is limited by its height, so the map is as tall as the window and the dock sits in the spare width. That is why the dock can be up to 420 px wide with no loss. The map stays at the largest size the screen allows.
- **On phones the dock costs almost nothing** (0% to 5.6%), because a tall portrait phone has spare height and a wide landscape phone has spare width.
- **Every viewport keeps a hit circle of at least 52 px** at the whole-map overview (at least 117 px on desktop and laptop), above the 44 px minimum, and the complete archipelago is always visible with nothing cropped.
- **Near-square windows** (for example 1024 × 1024) lose more map to the dock because neither dimension has spare room. That is inherent to a fixed dock, it is not a target size, and the layout still works.
- **Browser zoom** behaves like a smaller window: at 200% zoom a 1920 × 1080 screen becomes a 960 × 540 window, where labels are shown for the selected kingdom only and the pan and zoom controls appear. Nothing breaks.
- **Labels** appear when the scale is 0.26 or more. **Pan and zoom** appear when it is below 0.30. Both thresholds are constants in `atlasLayout.ts`. A pure function, `computeStageLayout(viewportW, viewportH)`, produces every number in this table, and a test sweeps every window size from 360 × 320 to 3840 × 2160 to check that hit circles stay at least 44 px and nothing is cropped.

### 9.4 Camera maths (`cameraMath.ts`)

- The camera stores `{ cx, cy, f }`: the world point at the stage centre, and the zoom factor (1 to 2.5).
- Screen scale is `s = s0 × f`, where `s0` is the fit scale.
- Screen position of a world point: `screenX = stageCentreX + (wx − cx) × s`.
- **Clamp:** the visible world rectangle is kept inside the world bounds extended by 100 units. At `f = 1` the camera is pinned to the centre.
- **Resize and rotate:** the camera keeps `{ cx, cy, f }` and recomputes `s0` and the clamp, so selection and view survive a rotation (REQ-A11-04).
- All of it is pure functions, so it is unit tested without a DOM.

### 9.5 Dock contents by size

| Situation                              | Idle dock (nothing selected)                                                                       | Panel open                                                                                                   |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Desktop and laptop (landscape)         | Morrow (140–220 px, section 9.7) above a caption card                                              | Morrow shrinks to 96 px above the panel card                                                                 |
| Portrait window, 600 px or wider       | Morrow at the left, caption card to its right                                                      | Card in two columns: name, status and tagline on the left, sentence and buttons on the right. Morrow at left. |
| Phone portrait                         | Morrow (72 px) and a compact caption card on one row                                               | Morrow becomes a 48 px avatar in the card header. Card spans the full width.                                  |
| Phone landscape                        | Morrow (96 px, or hidden if the screen is under 360 px tall) above a compact caption card          | Card fills the dock. Morrow hidden if under 360 px tall.                                                     |

The idle caption is a short static line. Next to it is a small "Help" button (44 px).

### 9.6 Narrow phones in detail (secondary platform)

Phones are secondary. The guarantee is a responsive layout and usable basic navigation: the whole map is visible, every kingdom can be selected and entered, the panel is readable, and the picker and zoom buttons work. There is no frame-rate or visual-parity guarantee, and phone results are never a gate for desktop quality.

**Rules that keep the dock from being intrusive:**

1. **Transparent dock.** Only cards have a background, so the map and sea stay visible around them.
2. **Compact idle state.** At rest the dock is one small row (about 80 px) in a 300+ px area. The rest of the area shows sea.
3. **No overlap with the map.** The dock is outside the stage, so no kingdom, road or label is ever covered.
4. **Closable.** "Close" (and Escape and tapping empty map) returns to the compact idle row.
5. **Thumb reach.** "Enter" is at the bottom of the card, where a thumb rests. Map tools are at the top right of the stage.
6. **AudioControls gutter.** `AudioControls` is fixed at the bottom right. The bottom row of any card keeps a **68 px right gutter**. "Enter" takes the remaining width and "Close" is fixed at 88 px.
7. **Text never clips.** The card scrolls internally if the browser text size is enlarged.

**Vertical budget for the panel on the smallest supported phone** (360 × 640, dock 300 px, card height 284 px after 8 px dock padding top and bottom):

| Part                                                 | Height (px) |
| ---------------------------------------------------- | ----------- |
| Card padding (12 top, 12 bottom)                     | 24          |
| Header row: name (up to 2 lines at 24 px) and avatar | 62          |
| Status chip                                          | 32          |
| Tagline (up to 2 lines at 16 px)                     | 48          |
| Sentence (up to 2 lines at 16 px)                    | 48          |
| Buttons row (56 px plus 8 px gap)                    | 64          |
| **Total**                                            | **278**     |

278 px fits in 284 px, and every dock above 300 px has more room.

**Phone portrait, idle** (360 × 740). The map is as wide as the screen. The dock below it holds one small row.

```
┌──────────────────────────┐
│                       [⊕]│  map tools: zoom in, zoom out, whole map, kingdoms
│      WILDS    ATHENAEUM  │
│                          │
│  HEARTH  [castle]  CRYPT │  map 360 × 360, whole archipelago visible
│                          │
│     ATELIER  CONSERV.    │
├──────────────────────────┤
│ (Morrow) Where shall we  │  idle row, about 80 px, on open sea
│          explore?  [Help]│
│                          │
│                       🔊 │  AudioControls (fixed, bottom right)
└──────────────────────────┘
```

**Phone portrait, a kingdom selected** (same map, nothing moved):

```
┌──────────────────────────┐
│                       [⊕]│
│      WILDS  *ATHEN.*     │  selected kingdom shows ring and its name label
│  HEARTH  [castle]  CRYPT │
│     ATELIER  CONSERV.    │
├──────────────────────────┤
│ The Midnight Athenaeum   │
│ ✦ Not explored yet  (M)  │  (M) is a 48 px Morrow avatar
│ Where words come alive…  │
│ Find words and stories…  │
│ [   Enter    ] [Close] 🔊│  68 px gutter keeps the bottom-right clear
└──────────────────────────┘
```

**Phone landscape** (844 × 390): dock on the left, map as tall as the screen on the right, tools top right of the stage.

**Pan and zoom on phones.** The map starts at the whole-map overview, so the child sees the entire archipelago at once. Zoom in and out are 44 px buttons (1.0× to 2.5×), and "Show the whole map" always returns to the overview. A drag pans the map. The "Kingdoms" picker lists the six so any kingdom can be chosen without panning. Zooming 1.8× on a kingdom on a 360 px screen shows about 1170 world units across, which holds the kingdom and its neighbours' near coasts, with the landmark at about 1.2 px per unit, comfortably readable.

### 9.7 The desktop and laptop experience (primary platform)

Desktop and laptop is where the Atlas is judged first. Nothing here removes a feature. It sets the bar for how the existing features look and feel on a large, pointer-driven screen.

**Targets.** Windows 10 and 11 PCs and laptops, windows from 1280 × 720 up to 3440 × 1440 and 4K, display scaling 100–200%. Chrome and Edge first, then Firefox. Safari works through the CSS-sea fallback and is not a gate. Touch-screen laptops work through the same pointer events.

**Composition on a desktop screen.**

- The map is as tall as the window, from 720 px (small laptop) to 1440 px (large monitor), and always fully visible. It is the hero of the screen.
- The spare width is open sea. The moon and compass rose anchor to the window edges, so on an ultrawide monitor the extra width reads as more ocean with the moon in the far corner, never as bars or a stretched picture.
- The six kingdom labels are always shown, and the whole archipelago fits without panning or zooming. The camera is **locked** on desktop, so a stray drag cannot move the map.
- The art stays sharp: it is authored at 1.5 px per world unit, and the most any desktop screen asks for is about 1.03 device pixels per unit (a 4K screen showing the map at full height), so there is headroom.

**Type and control scale.** Everything steps up on large screens so it never looks small beside a 1400 px map.

| Window width        | Kingdom label | Panel and dialogue text | Panel heading | Morrow (idle)              | Dock width            |
| ------------------- | ------------- | ----------------------- | ------------- | -------------------------- | --------------------- |
| Under 1920 px       | 16 px         | 16 px                   | 24 px         | `clamp(140px, 17vh, 220px)` | `clamp(248px, 30vw, 420px)` |
| 1920 px and above   | 18 px         | 18 px                   | 28 px         | `clamp(140px, 17vh, 220px)` | 420 px                |

These sizes come from a pure function next to `computeStageLayout`, so they are tested.

**Mouse.**

- **Hover** is an enhancement only (REQ-A05-08): the kingdom's glow rises to a clear but not selected level, the label plate brightens, and the status chip grows slightly, over 150 ms. No information appears only on hover, and there are no tooltips.
- The cursor is a pointer over every kingdom and the castle. Press gives a small shrink, as on touch.
- The wheel and drag do nothing to the map (the camera is locked), and the browser's own scrolling and zoom work normally.

**Keyboard.** Tab follows the reading order (castle, six kingdoms, panel, tools, `AudioControls`). Enter or Space selects. Escape closes the panel. Focus rings are visible on dark water and on parchment. There are no hidden shortcuts. Ctrl with plus and minus (browser zoom) is never intercepted.

**Resizing the window.** Desktop windows are resized constantly, so this must feel smooth:

- The map rescales live. Only CSS variables change, so there is no re-render per frame.
- The sea canvas resize is debounced by 150 ms. Until it catches up, the browser stretches the previous frame, which is invisible on soft dark water.
- Dragging a window narrow switches smoothly to the bottom dock and then to the phone behaviour. Dragging it wide again returns to the desktop layout.

**Performance on desktop.** The target is 60 fps with the sea running. The sea canvas is capped at 1 million pixels, so a 1440p, ultrawide or 4K screen costs about the same as a laptop. An integrated-graphics laptop is the main test (section 11.6), and a laptop on battery saver is covered by the frame monitor (section 11.4).

**Windows specifics.** Under Windows high-contrast mode (`forced-colors: active`) controls keep a visible outline and the status chips use system colours, while the art is left as drawn. Display scaling and multi-monitor moves only change the CSS size, which the layout already handles.

**What phones keep.** Everything in 9.6. The desktop refinements above are additions that do not alter the phone layout, so the phone experience is unchanged.

---

## 10. Accessibility implementation

| Requirement area                       | Implementation                                                                                                                                                                                                 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Real controls (A05-01)                 | Castle and kingdoms are `<button>`s in DOM order. Nothing interactive exists only in the canvas or art.                                                                                                        |
| Names with status (A06-03)             | "The Midnight Athenaeum, not explored yet" and "…, visited". The visible label text is contained in the accessible name (WCAG 2.5.3).                                                                          |
| List of six (A06-04)                   | `<ul aria-label="The six kingdoms">` with one `<li>` per kingdom, in reading order.                                                                                                                            |
| Map description (A06-05)               | `aria-describedby` points to a hidden paragraph: "A map of a magical world with a castle in the middle and six kingdoms around it." All art is `aria-hidden`.                                                  |
| Live announcements (A06-06)            | A polite hidden region announces selection ("{name}. {status}. {sentence}"). Morrow's `DialogBox` already announces his lines. Focus moves to the panel heading on keyboard or assistive-technology selection. |
| Non-modal panel (A05-07)               | `role="region"`, `aria-labelledby`, `id="atlas-panel"`, referenced by `aria-controls`. No `aria-modal`, no focus trap. Escape closes it and returns focus to the marker.                                       |
| Focus visibility (A06-02)              | Two-tone focus ring on markers (`moon-purple-light` over `night-deep`). Elsewhere, the Spec 01 global ring (about 3.3:1 on parchment, about 5.5:1 on night).                                                   |
| Contrast (A06-07)                      | Labels: `parchment-light` on `night-deep` at 85% (about 16:1). Panel and dialogue: `ink-black` on `parchment-pale` (about 16:1). Glyph chip keeps 3:1 against any art.                                         |
| Text size (A06-08)                     | Body 16 px, labels and UI 14–16 px, headings at least 24 px. Dock content scrolls rather than clipping at 200% text size. Labels wrap to 2 lines.                                                              |
| Names are real text (A06-09)           | Names are in the DOM at all times, visually hidden on small screens.                                                                                                                                           |
| Page heading                           | One `<h1>` "The Enchanted Atlas". Visible as a cartouche on large screens, visually hidden on small ones so it never covers upper kingdoms.                                                                    |
| Touch targets (A05-02)                 | Markers `max(44 px, 340 × scale)`. Tools 44 × 44 px. Buttons 56 px for primary actions.                                                                                                                        |
| Pan and zoom without gestures (A05-12) | Buttons plus keyboard. `touch-action: none` is applied only to the stage when pan and zoom are available, and the buttons are the alternative to browser pinch-zoom.                                           |
| Reduced motion (A07-03)                | Section 8.4.                                                                                                                                                                                                   |
| No audio dependence (A09-05)           | Every sound has a visual counterpart: selection ring and panel, Morrow's text, travel fade.                                                                                                                    |
| Language                               | `lang="en"` is already on `<html>`. All text is simple English.                                                                                                                                                |

Decorative items (ships, ruins, mist, fog, frame) are `aria-hidden` and `pointer-events: none`.

---

## 11. Rendering architecture and performance

### 11.1 Camera and rendering

- One container (`WorldView`) holds every world layer in a 2200 × 2200 box and is moved with a single CSS `transform: translate(...) scale(...)`, driven by three CSS variables (`--cam-x`, `--cam-y`, `--cam-s`) written in `requestAnimationFrame`. No React re-render happens per frame.
- Markers and labels read the same variables with `calc()`, so they track the camera without JavaScript layout work.
- The sea renderer receives the same camera values directly.
- `will-change: transform` is set on the world container **only while a gesture or tween is active** and removed afterwards. Leaving it on can pin a low-resolution raster and make the map blurry after zooming.

### 11.2 Budgets (REQ-A10)

| Budget                   | Target                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| First visible frame                          | Under 1 s on an ordinary laptop                                        |
| Tap to visible selection | Under 100 ms                                                                                                                               |
| Frame rate, full mode    | Median 55 fps or better, no frame over 50 ms                                                                                               |
| Frame rate, lite mode    | 30 fps or better                                                                                                                           |
| Atlas JavaScript chunk   | 60 kB gzip or less (no new dependencies)                                                                                                   |
| Main bundle growth       | 2 kB gzip or less (lazy route glue and `AtlasLoading`)                                                                                     |
| Placeholder art          | 700 kB raw total, no single file over 80 kB                                                                                                |
| Final art                | 3.5 MB transfer, 40 MB decoded                                                                                                             |
| DOM nodes in the Atlas   | About 300 or fewer                                                                                                                         |
| Animated layers          | About 50 or fewer in full mode, all `transform` and `opacity`, grouped so one animation can drive several elements. About 10 in lite mode. |
| WebGL contexts           | 1, released on unmount                                                                                                                     |

Budgets are checked by a dependency-free script, `scripts/check-atlas-budget.mjs`, that reads the build output with Node built-ins. It is a documented manual step and needs no `package.json` change.

### 11.3 Techniques

- Lazy route and no new dependencies, so the Opening bundle is untouched (REQ-A10-07).
- Per-item art boxes and 1.5 px per unit raster limit, for decoded-memory control.
- Only `transform` and `opacity` animate. No SVG filters. Glow uses gradients.
- Shader at half resolution, 24 fps, paused when hidden.
- Fog bands reuse one image. Ships reuse four small symbols.
- Markers update through CSS variables. Selection and highlight state is per-kingdom and memoised, so selecting one kingdom re-renders only the affected kingdoms.
- Timers, listeners, observers, the rAF loop and the WebGL context are all released on unmount (REQ-A10-08).

### 11.4 Choosing full or lite (`detailLevel.ts`)

Lite is chosen once per session when any of these is true, and a weak-device decision lasts until the page is reloaded:

| Signal                                                                                                          | Notes                                                |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `navigator.deviceMemory` of 2 or less, or `hardwareConcurrency` of 2 or less                                    | Where the browser provides them                      |
| `navigator.connection.saveData` is true                                                                         | Respect a data-saving request                        |
| WebGL unavailable, software-rendered, or context lost                                                           | The sea falls back to CSS and the level becomes lite |
| Frame monitor: median frame time above 26 ms over 90 frames, checked in the first 15 s and then in 10 s windows | One-way downgrade, never upgrades in a session       |
| Query `?atlasDetail=lite` (or `full`)                                                                           | Manual QA override. It is not shown in the UI.       |

Reduced motion is separate and produces the static level. The frame monitor stops after 10 s of stable frames and restarts after a resize.

### 11.5 Failure handling

| Failure                       | Result                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------- |
| WebGL missing or context lost | CSS sea. No message.                                                             |
| Shader compile failure        | CSS sea. A single `console.warn`.                                                |
| Image fails to load           | Layer stays hidden. Marker shows the realm's placeholder icon. Controls work.    |
| Audio blocked or missing      | Silent. Nothing in the Atlas depends on sound.                                   |
| Lazy chunk fails to load      | Router error is out of scope here. The Opening and stub behaviour are unchanged. |

### 11.6 How performance is measured on laptops and desktops

The budgets in 11.2 are only useful if they are checked on realistic hardware. Desktop and laptop is the primary platform, so every pass or fail gate sits there. Phones get a usability check, and tablets are not measured. This plan is what I will run during verification and report back.

#### Device classes

| Class | Examples                                                                                                          | Browsers                         | Purpose                                                              |
| ----- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------- |
| D1    | Ordinary Windows laptop: integrated graphics (Intel UHD or Iris Xe, AMD Vega), 8 GB, 1366 × 768 to 1920 × 1080, scaling 100–150% | Chrome and Edge, then Firefox    | **Gate:** full mode must be smooth                                   |
| D2    | Windows desktop or laptop with a discrete GPU, at 1440p, ultrawide (3440 × 1440) or 4K                            | Chrome and Edge                  | **Gate:** full mode must be smooth, and the pixel cap must keep the sea cost flat on big screens |
| D3    | Low-end Windows laptop: 4 GB, dual-core, 1366 × 768                                                               | Chrome and Edge                  | **Gate:** lite mode must be smooth, and full mode must hand over to lite through the frame monitor |
| Sim   | Any machine with Chrome DevTools CPU throttling at 4× and 6×, plus a run with hardware acceleration switched off  | Chrome or Edge                   | Stand-in when a class is not at hand. GPU speed cannot be throttled, so this simulates CPU pressure only. |
| P1    | Any current phone                                                                                                 | Chrome or Safari                 | **Usability check only.** Not a performance gate.                    |

I can run Sim and the machine I am on myself. For D1, D2 and D3 I will report real results for any hardware you can give me access to, and say clearly which classes were simulated. Tablets are not a device class.

#### Metrics

| Metric                              | How it is captured                                                                                                                             |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Frame time (median, p95, worst)     | A `requestAnimationFrame` sampler in the QA overlay. This measures the page, so it includes the cost of the sea on the compositor.            |
| Frames over 50 ms                   | Same sampler                                                                                                                                   |
| Long tasks                          | `PerformanceObserver` for `longtask`                                                                                                           |
| First visible frame                 | `performance.mark` at the start of the route and again when the markers have painted. The difference is reported.                              |
| Click to visible selection          | `event.timeStamp` to the next frame after a marker is activated                                                                                |
| Window resize smoothness            | Frame stats while dragging the window edge across the desktop range                                                                            |
| Sea cost                            | **A/B**: the same scenario with `?atlasDetail=lite` (CSS sea) and with the default. The difference in median frame time is the sea's cost.    |
| GPU time of the sea                 | `EXT_disjoint_timer_query` where the browser offers it (Chrome and Edge on Windows). Where it is missing, the A/B is the only measure.         |
| Memory over time                    | DevTools heap snapshots at 1 and 5 minutes (growth means a leak), and the decoded-image total from the Memory panel                            |
| Download size and chunk sizes       | `scripts/check-atlas-budget.mjs` reads the build output with Node built-ins                                                                    |

#### The QA overlay

- Enabled **only** by `?atlasPerf=1` in the address. Off by default. Never shown to children.
- Shows live frame stats and the current detail level on screen.
- **Local only:** nothing is stored, no network request is made, no analytics. This keeps `child-safety.md` privacy rules intact.
- It is a small module that is not loaded unless the query is present.

#### Test script (60 seconds, repeated in Full, Lite and "WebGL off")

1. Load `/atlas` cold (first visit, caches empty) and note the first-frame time.
2. Idle 20 s, watching frame stats and the sea.
3. Click each of the six kingdoms in turn, open and close the panel with the mouse and with the keyboard.
4. Resize the window from its largest to 1280 × 720 and back, and then narrow it to phone width and back.
5. Move the window to a second monitor or change display scaling, if available.
6. Press "Enter" on a kingdom and check the travel fade.
7. Repeat idle for 5 minutes in one run to check for memory growth.

On a phone (P1) the script is a usability pass only: load, select every kingdom, use the picker and zoom buttons, rotate, enter a kingdom.

#### Pass criteria

| Class | Mode | Median frame               | p95 frame     | Worst frames     | First frame | Click to selection | Sea cost (A/B)                                                                      |
| ----- | ---- | -------------------------- | ------------- | ---------------- | ----------- | ------------------ | ----------------------------------------------------------------------------------- |
| D1    | Full | 16.7 ms (60 fps) to 18 ms  | 25 ms or less | None over 50 ms  | 1 s or less | 100 ms or less     | 2 ms or less of main-thread frame time; GPU time 4 ms or less where measurable       |
| D2    | Full | 16.7 ms (60 fps) to 18 ms  | 25 ms or less | None over 50 ms  | 1 s or less | 100 ms or less     | Within 1 ms of the D1 result on the same scenario (the pixel cap keeps it flat)      |
| D3    | Lite | 33 ms (30 fps) or better   | 40 ms or less | None over 100 ms | 1 s or less | 100 ms or less     | Not applicable (CSS sea)                                                             |
| P1    | Any  | Usable: every step in the phone script completes, no crash and no unreachable kingdom. No frame-rate gate. |        |                  |             |                    |                                                                                     |

In every mode and class, the heap must stay stable over 5 minutes (no steady growth).

#### What happens if a class fails

| Result                                   | Action                                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Full fails on D1 or D2                   | Lower the sea resolution cap or frame rate first. If still failing, make the CSS sea the default for that class by tightening the weak-device signals, and tell you. |
| Lite fails on D3                         | Remove more ambience (for example mist drift), and report the change.                                    |
| Sea cost above its limit                 | Same as the first row                                                                                    |
| Memory grows                             | Treated as a defect and fixed before sign-off                                                            |
| Phone usability step fails               | Treated as a defect (a kingdom that cannot be reached is a defect). A slow frame rate on a phone is not. |

The runtime frame monitor (11.4) applies the same idea on the user's own device while the app runs: if frames are slow for long enough, the Atlas moves itself to lite mode. The measurement plan above checks that this happens at the right time and does not trigger on a healthy device.

---

## 12. Integration with existing systems

### 12.1 Routing and the AtlasStub

`routes.tsx` changes the `/atlas` element only:

```tsx
const AtlasScene = lazy(() =>
  import("@/scenes/Atlas").then((m) => ({ default: m.AtlasScene })),
);
// { path: '/atlas', element: <Suspense fallback={<AtlasLoading />}><AtlasScene /></Suspense> }
```

The barrel exports a named `AtlasScene`, so no default export is needed. The `routes.tsx` import of `AtlasStub` is removed, and the comment above the router is updated to say the stubs file now holds only the realm stub and one legacy export.

**`AtlasStub` policy (P3): retained, legacy, test-only, never used by the live app.**

| Question                                    | Answer                                                                                                                                                                                                      |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Why keep it?                                | `openingFlow.test.tsx` imports it, and `SocietyIntroScene.test.tsx` (line 310) asserts the module still exports it (Spec 02 REQ-O12-02). Keeping it leaves those approved tests unedited.                   |
| What changes in `RouteStubs.tsx`?           | A comment only. The component and its rendered text are untouched, so nothing that depends on it changes.                                                                                                   |
| How is it marked?                           | A doc comment that starts with `LEGACY / TEST-ONLY` (text below).                                                                                                                                           |
| Why not the `@deprecated` tag?              | The project's strict ESLint config includes the `no-deprecated` rule. A tagged symbol would raise a lint error in the two Spec 02 tests that import it, forcing edits to them. A plain comment avoids that. |
| How is "not used by the live app" enforced? | Two tests (below). Neither needs an ESLint or `package.json` change.                                                                                                                                        |

Proposed comment on `AtlasStub`:

```tsx
/**
 * LEGACY / TEST-ONLY. The Spec 01 placeholder for /atlas.
 * The live router no longer uses it: /atlas renders the Enchanted Atlas (Spec 03).
 * It stays exported only because approved Spec 02 tests import it.
 * Do not import it from application code.
 */
```

Enforcement tests (in `routes.test.tsx`):

1. **Real route test:** rendering the real `router` at `/atlas` shows the Atlas and does **not** show the stub's text.
2. **Source scan test:** every source file is read as text (Vite's `import.meta.glob` with `?raw`). The only files allowed to mention `AtlasStub` are `RouteStubs.tsx` itself and files ending in `.test.ts` or `.test.tsx`. Any other mention fails the test.

### 12.2 Progress and persistence (Zustand)

- **Read:** `useProgress().realms[id].visited` gives each kingdom's status.
- **Write:** `markVisited(id)` on "Enter" only.
- **Not used:** `challengesCompleted`, `unlockedAt`, `hasSeenOpening`.
- **No new persisted fields.** The Atlas UI store is in memory.
- `resetProgress()` updates every marker, because markers subscribe to the store.

### 12.3 Audio

`ATLAS_SOUNDSCAPE` is claimed with `useSoundscape` in `AtlasScene`. Claiming it crossfades from the hall music through the existing deferred-release mechanism (REQ-A09-01, A09-06).

```ts
export const ATLAS_SOUNDSCAPE: Soundscape = {
  id: "atlas",
  music: "/audio/atlas/atlas-theme.wav",
  ambience: ["/audio/atlas/sea-night.wav", "/audio/atlas/wind-chimes.wav"],
};
```

#### The five proposed placeholder files

All five are generated by extending `scripts/generate-placeholder-audio.mjs` (dependency-free, deterministic, new fixed seeds 1012–1016). The script writes only missing files, so the 11 existing files stay byte-identical.

| #   | File                                   | Kind          | Length | Recipe                                                                                         | Peak | Purpose                                                                                          | Where and when it is used                                                                                                                                                                                                                     |
| --- | -------------------------------------- | ------------- | ------ | ---------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `public/audio/atlas/atlas-theme.wav`   | Music loop    | 20 s   | Soft music-box melody in a minor pentatonic scale over a gentle pad, slow swell, seamless loop | 0.28 | The Atlas's emotional bed: calm, curious, a little mysterious. It is the music of the whole map. | Music channel of `ATLAS_SOUNDSCAPE`. Starts when `AtlasScene` mounts (crossfade of 1.5 s from `society-hall.wav`). Plays while the Atlas is open. Fades out when the child enters a kingdom, because the realm stub claims no soundscape yet. |
| 2   | `public/audio/atlas/sea-night.wav`     | Ambience loop | 14 s   | Low-passed noise with a slow swell, seamless loop                                              | 0.18 | The sound of the dark sea, matching the visible water.                                           | Ambience channel 0 of `ATLAS_SOUNDSCAPE`. Plays alongside the music for the whole visit.                                                                                                                                                      |
| 3   | `public/audio/atlas/wind-chimes.wav`   | Ambience loop | 18 s   | Sparse, very soft chime tones on a light breeze, seamless loop                                 | 0.12 | A touch of magic: the "alive" feeling around the golden lamps.                                   | Ambience channel 1 of `ATLAS_SOUNDSCAPE`. Plays alongside the sea for the whole visit.                                                                                                                                                        |
| 4   | `public/audio/sfx/ui/realm-select.wav` | SFX           | 0.5 s  | Two soft rising bell tones                                                                     | 0.16 | Confirms that a kingdom was selected.                                                            | Event `ui.realm-select`, played through `useAudio().playSfx` once each time the selection changes, whether chosen from a map marker or from the phone "Kingdoms" picker. Visual counterpart: the selection ring and the panel.                |
| 5   | `public/audio/sfx/ui/realm-enter.wav`  | SFX           | 1.2 s  | Warm swelling chord with a soft sparkle tail                                                   | 0.20 | Marks the moment of entering a kingdom.                                                          | Event `ui.realm-enter`, set as the `sfxEvent` of the panel's "Enter" `Button`, so it plays on activation. Visual counterpart: Morrow's happy twirl and the fade to night.                                                                     |

**Loudness check** with default channel volumes (music 0.7, ambience 0.5, SFX 0.8): music bed 0.28 × 0.7 = **0.196**. Select 0.16 × 0.8 = **0.128**. Enter 0.20 × 0.8 = **0.160**. Both effects sit below the bed. Every loop is crossfaded at its seam and every one-shot has an attack of at least 10 ms, so nothing clicks or startles. No creaks, sudden silences, heartbeats or buzzers (REQ-A09-03).

**Catalog change:** `soundCatalog.ts` points `ui.realm-select` and `ui.realm-enter` at the new `.wav` paths (today they are `.mp3` entries with no file). No new `SfxEvent` type is needed.

#### Every sound the Atlas can play

| Sound                              | Source                        | Triggered by                                                                         |
| ---------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------ |
| Atlas music and two ambience loops | New (files 1–3)               | Scene mount, via `useSoundscape`                                                     |
| `ui.realm-select`                  | New (file 4)                  | Selecting a kingdom (marker or picker)                                               |
| `ui.realm-enter`                   | New (file 5)                  | "Enter" button                                                                       |
| `character.morrow-speak`           | Existing (`morrow-chime.wav`) | Each Morrow welcome line, each castle line, each help line                           |
| `ui.button-click`                  | Existing (`button-click.wav`) | "Next", "Skip", "Okay!", "Close", "Help", and the zoom, whole-map and picker buttons |

There are no sounds for hovering, closing the panel by Escape, or returning from a kingdom. With every sound muted or blocked, nothing in the Atlas loses meaning.

**Replacing placeholders:** a final file at the same path needs no code change. A different format (for example `.mp3`) means editing a path in `soundCatalog.ts` or `atlas.audio.ts`, which are data files.

### 12.4 Other reuse

| Existing                   | Used for                                                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `Morrow`                   | Guide in the dock (moods idle, speaking, happy). Appearance untouched.                                                               |
| `DialogBox`                | Morrow's lines. Its `role="status"` live region announces each one.                                                                  |
| `Button`                   | Enter, Close, Next, zoom tools (secondary or ghost variants).                                                                        |
| `Transition`               | Scene wrapper.                                                                                                                       |
| `AudioControls`            | Unchanged, bottom right.                                                                                                             |
| `realmRegistry`            | Names, taglines, `colorPalette`.                                                                                                     |
| `useIsPortrait` pattern    | Same `matchMedia` approach for orientation. A small shared hook in the Atlas, not imported from Opening, so Opening stays untouched. |
| Existing `placeholderIcon` | Marker emblem while kingdom art loads.                                                                                               |

### 12.5 What this spec changes outside `src/scenes/Atlas/`

| File                                                    | Change                                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/core/routing/routes.tsx`                           | `/atlas` element only                                                                                      |
| `src/core/routing/AtlasLoading.tsx`                     | New                                                                                                        |
| `src/core/routing/RouteStubs.tsx`                       | Comment only: `AtlasStub` marked legacy and test-only (12.1)                                               |
| `scripts/check-atlas-budget.mjs`                        | New: reads build output with Node built-ins to check size budgets                                          |
| `src/core/audio/soundCatalog.ts`                        | Two data entries                                                                                           |
| `src/styles/keyframes.css`                              | New keyframes `ship-sail`, `ship-bob`, `sea-shimmer-a`, `sea-shimmer-b`, `steam-rise`, `gear-turn`, `sway` |
| `scripts/generate-placeholder-audio.mjs`                | Five new recipes                                                                                           |
| `public/audio/atlas/` and `public/audio/sfx/ui/`        | New generated files                                                                                        |
| `src/assets/scenes/atlas/`                              | New placeholder art                                                                                        |
| `.kiro/steering/design-system.md`, `realm-authoring.md` | After approval, amendments in section 14                                                                   |

Nothing under `src/scenes/Opening/`, `src/scenes/SocietyIntro/`, `package.json`, `package-lock.json`, `DEPENDENCIES.md` or ESLint config changes.

---

## 13. Dependencies

**None added.** The Atlas uses only packages already in `DEPENDENCIES.md`: React 19.1.0, Framer Motion 12.23.6, Zustand 5.0.6, Howler 2.2.4, React Router 7.18.5, Tailwind 3.4.17. WebGL is a browser API.

---

## 14. Exact proposed amendments to the steering files (D10)

**Applied.** The text below was approved and has been applied to both files in `.kiro/steering/`. It is kept here for the record, with where each edit went.

### 14.1 `design-system.md`

Seven edits. Each says where it goes and shows the exact text to insert.

**Edit 1. Section "Scene Artboards": add two bullets after the existing last bullet** ("Final artwork replacing a placeholder layer must keep the same artboard size, crop and safe area."):

```markdown
- **Atlas world artboard (Spec 03).** _Adds a new rule; adjusts no existing rule._ The Enchanted Atlas uses a **2200×2200 world artboard** instead of 1600×900. The whole world is scaled to fit the map area (`contain`), and a full-viewport sea fills the rest, so no screen shape crops a kingdom. Key art stays inside the central circle of radius 1000 units, which leaves at least 100 units of sea around the outermost land. Every kingdom and the castle is placed by data in `src/scenes/Atlas/atlasLayout.ts`. The 1600×900 artboard and safe area above still apply to the Opening and Society scenes.
- **Raster art budget (Spec 03).** Raster scene art is authored at 1.5 px per world unit and placed in per-item boxes (for example a 640×640-unit tile per kingdom), never in a full-world transparent canvas. A scene's decoded images total at most 40 MB, and its transfer is at most 3.5 MB.
```

**Edit 2. Section "CSS Ambient Animation Conventions", after the "Approved exceptions (Spec 02, design §12)" list, add:**

```markdown
**Approved exceptions (Spec 03, design §8):**

- **Large, slow environmental objects** (ships, kingdom mist, the CSS sea shimmer) may loop over **35–120 s**, like fog. _Adjusts rule 2 (2s–8s):_ big things crossing a scene read as calm only when they move slowly.
- **Slow gear turns** may loop over **60–90 s**. _Adjusts rule 2 (2s–8s):_ the same reasoning.
- Small motions (bobbing, swaying, steam, floating) stay within 2s–8s. Everything still uses only `transform` and `opacity`.
```

**Edit 3. Same section, after the "Available keyframe classes" list, add:**

```markdown
_Added in Spec 03:_ `ship-sail`, `ship-bob`, `sea-shimmer-a`, `sea-shimmer-b`, `steam-rise`, `gear-turn` and `sway` (defined in `src/styles/keyframes.css`).
```

**Edit 4. Section "Framer Motion Guidelines", after the "Approved exception (Spec 02, design §12)" paragraph, add:**

```markdown
**Approved exception (Spec 03, design §8):** Framer Motion's imperative `animate()` may tween camera values (zoom and pan) that are written to CSS variables, for one-off moves such as a settle on arrival, focusing on a kingdom, or travelling into one. _Adjusts nothing:_ it is still a one-off story beat. Looping ambience stays in CSS or in the approved WebGL layer below.
```

**Edit 5. New section, added directly before "## Audio Design Language":**

```markdown
## WebGL Ambience

_Added in Spec 03 (design §1.3). Adds a new rule; adjusts no existing rule._

A single dependency-free WebGL canvas may draw a large ambient surface (currently the Atlas sea). Rules:

1. It is decoration only. It never carries information, never receives input, and nothing depends on it.
2. A complete CSS version of the same surface must exist. It takes over, with no visible gap or error, when WebGL is unavailable, software-rendered, lost or too slow, and when the device is judged low-powered.
3. Under `prefers-reduced-motion: reduce` it draws one still frame.
4. It renders at reduced resolution (at most 1 million pixels) and at a capped frame rate, pauses when the page is hidden, and releases its context when the scene unmounts.
5. It uses only palette tokens, and stays within the limits in `child-safety.md`: no flashes, and no change faster than about 0.3 Hz.
6. Only one WebGL context may exist at a time.
```

**Edit 6. Section "Z-Index Scale", after the table, add:**

```markdown
_Spec 03 usage, no new levels:_ the Atlas map art sits at `z-base`. Kingdom markers and map tools sit at `z-raised`. The dock and info panel sit at `z-overlay`. The "enter a kingdom" fade sits at `z-modal`. `AudioControls` stays at `z-top`.
```

**Edit 7. Section "Color Palette", after the "Accent" table, add:**

```markdown
**Realm accents (Spec 03).** A realm's `colorPalette` (from its `realm.config.ts`) may colour decoration such as coast glow, panel borders and marker rings. It must never be the only way to show meaning (WCAG 1.4.1), and it must not carry text.
```

### 14.2 `realm-authoring.md`

Three edits.

**Edit 1. Section "Required File Structure", the sentence below the code block.**

Old:

```markdown
No files outside this directory are modified when adding a new realm, except for three registration steps (see below).
```

New:

```markdown
No files outside this directory are modified when adding a new realm, except for four registration steps (see below).
```

**Edit 2. Section "Registration Steps", the first sentence.**

Old:

```markdown
After creating the realm directory and `realm.config.ts`, register the realm in exactly these three places:
```

New:

```markdown
After creating the realm directory and `realm.config.ts`, register the realm in exactly these four places:
```

**Edit 3. Same section, add a fourth step directly after "### 3. `RealmId` type" (before the "---" that precedes "## Realm ID Naming Convention"):**

```markdown
### 4. Atlas placement — `src/scenes/Atlas/atlasLayout.ts`

_Added in Spec 03._ Place the realm on the Enchanted Atlas. Add one entry with the realm's world position, hit circle, art boxes, road and reading-order index, and add its art under `src/assets/scenes/atlas/kingdoms/<realm-id>/` (`land`, `glow`, `mist` and `lights`). Placement lives in the Atlas, never in the realm's own directory, so the cross-realm rule is kept. The Atlas reads names, taglines and colours only through `realmRegistry`. A layout test fails if a hit circle overlaps another, leaves the world, or is smaller than 44 CSS px at the smallest supported stage.
```

**Not changed:** `child-safety.md`, `coding-standards.md`, `dependency-policy.md`. No amendment touches a child-safety rule.

---

## 15. Copy for review: Morrow's lines, kingdom descriptions and all other text

Every word a child can see or hear on the Atlas is listed here, so one review covers all of it. Lines live in data files (`morrowAtlasDialogue.ts`, `atlasContent.ts`). Rules: 15 words or fewer, age-5 vocabulary, warm, never a teacher's voice, never directing the child to a particular kingdom or order, never "wrong", "failed", "locked", "first", "finish" or "recommended".

### 15.1 Morrow's lines

Morrow speaks through the shared `DialogBox`. Each line plays `character.morrow-speak` and sets Morrow to `speaking` (a small bob), as in Spec 02.

| ID  | When it appears                                 | Line                                                                      | Words |
| --- | ----------------------------------------------- | ------------------------------------------------------------------------- | ----- |
| W1  | Welcome, first line                             | "Look! The Enchanted Atlas, a whole world waiting for curious explorers." | 11    |
| W2  | Welcome, second line                            | "Six lands glow around our castle. You can visit any of them."            | 12    |
| W3  | Welcome, third line                             | "Which land makes you most curious? Tap it and we'll peek inside."        | 12    |
| I1  | Idle caption (static text, not spoken)          | "Where shall we explore?"                                                 | 4     |
| C1  | Tapping the castle (1st tap, then cycles)       | "That's our Society castle, home of every curious explorer!"              | 9     |
| C2  | Tapping the castle (2nd tap)                    | "I keep the Society's secrets up in the tallest tower."                   | 10    |
| C3  | Tapping the castle (3rd tap)                    | "Every golden road starts at our front door."                             | 8     |
| C4  | Tapping the castle (4th tap)                    | "Each golden road leads somewhere wonderful. Pick any you like!"          | 10    |
| H1  | "Help" button or tapping Morrow                 | "Tap any land to peek inside. Tap Enter when you're ready to visit."      | 13    |
| H2  | Same, only when pan and zoom controls are shown | "Use the plus and minus buttons to look closer, or drag the map."         | 13    |
| E1  | Pressing "Enter" on a kingdom                   | "Off we go! Stay curious!"                                                | 5     |

**Buttons that go with the lines:** "Next →" (W1 and W2), "Okay!" (W3), "Skip" (on every welcome line). "Next →" is the same control as Spec 02's dialogue. These labels are dialogue controls, not kingdom text.

**What was removed from v0.1:** the "Welcome back, explorer! Which land shall we visit today?" line. Morrow no longer speaks when the child returns.

#### Welcome behaviour (revised, P5)

| Situation                                                                 | What happens                                                                                                                                                                                                      |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First arrival, no kingdom ever entered, welcome not yet seen this session | After the world settles (about 1.2 s), Morrow says W1 with one chime. The child taps "Next →" for W2 and W3, or "Skip". Nothing advances on a timer.                                                              |
| The welcome ends                                                          | The child taps "Okay!" or "Skip", or does anything else on the map (selects a kingdom, taps the castle, presses Help). Morrow then shows the idle caption I1 and the welcome does not return **in this session**. |
| Any later arrival after a kingdom has been entered                        | **Silence.** No line, no chime, no announcement. Morrow floats quietly with the idle caption I1. This covers every return from a kingdom.                                                                         |
| Arrival after the child saw the welcome but never entered a kingdom       | With W-A (recommended): the welcome plays once more in a new session. With W-B: it never repeats. See section 0.3.                                                                                                |
| After `resetProgress()`                                                   | The welcome plays again, as for a new child.                                                                                                                                                                      |
| During exploration                                                        | Morrow never speaks on his own: no idle nudges, no hints on a timer, no speech when a kingdom is selected. He speaks only when the child taps "Next →", the castle, Morrow or "Help", or presses "Enter".         |
| Screen reader                                                             | The idle caption is plain text, not a live region, so returning to the map announces nothing. Lines spoken after a tap use the `DialogBox` live region.                                                           |

The map is fully usable during the welcome. The welcome sits in the dock and never covers or blocks the map.

### 15.2 The six kingdom descriptions

The registry name, tagline and educational theme are **existing and unchanged**. The Atlas sentence is new and is the only text this spec adds to a kingdom's panel. It describes the approved theme in child language and changes no name, theme or character.

| Kingdom                    | Registry tagline (existing)                    | Registry theme (existing, adult-facing, not shown to children)      | **Atlas sentence (new, shown in the panel)**                    | Words |
| -------------------------- | ---------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------- | ----- |
| The Whispering Wilds       | Follow the patterns hidden in the forest       | Logic, reasoning, and pattern recognition                           | Follow clues and patterns hidden in the whispering forest.      | 9     |
| The Midnight Athenaeum     | Where words come alive in the dark             | Language, vocabulary, early literacy, and storytelling              | Find words and stories in a library full of moonlit books.      | 11    |
| The Clockwork Crypt        | Count the gears, solve the mysteries           | Numbers, counting, patterns, and early mathematics                  | Count gears and solve number puzzles inside the great clock.    | 10    |
| The Thornveil Conservatory | Discover the secrets of the living world       | Science, nature, plants, animals, and observation                   | Look closely at plants and creatures, and see how nature works. | 11    |
| The Peculiar Atelier       | Create the impossible, imagine the unthinkable | Creativity, imagination, drawing, and experimentation               | Draw, invent and try wild ideas in a workshop of wonders.       | 11    |
| The Hollow Hearth          | A warm place to understand your feelings       | Emotional intelligence, empathy, kindness, and social understanding | Share kind feelings and learn how friends care for each other.  | 11    |

Each panel shows: name, status ("Not explored yet" or "Visited"), the registry tagline, the Atlas sentence, then "Enter" and "Close".

### 15.3 Every other string

| Where                            | Text                                                                             |
| -------------------------------- | -------------------------------------------------------------------------------- |
| Page heading (h1)                | The Enchanted Atlas                                                              |
| Map description (screen readers) | A map of a magical world with a castle in the middle and six kingdoms around it. |
| Kingdoms list label              | The six kingdoms                                                                 |
| Castle button name               | The Curious Children's Society castle                                            |
| Kingdom button name              | "{kingdom name}, not explored yet" or "{kingdom name}, visited"                  |
| Status text (panel, chip)        | Not explored yet / Visited                                                       |
| Panel buttons                    | Enter / Close                                                                    |
| Dock buttons                     | Help / Skip / Next → / Okay!                                                     |
| Map tools (accessible names)     | Zoom in / Zoom out / Show the whole map / Kingdoms                               |
| Kingdoms picker title            | Choose a kingdom                                                                 |
| Loading screen                   | Opening the Atlas…                                                               |
| Live announcement on selecting   | "{kingdom name}. {status}. {Atlas sentence}"                                     |

There is no text drawn into any artwork. There is no counter, percentage, step label or "next" label anywhere on the map or in a kingdom panel.

---

## 16. Testing strategy

Vitest and React Testing Library, co-located tests, Howler mocked. WebGL is mocked by stubbing `HTMLCanvasElement.prototype.getContext` (jsdom has none). Scenes render in `createMemoryRouter`.

| Test file                     | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `atlasLayout.test.ts`         | Six ids match `REALM_IDS`. Reading order runs clockwise from The Whispering Wilds. Neighbour distance 700. Hit circles never overlap, stay inside the world, and are at least 44 px at the 320 px stage scale. Roads start at the castle and end at the kingdom. All art boxes are inside the world.                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `cameraMath.test.ts`          | Fit scale, clamp, world-to-screen and back, resize keeps `{cx, cy, f}`, zoom limits, clamp at f = 1 pins to centre.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `atlasContent.test.ts`        | Each sentence 15 words or fewer. No forbidden word ("locked", "blocked", "denied", "forbidden", "wrong", "failed", "mistake", "next", "first", "finish", "recommended", "step") in any kingdom-facing string. Accessible-name builder includes the visible name.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `morrowAtlasDialogue.test.ts` | All lines 15 words or fewer. No forbidden words.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `atlasUiStore.test.ts`        | Select replaces selection. Clear. Reset on unmount.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `detailLevel.test.ts`         | Each signal picks lite. Override query works. Downgrade is one-way within a session. Reduced motion yields static.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `createSeaRenderer.test.ts`   | No context returns a failure result. Context loss triggers the fallback callback. `dispose` releases the context.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `KingdomMarker.test.tsx`      | Name includes status. Glyph differs by state. Selecting calls the select handler and does not navigate or call `markVisited`. Focus ring class present. Label hidden when the scale is small, name still in the DOM.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `KingdomPanel.test.tsx`       | Shows name, status text, tagline and sentence. "Enter" present for both states. No `aria-modal`. Escape closes and focus returns. Close works.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `AtlasScene.test.tsx`         | Six kingdoms listed in order with names from the registry. All enterable on a fresh save. "Enter" calls `markVisited`, then navigates to `/realm/<id>`, with `ui.realm-enter`. Visiting one does not change another. Visited persists across remount. `resetProgress()` clears indicators. No indicator or message when all six are visited. No progress text, step number or "next". Tab order is castle, six kingdoms, panel, tools. Castle tap shows a Morrow line and does not navigate. Welcome shows with zero visited and advances only on "Next". Reduced motion: no animation classes mounted. Lite mode removes ambient classes but keeps all controls. Unmount clears timers, listeners and the renderer. The Atlas never reads `challengesCompleted` or `unlockedAt`. |
| `MapTools.test.tsx`           | Hidden at large scale, shown at small scale. Zoom in and out respect limits. "Show the whole map" resets. Picker lists six in order. Choosing one selects it and brings it into view.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `routes` (extended)           | `/atlas` renders the Atlas, not the stub. The Opening routes still render as before.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `soundscape` (extended)       | Moving from `/intro` to `/atlas` crossfades with no silence.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `generate-placeholder-audio`  | Re-running writes nothing for existing files. New files are byte-identical across two runs. Peak levels stay under the bed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

**Regression:** all existing Spec 01 and Spec 02 tests must still pass without edits. `npm test`, `npm run lint`, `npx tsc -b`, `npm run build` and `npm audit --omit=dev` must exit 0 (REQ-A15-03).

**Manual checks** (I will run these and report): contrast over real art, a screen-reader walk-through (list, names, announcements), touch on a touch-screen laptop (if available) and a phone, rotation, a reduced-motion pass, a muted pass, `?atlasDetail=lite`, WebGL disabled in the browser, a throttled-CPU run for the frame monitor, and a listen-through of the five new sounds.

### 16.1 Requirement traceability

| Requirements                 | Design sections   |
| ---------------------------- | ----------------- |
| A01 Route and entry          | 7.4, 12.1         |
| A02 World layout             | 4                 |
| A03 Six kingdoms             | 4.2, 4.3, 5.6     |
| A04 Free exploration, status | 5.1, 5.4, 6, 12.2 |
| A05 Interaction              | 5                 |
| A06 Accessibility            | 5.7, 5.8, 10      |
| A07 Motion                   | 8                 |
| A08 Morrow                   | 15                |
| A09 Audio                    | 12.3              |
| A10 Performance              | 1.2, 8.5, 11      |
| A11 Responsiveness           | 9                 |
| A12 Child safety             | 3.3, 6, 15        |
| A13 Persistence and reuse    | 12                |
| A14 Placeholder art          | 7                 |
| A15 Testing                  | 16                |

### 16.2 Tests added in v0.2

| Test file                               | Covers                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `routes.test.tsx`                       | The real `/atlas` route renders the Atlas, not the stub. A source scan shows `AtlasStub` is mentioned only in `RouteStubs.tsx` and test files.                                                                                                                                                                                                                                        |
| `layoutMath.test.ts`                    | `computeStageLayout` reproduces every row of the 15-viewport table in 9.3 (dock size, map size, scale, hit circle, labels, pan and zoom), with 0% map loss on every desktop and laptop row. A sweep of every window size from 360 × 320 to 3840 × 2160 finds no hit circle under 44 px and no cropped map. The type scale steps at 1920 px wide (section 9.7).                                                                                                                                                                |
| `welcome.test.tsx`                      | Welcome shows with no kingdom entered. It advances only on "Next →" and never on a timer. "Skip" and "Okay!" end it. Selecting a kingdom, tapping the castle or Help ends it. After one entered kingdom, arrival shows no line, plays no chime and announces nothing. After `resetProgress()` it shows again. If W-B is chosen: a saved flag keeps it from returning across sessions. |
| `MorrowGuide.test.tsx`                  | Morrow never speaks unprompted: no timer-driven lines. Idle caption is not a live region.                                                                                                                                                                                                                                                                                             |
| `dock.test.tsx`                         | The dock keeps the same size idle and with a panel open, so the map does not resize on selection. The panel's bottom row leaves a 68 px right gutter. The idle dock is transparent apart from its cards.                                                                                                                                                                              |
| `seaFallback.test.tsx`                  | Canvas mounts only in full mode. Failure, context loss and lite mode leave the CSS sea. Reduced motion renders one still frame. The CSS sea is mounted under the canvas in every case.                                                                                                                                                                                                |
| `perfOverlay.test.tsx`                  | The QA overlay is absent without `?atlasPerf=1`, stores nothing and makes no network call.                                                                                                                                                                                                                                                                                            |
| `generate-placeholder-audio` (extended) | Five new files at the paths in 12.3, peaks match the table, two runs are byte-identical, existing files untouched.                                                                                                                                                                                                                                                                    |

---

## 17. Risks and what approval triggers

### 17.1 Risks

| Risk                                                     | Mitigation                                                                                                                                         |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Placeholder art looks plain next to the ambition         | Richness bar and four tests in 3.5, placeholder level stated in 7.6, final-art brief in 7.5. The world's look comes from art, not from the shader. |
| The shader costs too much on a weak laptop               | Pixel cap of 1 million, 24 fps, runtime frame monitor, automatic CSS fallback, A/B measurement in 11.6.                                            |
| The CSS sea looks too different from the WebGL sea       | Shared palette file, same moon direction and vignette, side-by-side manual check.                                                                  |
| A blurry map after zoom (a pinned low-resolution raster) | `will-change` only during gestures (11.1). Checked manually.                                                                                       |
| Large final images exhaust memory on low-RAM laptops and phones                 | Per-item art boxes, 1.5 px per unit, 40 MB cap.                                                                                                    |
| Selecting a kingdom feels abrupt because the map moves   | The dock has a fixed size, so the map never moves on selection (9.2).                                                                              |
| The dock feels intrusive on a narrow phone               | Transparent dock, compact idle row, 0% map loss on desktops and laptops and at most 5.6% on phones across 15 viewports, closable card, AudioControls gutter (9.3, 9.6).                               |
| The panel does not fit on the smallest phone             | Vertical budget in 9.6 (278 of 284 px). The card scrolls if the text size is increased.                                                            |
| Unvisited kingdoms look disabled                         | Rules in section 6, plus a manual "does this look blocked?" check against the art.                                                                 |
| Morrow's welcome interrupts exploration                  | Welcome only before the first entered kingdom, never timed, never blocking, silent on every return (15.1).                                         |
| `AtlasStub` is imported by application code by mistake   | Comment marker plus the source-scan test (12.1).                                                                                                   |
| Hit areas overlap                                        | Layout test. Circles are 170 and 190 units with 700 spacing.                                                                                       |
| Text over art is unreadable                              | Every label sits on a night plate. Panel and dialogue are parchment.                                                                               |
| Dropping three.js limits future 3D                       | The sea sits behind a small interface (1.3.1), and section 2.4 gives the exact dependency request if you later want it.                            |

### 17.2 Status of approvals

| Approved item              | Status                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| P10 requirement amendments | Applied to `requirements.md` (v0.5)                                                                          |
| P4 steering amendments     | Applied to `design-system.md` and `realm-authoring.md`                                                       |
| The design as a whole      | Approved. The implementation task list is in `tasks.md` and awaits your approval before any code is written. |

---

## 18. Out of scope

- Tasks, code and implementation until you approve this design and the task list.
- Realm hubs and activities (Spec 04 onward).
- Final art and final audio.
- Any change to the Opening Experience, the six realm names, themes or characters, Morrow's look, or the dependency set.

---

## 19. Proposed amendments to `requirements.md` (v0.4 to v0.5)

**Applied to `requirements.md` (now v0.5).** These are the approved changes. "Old" was the previous text. "New" replaces it. "Add" is a new requirement. Sections 19.1 to 19.4 were applied. Section 19.5 was **not chosen** (W-A was approved) and is kept for the record only.

**Superseded in part by design revision 0.3 (requirements v0.6):** the tablet wording in the amendments below (for example REQ-A10-09 naming a tablet class) was later replaced when platform priorities changed. The current text is in `requirements.md`.

### 19.1 Header

Replace `**Version:** 0.4` with `**Version:** 0.5`. Replace the status line with:

```markdown
**Status:** Final draft. Design refinements from the design review are incorporated (AtlasStub, welcome behaviour, dock, performance measurement). Awaiting final approval. Tasks have NOT been started.
```

Insert above the existing "Revision 0.4" paragraph:

```markdown
**Revision 0.5:** Added: AtlasStub retained as legacy, test-only code (REQ-A01-06); fixed ring layout (REQ-A02-09); Morrow's welcome limited to the first arrival and silent on every return (REQ-A08-02, A08-03, A08-08); lite-mode signals and performance measurement (REQ-A10-04, A10-09 to A10-11); stage and dock rules (REQ-A11-05 to A11-07); the Atlas does not read `hasSeenOpening` (REQ-A13-03).
```

### 19.2 Section 3, dependencies table (AtlasStub)

Old row text in the `routes.tsx` row, "Change needed" column:

```markdown
Swap one route element. `AtlasStub` removed from `RouteStubs.tsx`.
```

New:

```markdown
Swap one route element. `AtlasStub` stays exported from `RouteStubs.tsx` as legacy, test-only code (REQ-A01-06). `routes.tsx` no longer imports it.
```

### 19.3 New and changed requirements

**Add `REQ-A01-06`** (after REQ-A01-05):

```markdown
**REQ-A01-06** The `AtlasStub` export in `RouteStubs.tsx` SHALL be retained, with its behaviour unchanged, because approved Spec 02 tests import it. It SHALL carry a comment marking it legacy and test-only. No application source file other than `RouteStubs.tsx` SHALL import or render it, and the live `/atlas` route SHALL render the Enchanted Atlas. Automated tests SHALL enforce both statements.
```

**Add `REQ-A02-09`** (after REQ-A02-08):

```markdown
**REQ-A02-09** The castle SHALL be at the centre of a 2200×2200-unit world artboard, at (1100, 1100). The six kingdoms SHALL be placed on a ring of radius 700 around it, at 330°, 30°, 90°, 150°, 210° and 270° measured clockwise from north, in the order The Whispering Wilds, The Midnight Athenaeum, The Clockwork Crypt, The Thornveil Conservatory, The Peculiar Atelier, The Hollow Hearth. The six roads SHALL have equal width and brightness.
```

**Replace `REQ-A08-02`.**

Old:

```markdown
**REQ-A08-02** On the child's first visit to the Atlas (when no kingdom has been visited), Morrow SHALL give a short welcome of 1–3 lines (each 15 words or fewer, age-5 vocabulary) via `DialogBox`, advanced only by the child tapping "Next". Lines SHALL NOT advance on a timer.
```

New:

```markdown
**REQ-A08-02** On the child's first arrival at the Atlas, defined as no kingdom ever having been entered and the welcome not yet having ended in the current page session, Morrow SHALL give a welcome of 3 lines (each 15 words or fewer, age-5 vocabulary) via `DialogBox`, advanced only by the child tapping "Next →" ("Okay!" on the last line). A "Skip" control SHALL end the welcome at any line. Lines SHALL NOT advance on a timer, and the map SHALL stay fully usable during the welcome.
```

**Replace `REQ-A08-03`.**

Old:

```markdown
**REQ-A08-03** On later visits Morrow SHALL be present but quiet: idle, with an optional tap for a hint. Morrow SHALL NOT repeat the welcome unless the child asks (a "Help" or Morrow tap).
```

New:

```markdown
**REQ-A08-03** After the welcome has ended, and on every arrival after at least one kingdom has been entered, Morrow SHALL be present and quiet: idle with a static caption. Morrow SHALL NOT speak, play a sound or trigger a screen-reader announcement on arrival. This includes every return from a kingdom. The welcome SHALL show again only after `resetProgress()` or, in a new page session, while no kingdom has ever been entered. Morrow SHALL speak again only when the child asks (Help, tapping Morrow or the castle, or the dialogue controls).
```

**Add `REQ-A08-08`** (after REQ-A08-07):

```markdown
**REQ-A08-08** Morrow SHALL NOT speak, prompt, nudge or call attention to himself on a timer, or in response to the child selecting a kingdom. Selecting a kingdom SHALL show the info panel only.
```

**Replace the last sentence of `REQ-A10-04`.**

Old:

```markdown
The detection method is a design decision.
```

New:

```markdown
Lite mode SHALL be chosen when any of these is true: low reported device memory or core count, the Save-Data hint, WebGL unavailable or software-rendered, a lost WebGL context, or a runtime frame monitor seeing sustained slow frames (design §11.4). A QA override `?atlasDetail=lite` or `?atlasDetail=full` SHALL exist and SHALL NOT be shown in the interface.
```

**Add `REQ-A10-09`, `REQ-A10-10`, `REQ-A10-11`** (after REQ-A10-08):

```markdown
**REQ-A10-09** Atlas performance SHALL be measured on at least one ordinary laptop class and one tablet class (real devices, or simulated with the simulation stated) using the script and pass criteria in design §11.6. The results, including an A/B comparison of the WebGL sea against the CSS sea, SHALL be reported before sign-off.

**REQ-A10-10** A QA performance overlay SHALL appear only when `?atlasPerf=1` is present. It SHALL store nothing, make no network request, and not be loaded otherwise.

**REQ-A10-11** The WebGL sea SHALL be decoration only. A complete CSS sea SHALL always be mounted beneath it. The canvas SHALL be capped at 1 million pixels and about 24 frames per second, SHALL pause when the page is hidden, SHALL release its context on unmount, and SHALL be replaced by the CSS sea, with no message, on failure or context loss.
```

**Replace `REQ-A11-05` and add `REQ-A11-06`, `REQ-A11-07`.**

Old `REQ-A11-05`:

```markdown
**REQ-A11-05** Layers SHALL stay aligned at every aspect ratio. The existing key-art safe area (x 500–1100, y 150–750 on the 1600×900 artboard) cannot hold the full archipelago, so the design SHALL propose an amendment to `design-system.md` "Scene Artboards" for the Atlas, to be approved at the design review (D10). No steering file is changed in this stage.
```

New `REQ-A11-05`:

```markdown
**REQ-A11-05** Layers SHALL stay aligned at every aspect ratio. The Atlas SHALL use a 2200×2200 world artboard scaled to fit the map area, with a full-viewport sea filling the remaining space, as set out in design amendment A1 (§14). The 1600×900 artboard and safe area remain in force for the Opening and Society scenes.
```

Add:

```markdown
**REQ-A11-06** The map area and the dock SHALL NOT overlap. The dock SHALL have a fixed size that does not change when a kingdom is selected, so the map never moves or rescales on selection. The dock SHALL be transparent apart from its cards.

**REQ-A11-07** At the viewports listed in design §9.3, the dock SHALL cost the map no more than 7% of its side length compared with a full-screen map. The idle dock SHALL be a single compact row of about 80 px. The bottom row of any dock card SHALL leave a 68 px right gutter so `AudioControls` is never covered.
```

**Replace `REQ-A13-03`.**

Old:

```markdown
**REQ-A13-03** The Atlas SHALL use `hasSeenOpening` only to decide the welcome flow. It SHALL still load if `hasSeenOpening` is `false` (for example a direct visit to `/atlas`).
```

New:

```markdown
**REQ-A13-03** The Atlas SHALL NOT read `hasSeenOpening`. Whether the welcome shows SHALL depend only on whether any kingdom has been entered (`visited`) and an in-memory session flag. The Atlas SHALL still load if `hasSeenOpening` is `false` (for example a direct visit to `/atlas`).
```

**Append to `REQ-A15-01`** (end of the list, before the final full stop):

```markdown
; the real `/atlas` route renders the Atlas and not the stub, and `AtlasStub` is mentioned only in `RouteStubs.tsx` and test files; the welcome shows only on first arrival, never advances on a timer, ends on Skip or Okay or any map action, and a return from a kingdom is silent (no line, chime or announcement); the dock keeps the same size idle and with a panel open; the stage layout numbers match design §9.3; the WebGL sea is replaced by the CSS sea on failure, context loss and in lite mode, and draws one frame under reduced motion; the QA overlay is absent without `?atlasPerf=1`
```

### 19.4 Section 4, decisions: rows to add

```markdown
| D11 | Hybrid rendering: illustrated layered world, dependency-free WebGL sea with a CSS fallback, and an HTML control layer. No new dependencies. | REQ-A10-04, A10-09 to A10-11 |
| D12 | `AtlasStub` retained as legacy, test-only code, unused by the live app. | REQ-A01-06 |
| D13 | Morrow welcomes the child on first arrival only and stays silent on every return. No new persisted field (option W-A). | REQ-A08-02, A08-03, A08-08, A13-03 |
```

### 19.5 Not chosen: W-B (a saved welcome flag) instead of W-A

Apply 19.3 as written, with these differences:

- In `REQ-A08-02`, replace "no kingdom ever having been entered and the welcome not yet having ended in the current page session" with "the welcome never having ended in any session".
- In `REQ-A08-03`, replace the sentence "The welcome SHALL show again only after `resetProgress()` or, in a new page session, while no kingdom has ever been entered." with "The welcome SHALL show again only after `resetProgress()`."
- In `REQ-A13-01`, remove the sentence "The Atlas SHALL need no new persisted fields and SHALL NOT use `challengesCompleted` or `unlockedAt` (REQ-A04-12)." and replace it with "The only new persisted field SHALL be `hasSeenAtlasWelcome` (REQ-A13-04). The Atlas SHALL NOT use `challengesCompleted` or `unlockedAt` (REQ-A04-12)."
- Replace `REQ-A13-03` with: "The Atlas SHALL NOT read `hasSeenOpening`. It SHALL still load if `hasSeenOpening` is `false`."
- Add:

```markdown
**REQ-A13-04** The progress store SHALL gain a persisted boolean `hasSeenAtlasWelcome` (default `false`) and an action `markAtlasWelcomeSeen()`, called when the welcome ends. `resetProgress()` SHALL reset it to `false`. A save made without the field SHALL load with `false`.
```
