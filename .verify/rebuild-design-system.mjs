// Temporary (F1 fix): rebuild .kiro/steering/design-system.md from the pre-Group-F backup with ONLY the four
// design §12 additions inserted. Written from Node so the editor's auto-formatter cannot touch existing lines.
import { readFileSync, writeFileSync } from "node:fs";

const BACKUP = "c:/Users/romis/nevermore-backup-before-group-f/.kiro/steering/design-system.md";
const TARGET = ".kiro/steering/design-system.md";

const original = readFileSync(BACKUP, "utf8");
const eol = original.includes("\r\n") ? "\r\n" : "\n";
const L = (...lines) => lines.join(eol);

function insertAfter(text, anchor, addition) {
  const at = text.indexOf(anchor);
  if (at < 0 || text.indexOf(anchor, at + 1) >= 0) throw new Error(`anchor not found exactly once: ${anchor}`);
  const end = at + anchor.length;
  return text.slice(0, end) + addition + text.slice(end);
}

// 1 + 2: after ambient rule 5 (adjust rules 2 and 3)
const RULE_5 = "5. All ambient animations **must** be wrapped in `@media (prefers-reduced-motion: reduce)` to disable" + eol;
// 3: after the last Framer Motion bullet
const FM_LAST = "- Entry: `opacity 0→1`, `y 12px→0` | Exit: `opacity 1→0`, `y 0→-8px`" + eol;

let text = original;
text = insertAfter(
  text,
  RULE_5,
  L(
    "",
    "**Approved exceptions (Spec 02, design §12):**",
    "- **Fog and cloud drift** may loop over **35–70 s**. *Adjusts rule 2 (2s–8s):* fast-moving fog reads as wind-driven and restless; slow drift stays calm.",
    "- **Falling rain** uses **linear** timing. *Adjusts rule 3 (never `linear`):* rain falls at a constant speed, so easing would look wrong.",
    "",
  ),
);
text = insertAfter(
  text,
  FM_LAST,
  L(
    "",
    "**Approved exception (Spec 02, design §12):** Framer Motion may also drive **one-off story beats inside a scene** (camera drift, reveals, character reactions). *Adjusts \"page-level transitions and UI enter/exit animations only\":* looping ambience still stays in CSS keyframes.",
    "",
    "---",
    "",
    "## Scene Artboards",
    "",
    "*Added in Spec 02 (design §12). Adds a new rule; adjusts no existing rule.*",
    "",
    "- Every full-scene layer is an SVG on a shared **1600×900** artboard with `preserveAspectRatio=\"xMidYMid slice\"`, shown full-bleed with `object-fit: cover`, so all layers line up at any screen shape.",
    "- Key art (castle, doors, path) stays in the **central safe area: x 500–1100, y 150–750**. Portrait screens then crop only sky and edges.",
    "- Final artwork replacing a placeholder layer must keep the same artboard size, crop and safe area.",
    "",
  ),
);

writeFileSync(TARGET, text, "utf8");
console.log(`rebuilt ${TARGET}: ${original.length} -> ${text.length} chars`);
