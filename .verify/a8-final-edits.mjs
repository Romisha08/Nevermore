import { readFileSync, writeFileSync } from 'node:fs'

const base = '.kiro/specs/04-playable-realms/'
const log = []

function edit(file, fn) {
  const path = base + file
  const before = readFileSync(path, 'utf8')
  const after = fn(before)
  if (after === before) log.push(`NO CHANGE ${file}`)
  writeFileSync(path, after, 'utf8')
}

function replaceOnce(text, from, to, label) {
  const i = text.indexOf(from)
  if (i < 0) {
    log.push(`MISSING ${label}`)
    return text
  }
  if (text.indexOf(from, i + 1) >= 0) log.push(`AMBIGUOUS ${label}`)
  return text.slice(0, i) + to + text.slice(i + from.length)
}

function replaceLine(text, startsWith, newLine, label) {
  const lines = text.split('\n')
  const idx = lines.findIndex((l) => l.startsWith(startsWith))
  if (idx < 0) {
    log.push(`MISSING LINE ${label}`)
    return text
  }
  const cr = lines[idx].endsWith('\r') ? '\r' : ''
  lines[idx] = newLine + cr
  return lines.join('\n')
}

function insertAfterLine(text, startsWith, newLines, label) {
  const lines = text.split('\n')
  const idx = lines.findIndex((l) => l.startsWith(startsWith))
  if (idx < 0) {
    log.push(`MISSING LINE ${label}`)
    return text
  }
  lines.splice(idx + 1, 0, ...newLines)
  return lines.join('\n')
}

// ── requirements.md ─────────────────────────────────────────────────────────
edit('requirements.md', (t) => {
  t = replaceOnce(
    t,
    '**Version:** 0.5 (amendment A8, Clockwork Crypt visual direction, revised after your review: awaiting your approval)',
    '**Version:** 0.6 (amendment A8 approved by the owner; only the pre-Checkpoint-4a work is authorised)',
    'req version',
  )
  t = replaceOnce(
    t,
    '**Revision 0.5 (A8 revised after your review, not yet approved):**',
    '**Revision 0.6 (A8 approved, final decisions):** You approved v0.5 with four final decisions. A small optional "Watch the entrance again" control is added (REQ-R13-25, D38). Genuine alpha transparency is preferred for painted layers, with soft CSS gradient masks only where appropriate, and halos, rectangular edges and seams are checked at Checkpoint 4a (REQ-R13-22, R13-23, D39). The task-slot estimates are authoritative: Phase 4 is 103 h and the project 407 h (D40). The plan table is aligned. Only the work needed to produce the Checkpoint 4a review materials is authorised; no dependency is installed and `package.json` and the lockfile stay untouched (D41).\n\n**Revision 0.5 (A8 revised after your review; approved in 0.6):**',
    'req revision',
  )
  t = replaceOnce(
    t,
    'No visible replay control is added by this spec (see open question in design 5.3.10).',
    'The only way to see the cinematic again on request is the optional control of REQ-R13-25.',
    'req replay sentence',
  )
  t = replaceOnce(
    t,
    'The painted layers SHALL contain no object that the child can mistake for an activity target.',
    'The painted layers SHALL contain no object that the child can mistake for an activity target. **Transparency:** layers that sit over others (L1 to L5) SHALL have genuine alpha transparency wherever it is available. Where it is not, a soft CSS gradient mask (`mask-image`, no filter) MAY be used on that layer only where it suits the picture (for example a fog fade at a base). Each layer SHALL be inspected for halos (a light or dark fringe around cut-out shapes), rectangular edges and visible seams where layers meet. If a mask looks poor, the artwork SHALL be revised, not the mask tuned until it hides the problem.',
    'req alpha',
  )
  t = replaceOnce(
    t,
    'These are stills made by a script, not an interactive build.',
    'These are stills made by a script, not an interactive build. The layered composite SHALL be inspected at 100% and 200% for halos, rectangular edges and visible seams between layers, with each layer also shown alone on mid-grey and on a light background; any finding is listed against its layer.',
    'req 4a',
  )
  t = replaceOnce(
    t,
    'verified by the protected-files check.',
    'verified by the protected-files check.\n\n**REQ-R13-25 Optional replay control.** The Crypt toolbar SHALL offer one small control, "Watch the entrance again", that replays the entrance only when the child or parent explicitly selects it. It SHALL be hidden until `entranceSeen` is true for the Crypt, hidden while an activity close-up or the finale is open, at least 44×44 px, reachable by keyboard with an accessible name, and SHALL keep the realm chrome within the 18% limit of REQ-R02-07 (a test measures it). It SHALL NOT play automatically, SHALL NOT change `entranceSeen`, SHALL NOT replay the songbird crossing (REQ-R13-20), and SHALL NOT change the world state. Under `prefers-reduced-motion` or Still scene it plays the 0.4 s cross-fade only, never the cinematic. When any condition of REQ-R13-09 applies (lite, `saveData`, no WebGL2, software renderer) it plays the 2.2 s CSS transition. It is skippable at once like the first entry. No other realm gets this control.',
    'req 25',
  )
  t = insertAfterLine(
    t,
    '| D37 ',
    [
      '| D38 | **(A8) Approved.** A small optional "Watch the entrance again" control (REQ-R13-25). It must not clutter gameplay or break the 18% chrome limit, replays only on explicit selection, and respects reduced motion and Still scene. | Replay on request. |',
      '| D39 | **(A8) Decided.** Painted layers prefer genuine alpha. Soft CSS gradient masks only where appropriate. Halos, rectangular edges and seams are checked at Checkpoint 4a, and poor masking means the artwork is revised. | Quality of the layered look. |',
      '| D40 | **(A8) Approved.** The task-slot estimates are authoritative: Phase 4 is 103 h and the project 407 h. The Three.js fallback is 68.5 h for Phase 4 and 372.5 h overall. The plan table is aligned (Phase 4 103 h, Phase 5 44.5 h). | One consistent estimate. |',
      '| D41 | **(A8) Decided.** Only the pre-Checkpoint-4a work needed for the visual review materials is authorised. No dependency is installed, and `package.json` and the lockfile are not modified. Checkpoint 4a stays a mandatory gate. | Staged approval. |',
    ],
    'req D rows',
  )
  return t
})

