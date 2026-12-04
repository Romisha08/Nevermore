# Spec 03: Enchanted Atlas accessibility and child-safety audit (task G1)

**How checked.** Unit tests (Vitest, Testing Library) and a browser audit of the production build in headless Edge 157 (`.verify/cdp-a11y.mjs`, `.verify/cdp-hover.mjs`). The browser audit reads Chromium's accessibility tree, which is what a screen reader receives, and drives real keyboard, mouse and emulated touch input. **No real screen reader (NVDA, Narrator, VoiceOver) was used, and no physical phone or tablet.** Screenshots are in `.verify/shots-atlas-a11y/` and `.verify/shots-atlas-h/`.

## Automated checks

| Check | Result |
|---|---|
| Exactly one `h1`, "The Enchanted Atlas" | Pass |
| A list named "The six kingdoms" with six items | Pass |
| Castle first, then the six kingdoms clockwise from the Whispering Wilds (DOM and Tab order) | Pass |
| Every kingdom name includes its status ("…, not explored yet" / "…, visited") and contains the visible name | Pass |
| No `aria-modal`, no focus trap (focus leaves the page and returns) | Pass |
| Live regions: Morrow's dialogue and the selection announcement | Pass |
| The map region is described for screen readers | Pass |
| All art hidden from assistive technology; no unnamed images exposed | Pass |
| Tab order: castle → six kingdoms → panel Close → sound control (last) | Pass |
| Visible focus indicator on every Tab stop (purple two-tone ring on the map, plus the golden island outline) | Pass |
| Keyboard focus shows the kingdom's details; Enter and Space open it; Escape dismisses without entering | Pass |
| Touch: first tap shows details, second tap on the same kingdom enters, Close or empty map dismisses (all six) | Pass (emulated touch) |
| Every visible text 14 px or larger (smallest measured: 16 px) | Pass |
| Panel text contrast at least 4.5:1 (lowest measured: 16.7:1) | Pass |
| Reduced motion: no looping animation runs; hover shows the outline but the island does not move | Pass |
| Windows high contrast (forced colours): the focused kingdom keeps a visible 2 px system outline | Pass (emulated) |
| 200% browser zoom (960 × 540): map tools offered, no sideways scrolling, dock scrolls | Pass |
| Every button at least 44 × 44 px on a 360 × 640 phone (13 buttons) | Pass |
| Hit circles at least 44 px across the supported window range (layout test sweep) | Pass |
| No forbidden words ("locked", "wrong", "next", "first", "finish", …) in any kingdom-facing text, Morrow line or the map | Pass (tests) |
| No progress, count, step or "next" anywhere on the map; every kingdom enabled on a fresh save | Pass (tests) |
| Sea: no flash; no pattern changes faster than 0.3 Hz; tint and glint within the design caps | Pass (shader constants test) |
| Audio: nothing depends on sound; all five Atlas sounds play only after a user gesture | Pass |

**Note on the accessibility tree.** Chromium's tree dump lists the fixed sound button first. In the DOM it comes after the Atlas, and keyboard Tab reaches it last, so a screen reader's reading cursor also meets it last.

## Requires your review

- **A real screen-reader walk-through** (NVDA or Narrator on Windows): the list of six, each name and status, the announcement when a kingdom is focused, Morrow's lines, and entering a kingdom with Enter.
- **A real touch device:** first tap peeks, second tap enters, Close dismisses.
- **Readability of the six kingdom letterings over the art,** for a five-year-old, on your own screen. On macOS and phones they fall back to that device's fonts.
- **"Does an unvisited kingdom look blocked?"** against the art (unvisited kingdoms have more glow and mist, and are never dimmed).
- **Contrast of the name letterings over busy art.** It isn't measurable automatically, because the halo sits over varying art.
