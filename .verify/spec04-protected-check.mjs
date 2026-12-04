// Spec 04 task 1.0 — protection snapshot and check (scratch, not shipped).
//
//   node .verify/spec04-protected-check.mjs --snapshot [--root <dir>]   write the baseline hashes
//   node .verify/spec04-protected-check.mjs [--root <dir>]              compare against the baseline
//
// The check fails if any baseline file changed or vanished unless it is on
// the ALLOWED list, and if any new file appears outside NEW_FILE_PLACES.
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
const baselineFile = join(resolve(import.meta.dirname), "spec04-baseline.json");

const TREES = ["src", "public", "scripts", ".kiro/steering"];
const ROOT_FILES = [
  "package.json",
  "package-lock.json",
  "DEPENDENCIES.md",
  "eslint.config.js",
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

/** Existing files that Phase 1 tasks may change (tasks.md, "Files these tasks may change"). */
const ALLOWED = new Set([
  "src/core/routing/routes.tsx",
  "src/core/routing/RouteStubs.tsx",
  "src/core/routing/routes.test.tsx",
  // Approved after task 1.7: only the two exact-count assertions now skip the
  // designated Spec 04 audio folders. No other Opening file may change.
  "src/scenes/Opening/openingSequence.test.ts",
  "src/core/progress/progressStore.ts",
  "src/core/types/progress.ts",
  "src/hooks/useProgress.ts",
  "src/core/types/realm.ts",
  "src/core/types/audio.ts",
  "src/core/audio/soundCatalog.ts",
  "src/styles/keyframes.css",
  "src/ui/index.ts",
  "eslint.config.js",
  "scripts/generate-placeholder-audio.mjs",
  // Phase 2 (task 2.1): audio path strings only in the config; the realm barrel exports its spec.
  "src/realms/WhisperingWilds/realm.config.ts",
  "src/realms/WhisperingWilds/index.ts",
  ".kiro/steering/design-system.md", // task 1.13 and task 4.12 (A8): one added sentence each
  // Phase 4, amendment A8 (task 4.12): the approved Three.js install (task 4.0) and the Crypt's
  // own entry files (task 4.1 scene, task 4.10 audio path strings).
  "package.json",
  "package-lock.json",
  "DEPENDENCIES.md",
  "src/realms/ClockworkCrypt/realm.config.ts",
  "src/realms/ClockworkCrypt/scene.tsx",
  "src/realms/ClockworkCrypt/index.ts",
]);

/** Where new files may appear. */
const NEW_FILE_PLACES = [
  /^src\/core\/realm\//,
  // Task 1.2: the pure merge lives beside the store, with its new test file.
  /^src\/core\/progress\/(mergeProgress\.ts|progressStore\.realm\.test\.ts)$/,
  /^src\/core\/routing\/(realmLoaders\.ts|RealmRoute\.tsx|RealmLoading\.tsx|RealmError\.tsx|[^/]*\.test\.tsx?)$/,
  /^src\/ui\/[A-Z][A-Za-z]+\//,
  /^src\/realms\/[A-Z][A-Za-z]+\//,
  /^src\/assets\/scenes\/realms\//,
  /^public\/audio\/music\//,
  /^public\/audio\/ambience\/[a-z-]+\//,
  /^public\/audio\/sfx\/realm\//,
  /^public\/audio\/sfx\/feedback\//,
  /^scripts\/check-realm-budget\.mjs$/,
  /^eslint\.realmZones\.js$/,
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
if (problems.length) {
  console.log("PROTECTED CHECK FAILED");
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
console.log("protected check passed");