// ── design.md ───────────────────────────────────────────────────────────────
edit('design.md', (t) => {
  t = replaceOnce(
    t,
    '**Version:** 0.5 (amendment A8 revised after your review, awaiting your approval)',
    '**Version:** 0.6 (amendment A8 approved by the owner; only the pre-Checkpoint-4a work is authorised)',
    'design version',
  )
  t = replaceOnce(
    t,
    '**Revision 0.5 (A8 revised after your review):**',
    '**Revision 0.6 (A8 approved, final decisions):** Adds the optional "Watch the entrance again" control (5.3.10, D38), the alpha-first rule with halo, edge and seam checks (5.3.11, 5.3.12, D39) and records that the estimates are authoritative (D40) and that only the pre-gate work is authorised (D41). Nothing else changes.\n\n**Revision 0.5 (A8 revised after your review; approved in 0.6):**',
    'design revision',
  )
  t = replaceLine(
    t,
    '**Replay.** The spec adds no visible replay control',
    '**Replay (D38, REQ-R13-25).** One small optional control, **"Watch the entrance again"**, replays the entrance on explicit selection only. It is built in task 4.5a (with its tests in 4.5e), inside the realm toolbar that already holds Back and Still scene, as a third 44×44 px icon button with an accessible name and a visible focus ring. It is shown only when `entranceSeen` is true, so a first-time child never sees it, and it is hidden while an activity close-up or the finale is open, so it never competes with gameplay. It adds about 44 × 44 px of chrome, which the layout test (REQ-R02-07, at most 18% at 1366×768) measures. Behaviour: it does not play by itself, does not change `entranceSeen`, does not replay the songbird crossing, and does not change the world. Under reduced motion or Still scene it plays the 0.4 s cross-fade only; when lite, `saveData`, no WebGL2 or a software renderer applies it plays the approved 2.2 s CSS transition; otherwise it plays the full 7 s cinematic, skippable at once. It reuses the same entrance engine and the same disposal path, so it adds no second code path for WebGL. "Replay" is therefore covered by the control, by `resetProgress` (D12) and by a first entry that did not play the cinematic.',
    'design replay',
  )
  t = replaceOnce(
    t,
    'If a layer cannot be given a clean alpha channel, the fallback is a layer with a soft SVG gradient fade at its edges (an `mask-image` gradient in CSS, no filter), agreed per layer at the gate.',
    'Genuine alpha transparency is preferred (D39). If a layer cannot be given a clean alpha channel, a soft CSS gradient mask (`mask-image`, no filter) is allowed on that layer only where it suits the picture, such as a fog fade at the base of the far valley, and is agreed per layer at the gate. A mask is never used to hide a bad cut-out: a layer with halos, rectangular edges or seams is returned and the artwork is revised.',
    'design alpha',
  )
  t = replaceOnce(
    t,
    'Each sheet carries the budget readout',
    'For item 5 the composite is also inspected at 100% and 200% for **halos** (light or dark fringes around cut-out shapes), **rectangular edges** (where a layer\'s box shows) and **visible seams** (where two layers meet), with every layer shown alone on mid-grey and on a light background; findings are listed per layer on the sheet. Each sheet carries the budget readout',
    'design 4a inspect',
  )
  return t
})

