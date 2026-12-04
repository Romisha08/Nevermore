# Spec 03: Enchanted Atlas, as built (task G3)

This note lists every place where the built Atlas differs from `requirements.md` v0.6, `design.md` v0.3 and `tasks.md` v1.1. The approved documents are not edited. Where a deviation was the owner's decision, it says so.

## Owner-requested changes (approved during implementation)

| # | Area | Design said | As built | Decision |
|---|---|---|---|---|
| 1 | Entering a kingdom (§5.2–5.4, REQ-A13-02) | Tap a kingdom to open its panel, then press "Enter" | Pointing at a kingdom, or focusing it, shows its details in the dock. A click, or Enter or Space, opens it at once. On touch, the first tap shows details and a second tap on the same kingdom opens it. No Enter button. A kingdom is marked visited at the moment it is opened. | Owner, "hover for details, click to enter" |
| 2 | Panel content (§5.3, §15.2) | Name, status, tagline, Atlas sentence, Enter, Close | Name, status, tagline, a new "You'll learn:" line, and Close (a convenience for touch and keyboard; never required). The Atlas sentence is still announced to screen readers. | Owner |
| 3 | "You'll learn" copy (new) | The registry's learning theme stays adult-facing and is never shown | Six child-language lines, written during implementation. **For your review:** Whispering Wilds "Patterns, clues and clever thinking"; Midnight Athenaeum "Letters, words and stories"; Clockwork Crypt "Counting, numbers and shapes"; Thornveil Conservatory "Plants, animals and how nature grows"; Peculiar Atelier "Drawing, making and big ideas"; Hollow Hearth "Feelings, kindness and friendship". | Owner: keep for now, review here |
| 4 | Morrow's help line (§15.1, H1) | "Tap any land to peek inside. Tap Enter when you're ready to visit." | "Peek at any land you like, then tap it to visit!" (no Enter button any more) | Owner: remove Enter instructions |
| 5 | Kingdom names (§5.7; design system "three font roles") | Name on a parchment plate, UI font | No plate. Each name is lettered in its own style, using fonts already on the device: Gabriola (Wilds), Palatino small caps (Athenaeum), Copperplate capitals (Crypt), Sitka italic (Conservatory), Ink Free (Atelier), Bookman (Hearth), each with a dark halo and a generic fallback. Goes beyond the design system's three font roles. On macOS and phones the faces fall back. | Owner |
| 6 | Hover and focus (§5.7, §9.7) | Hover raises the kingdom glow | The whole island floats up 24 world units (about 13 px at 1080p) with a golden outline that follows its coastline and a shadow beneath. Under reduced motion it does not move; the outline still shows. The outline is a CSS `drop-shadow` on one island at a time. The design's "no filters" rule is about SVG art files, which stay filter-free. | Owner |
| 7 | Focus indicator | Two-tone purple ring | Kept alongside the golden outline. | Owner |
| 8 | Moon (§4.10) | `clamp(96px, 15vmin, 220px)` | 30% larger: `clamp(124px, 19.5vmin, 286px)`, 84 px on phones, with a calm owl silhouette perched in its crescent. The owl is drawn in code (`MoonOwl.tsx`), not added as an art file. | Owner |
| 9 | Composition (§9.1, §9.3, §4.10) | Fit a 2100-unit square; title centred over the map | The camera fits the box the islands actually fill (2060 × 1920 units). On desktop the map is about 9% larger and fills the window height. The title heads the dock column. The frame (vignette, corners, moon, compass) encloses the whole window. On large screens the world may continue under the dock. Scale and hit-circle numbers in the §9.3 table change accordingly; dock and stage sizes do not. | Owner, composition fix |
| 10 | Atlas audio location (§12.3) | Five files in `public/audio/` | Installed there as designed. `src/scenes/Opening/openingSequence.test.ts` was changed so the Opening's 11 files are still checked exactly, by name, and the five Atlas files are checked separately. | Owner, Option A |

## Smaller deviations made during implementation

| # | Area | As built | Why |
|---|---|---|---|
| 11 | Dock minimum width (§9.1) | 244 px instead of 248 px | With the new fit, the smallest landscape phone (568 × 320) would lose more than 5.6% of the map |
| 12 | Labels at 200% zoom (§9.3) | At 960 × 540 the scale is 0.281, so all six names show; selected-only names start just below that | Follows from the new fit and the approved 0.26 threshold |
| 13 | Names on small maps | East and west names lean toward the map's centre | They ran off a 390 px phone screen |
| 14 | WebGL failure (§1.3.3 vs §11.4) | A WebGL failure falls back to the CSS sea with full ambience; it does not switch the whole Atlas to lite | §1.3.3 (the source of truth for the sea) says so; §11.4 disagrees. Raised with the owner in Group D. |
| 15 | Morrow in the side dock (§9.5) | Morrow keeps one size (112 px under 900 px tall, the type-scale size above) instead of shrinking when the panel opens | Pointing from kingdom to kingdom would otherwise make the dock jump |
| 16 | Selection sound | `ui.realm-select` plays on a touch peek and on choosing from the phone list; pointing with a mouse is silent | A chime on every mouse hover would be noisy |
| 17 | Focus after closing | Focus stays on (or returns to) the kingdom, not the panel heading | Enter must open the focused kingdom |
| 18 | `aria-expanded` / `aria-controls` on markers | Replaced by `aria-describedby="atlas-panel"` while a kingdom's details show | The marker no longer toggles a panel; it opens the kingdom |
| 19 | Budget baseline | `check-atlas-budget.mjs` measures main-bundle growth against the pre-Spec-03 build (159.63 kB gzip), not the Spec 01 figure | The Spec 01 figure predates Spec 02, so every Spec 03 build failed it |
| 20 | Performance fixes (F2) | Sparkle badges steady in lite; the outline uses three shadows, switches on without a transition, and is warmed up while the world loads (`FilterWarmup`) | Measured issues, see `perf-report.md` |
| 21 | Welcome timer | If the child acts on the map within the first 1.2 s, the welcome never appears | A bug found while testing |
| 22 | World art split | The world layers are their own lazy chunk; the frame art moved to `frameAssets.ts` | The heading and controls appear first, as §7.4 intends |
| 23 | QA overlay (F1, `?atlasPerf=1`) | Not built | Deferred as nonessential; measured with `.verify/` scripts instead |
| 24 | Spec 03 tests | Tests written for this spec were updated to the as-built behaviour (layout, camera, scene, marker, frame, content, dialogue). No Spec 01 or Spec 02 test was changed except `openingSequence.test.ts` (row 10). | Behaviour changed by the decisions above |

## Steering files

`design-system.md` and `realm-authoring.md` already carry the approved Spec 03 amendments (keyframes, 2200 artboard, WebGL ambience, atlas placement). Rows 5 and 6 above are not yet reflected there: the six kingdom letterings, and a CSS filter for the hover outline. If you want them to be permanent rules, the design system needs a short amendment.

## Not verified on real hardware or assistive technology

See `perf-report.md` and `audit.md`. All performance figures are from headless Edge on one PC, with throttling standing in for low-end devices. No real screen reader, phone or Firefox run was done.
