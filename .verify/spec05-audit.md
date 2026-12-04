# Spec 05 — Accessibility and copy audit (task D1)

Date: 4 December 2026. Automated checks only, in jsdom (Vitest) and headless Edge (Checkpoint 1). Checks that need a person are listed at the end and are **not** passed.

## Automated results

| Check | Requirement | Evidence | Result |
| --- | --- | --- | --- |
| Forbidden words in every screen string (both existing scanners) | REQ-P09-05 | `PlayerSelectScene.test.tsx` › copy | Pass |
| "erased" appears only in the grown-up confirmation | design §6.3 | same | Pass |
| Text contrast ≥ 4.5:1 for every text colour pair on the screen | WCAG 1.4.3, REQ-P09-01 | same › contrast test (7 pairs) | Pass |
| Lantern colours ≥ 3:1 on card backgrounds | WCAG 1.4.11 | `lanterns.test.ts` | Pass |
| Lanterns differ by drawn emblem, not colour alone | WCAG 1.4.1, REQ-P04-01 | `PlayerSelectScene.test.tsx` › lanterns; screenshots | Pass |
| Every control ≥ 44 px; cards and lanterns ≥ 56 px, in list, create, parent check, grown-ups and confirm views | REQ-P09-02 | › accessibility audit | Pass (by touch-size token classes) |
| One `h1`; labelled explorer list; lanterns as a radio group with names and "taken" | REQ-P09-03 | › a new device; › lanterns | Pass |
| Keyboard order: explorers → New explorer → For grown-ups | REQ-P09-01 | › accessibility audit | Pass |
| Create an explorer by keyboard alone (Tab, arrows, Enter) | REQ-P09-01 | › accessibility audit | Pass |
| Confirmation dialog: focus starts on "Keep explorer", Tab stays inside, Escape cancels | REQ-P06-04 | › the grown-up area | Pass |
| Full-slots message visible and announced; removal announced | REQ-P05-02 | › returning explorers; › the grown-up area | Pass |
| No time limit (10 minutes of fake time) | REQ-P06-02, P09-06 | › the grown-up area | Pass |
| Names rendered as text only | REQ-P09-07 | React text nodes only; no `dangerouslySetInnerHTML` in `src/scenes/PlayerSelect` or `src/core/routing` | Pass |
| Change explorer lantern clear of Atlas controls | REQ-P01-07 | `.verify/spec05-shots/report.txt` (10 sizes) and `recheck.txt` after the fix (844×390, 390×844, 1366×768) | Pass after the Checkpoint 1 correction |
| Reduced motion | REQ-P09-04 | Checkpoint 1 screenshots with `prefers-reduced-motion: reduce` at 3 sizes; the screen uses `Transition` (opacity-only fade) and no ambient animation | Pass (visual) |

## Notes, not failures

- Taken lanterns are drawn at 40% opacity with a "Taken" label. They are inactive controls, which WCAG 1.4.3 exempts from the contrast minimum.
- The "Start exploring" button is shown at 50% opacity while it is disabled (same exemption).
- When the list view opens, focus moves to the `h1`, so its focus ring is visible. This is intentional (REQ-P09-03, Checkpoint 1 report) and was left as is.

## Requires your review (not done, not passed)

- A real screen-reader walk-through (NVDA or Narrator) of the whole journey: create, choose, Change explorer, the grown-up area and removal.
- A keyboard-only pass on a real laptop.
- A physical touch device.