// ── tasks.md ────────────────────────────────────────────────────────────────
edit('tasks.md', (t) => {
  t = replaceOnce(
    t,
    '**Version:** 0.5 (amendment A8, Clockwork Crypt visual direction, revised after your review: awaiting your approval)',
    '**Version:** 0.6 (amendment A8 approved by the owner; only the pre-Checkpoint-4a work is authorised)',
    'tasks version',
  )
  t = replaceOnce(
    t,
    '**Implements:** `requirements.md` v0.5 and `design.md` v0.5 (A8 pending your approval; the rest as v0.3)',
    '**Implements:** `requirements.md` v0.6 and `design.md` v0.6 (A8 approved; the rest as v0.3)',
    'tasks implements',
  )
  t = replaceOnce(
    t,
    '**Revision 0.5 (A8 revised after your review, not yet approved):**',
    '**Revision 0.6 (A8 approved, final decisions):** The optional "Watch the entrance again" control is added to slot 4.5a (REQ-R13-25). Alpha-first transparency with halo, edge and seam checks is added to 4.2c and Checkpoint 4a. The estimates are accepted as authoritative (Phase 4 103 h, project 407 h; Phase 4 fallback 68.5 h, project 372.5 h). The plan table is aligned: Phase 4 103 h, Phase 5 44.5 h. **Authorised now: only 4.2a, 4.2b, 4.2c (as far as it can run without your art files), and the parts of 4.1 that the review materials need. Not authorised: 4.0 (it installs `three`), 4.5s, 4.5b and 4.5c (they need `three`), and every slot after Checkpoint 4a.** No dependency is installed, and `package.json` and the lockfile are not modified.\n\n**Revision 0.5 (A8 revised after your review; approved in 0.6):**',
    'tasks revision',
  )
  t = replaceOnce(
    t,
    'Total effort is about **345 hours** (346 by adding the task slots; **407 hours** if amendment A8 for the Clockwork Crypt is approved; the Phase 4 row in the table shows the earlier 41.5 h until then)',
    'Total effort is **407 hours** (the original plan figure was 345 h, which is 346 h when the task slots are added; amendment A8 for the Clockwork Crypt, approved in v0.6, takes Phase 4 from 42 h to 103 h; the table below is aligned)',
    'tasks total sentence',
  )
  // Plan table rows
  const lines = t.split('\n')
  const i4 = lines.findIndex((l) => l.startsWith('| 4     |'))
  const i5 = lines.findIndex((l) => l.startsWith('| 5     |'))
  if (i4 < 0 || i5 < 0) log.push('MISSING plan rows')
  else {
    lines[i4] = lines[i4].replace('| 41.5 h |', '| 103 h  |').replace('Checkpoint 4**', 'Checkpoint 4a, then Checkpoint 4**')
    lines[i5] = lines[i5].replace('| 44 h   |', '| 44.5 h |')
  }
  t = lines.join('\n')
  t = replaceOnce(t, '### Phase 5 — Thornveil Conservatory (44 h)', '### Phase 5 — Thornveil Conservatory (44.5 h)', 'phase 5 heading')
  t = replaceOnce(
    t,
    "Totals use the sum of each phase's task slots (slot basis). Phase 5's plan row and slots are untouched: its row says 44 and its slots add to 44.5, so 44.5 is used here. See \"Estimate review (v0.5)\" at the end for the reconciliation.",
    'Totals are the sums of each phase\'s task slots. The plan table above now agrees with them (Phase 4 103 h, Phase 5 44.5 h; the Phase 5 slots themselves are unchanged). See "Estimate review (v0.5)" at the end for the reconciliation.',
    'summary footnote',
  )
  t = insertAfterLine(
    t,
    'Subtotals: before Checkpoint 4a',
    [
      '',
      '**Scope notes (v0.6).** (1) Slot 4.5a also builds the optional **"Watch the entrance again"** control (REQ-R13-25, design 5.3.10) and slot 4.5e tests it, including the 18% chrome measurement. The work is expected to fit inside those slots and inside the stated 90 to 120 h range, so the approved 103 h and 407 h stand. If it does not fit, it is reported as a variance and not absorbed silently. (2) Slot 4.2c checks every delivered layer for genuine alpha and for halos, rectangular edges and seams, and Checkpoint 4a shows those checks (D39).',
      '',
      '**What is authorised now (v0.6).** Only the slots needed to produce the review materials without installing anything: 4.2a, 4.2b, the SVG-and-composite part of 4.2c, and the hotspot and palette data of 4.1. The watch and portal stills (4.5s, 4.5b, 4.5c) need Three.js, which 4.0 installs, so they wait for your authorisation to install. Checkpoint 4a cannot close until those stills exist.',
    ],
    'tasks scope notes',
  )
  return t
})

console.log(log.length ? log.join('\n') : 'all edits applied')
writeFileSync('.verify/a8-final-edits.log', log.length ? log.join('\n') : 'all edits applied', 'utf8')
