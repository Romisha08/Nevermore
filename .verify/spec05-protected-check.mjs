// Spec 05 task 0 — protection snapshot and check (scratch, not shipped).
//
//   node .verify/spec05-protected-check.mjs --snapshot [--root <dir>]   write the baseline hashes
//   node .verify/spec05-protected-check.mjs [--root <dir>]              compare against the baseline
//
// Fails if any baseline file changed or vanished unless it is on ALLOWED, and
// if any new file appears outside NEW_FILE_PLACES (tasks.md, "Files these tasks may change").
import { createHash } from "node:crypto";
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
const rootFlag = args.indexOf("--root");
const root = resolve(
  rootFlag >= 0 ? args[rootFlag + 1] : resolve(import.meta.dirname, ".."),
);
const baselineFile = join(
  resolve(import.meta.dirname),
  "spec05-baseline-hashes.json",
);

const TREES = ["src", "public", "scripts", ".kiro/steering"];
const ROOT_FILES = [
  "package.json",
  "package-lock.json",
  "DEPENDENCIES.md",
  "eslint.config.js",
  "eslint.realmZones.js",
  "tailwind.config.ts",
  "vite.config.ts",
  "vitest.config.ts",
  "tsconfig.json",
  "tsconfig.app.json",
  "tsconfig.node.json",
  "tsconfig.test.json",
  "postcss.config.js",
  "index.html",
  ".npmrc",
  ".gitignore",
];

const ALLOWED = new Set([
  "src/core/progress/progressStore.ts",
  "src/core/routing/routes.tsx",
  "src/core/routing/routes.test.tsx",
  ".kiro/steering/child-safety.md",
]);

const NEW_FILE_PLACES = [
  /^src\/core\/profiles\//,
  // Deviation (as-built): EndTurn became a router watcher (endTurn.ts), because Spec 02
  // tests require the / and /intro route elements to stay exactly the scenes.
  /^src\/core\/routing\/(ProfileGate\.tsx|endTurn\.ts|endTurn\.test\.ts|profileGate\.test\.tsx|ChangeExplorerButton\.tsx)$/,
  /^src\/scenes\/PlayerSelect\//,
  // Deviation (as-built): the lantern drawing is shared by the gate and the scene.
  /^src\/ui\/LanternIcon\//,
];

function walk(dir, out) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function hashTree() {
  const files = [];
  for (const t of TREES) walk(join(root, t), files);
  for (const f of ROOT_FILES)
    if (existsSync(join(root, f))) files.push(join(root, f));
  const hashes = {};
  for (const f of files) {
    const rel = relative(root, f).split(sep).join("/");
    hashes[rel] = createHash("sha256").update(readFileSync(f)).digest("hex");
  }
  return hashes;
}

if (args.includes("--snapshot")) {
  const hashes = hashTree();
  writeFileSync(
    baselineFile,
    JSON.stringify({ createdAt: new Date().toISOString(), hashes }, null, 1),
  );
  console.log(
    `snapshot: ${Object.keys(hashes).length} files hashed -> ${baselineFile}`,
  );
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselineFile, "utf8")).hashes;
const now = hashTree();
const problems = [];
const allowedChanges = [];
const added = [];
for (const [file, hash] of Object.entries(baseline)) {
  if (!(file in now)) problems.push(`removed: ${file}`);
  else if (now[file] !== hash) {
    if (ALLOWED.has(file)) allowedChanges.push(file);
    else problems.push(`changed (not allowed): ${file}`);
  }
}
for (const file of Object.keys(now)) {
  if (file in baseline) continue;
  if (NEW_FILE_PLACES.some((re) => re.test(file))) added.push(file);
  else problems.push(`new file in a protected place: ${file}`);
}
console.log(`allowed changes (${allowedChanges.length}):`);
for (const f of allowedChanges) console.log(`  ${f}`);
console.log(`new files in allowed places: ${added.length}`);
for (const f of added) console.log(`  + ${f}`);
if (problems.length) {
  console.log("PROTECTED CHECK FAILED");
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
console.log("protected check passed");
