// Spec 03 task A0: protected-files check.
// node .verify/spec03-protected-check.mjs snapshot   -> writes .verify/spec03-baseline.json
// node .verify/spec03-protected-check.mjs            -> compares the tree with the baseline
import { createHash } from "node:crypto";
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const baselinePath = join(root, ".verify", "spec03-baseline.json");
const ROOT_FILES = [
  "package.json",
  "package-lock.json",
  "DEPENDENCIES.md",
  "index.html",
  "eslint.config.js",
  "vite.config.ts",
  "vitest.config.ts",
  "tailwind.config.ts",
  "postcss.config.js",
  "tsconfig.json",
  "tsconfig.app.json",
  "tsconfig.node.json",
  "tsconfig.test.json",
  ".npmrc",
];
const DIRS = ["src", "public", "scripts"];

// Existing files that Spec 03 tasks may change.
const ALLOWED_EDITS = new Set([
  "src/core/routing/routes.tsx",
  "src/core/routing/RouteStubs.tsx",
  "src/core/audio/soundCatalog.ts",
  "src/scenes/Atlas/index.ts",
  "src/styles/keyframes.css",
  "scripts/generate-placeholder-audio.mjs",
  // Approved by the owner (Option A): add the Atlas audio assertions, keep the 11 Opening files exact.
  "src/scenes/Opening/openingSequence.test.ts",
]);
// Locations where new files may appear.
const ALLOWED_NEW = [
  "src/scenes/Atlas/",
  "src/assets/scenes/atlas/",
  "public/audio/atlas/",
  "public/audio/sfx/ui/realm-",
  "src/core/routing/AtlasLoading",
  "src/core/routing/routes.test.tsx",
  "scripts/check-atlas-budget.mjs",
];

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, out);
    else out.push(p);
  }
}
function snapshot() {
  const files = [];
  for (const d of DIRS)
    if (existsSync(join(root, d))) walk(join(root, d), files);
  for (const f of ROOT_FILES)
    if (existsSync(join(root, f))) files.push(join(root, f));
  const map = {};
  for (const f of files) {
    const rel = relative(root, f).split(sep).join("/");
    map[rel] = createHash("sha256").update(readFileSync(f)).digest("hex");
  }
  return map;
}

const mode = process.argv[2];
if (mode === "snapshot") {
  const map = snapshot();
  writeFileSync(
    baselinePath,
    JSON.stringify({ takenAt: new Date().toISOString(), files: map }, null, 1),
  );
  console.log("snapshot of", Object.keys(map).length, "files written");
  process.exit(0);
}

const base = JSON.parse(readFileSync(baselinePath, "utf8")).files;
const now = snapshot();
const problems = [];
const allowedNew = (rel) => ALLOWED_NEW.some((p) => rel.startsWith(p));
for (const rel of Object.keys(base)) {
  if (!(rel in now)) problems.push("REMOVED  " + rel);
  else if (now[rel] !== base[rel] && !ALLOWED_EDITS.has(rel))
    problems.push("CHANGED  " + rel);
}
for (const rel of Object.keys(now)) {
  if (!(rel in base) && !allowedNew(rel) && !ALLOWED_EDITS.has(rel))
    problems.push("NEW      " + rel);
}
const changedAllowed = [...ALLOWED_EDITS].filter(
  (r) => r in base && now[r] !== base[r],
);
console.log(
  "allowed existing files changed so far:",
  changedAllowed.length ? changedAllowed.join(", ") : "none",
);
if (problems.length) {
  console.log("PROTECTED CHECK FAILED");
  for (const p of problems) console.log("  " + p);
  process.exit(1);
}
console.log("protected check passed");
