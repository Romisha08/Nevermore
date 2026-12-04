// Temporary (F3): compare dependency sections of package.json and resolved versions in package-lock.json
// against the pre-Group-F backup. Read-only.
import { readFileSync } from "node:fs";

const BACKUP = "c:/Users/romis/nevermore-backup-before-group-f";
const read = (p) => JSON.parse(readFileSync(p, "utf8"));

const now = read("package.json");
const before = read(`${BACKUP}/package.json`);
let ok = true;
for (const key of ["dependencies", "devDependencies", "overrides", "engines", "scripts"]) {
  const same = JSON.stringify(now[key]) === JSON.stringify(before[key]);
  if (!same) ok = false;
  console.log(`package.json ${key}: ${same ? "identical" : "DIFFERENT"}`);
}

const lockNow = read("package-lock.json");
const lockBefore = read(`${BACKUP}/package-lock.json`);
const versions = (lock) =>
  Object.fromEntries(Object.entries(lock.packages ?? {}).map(([path, p]) => [path, p.version ?? ""]));
const a = versions(lockNow);
const b = versions(lockBefore);
const paths = new Set([...Object.keys(a), ...Object.keys(b)]);
let diffs = 0;
for (const p of paths) {
  if (a[p] !== b[p]) {
    diffs++;
    if (diffs <= 20) console.log(`lock DIFF ${p}: ${b[p] ?? "(absent)"} -> ${a[p] ?? "(absent)"}`);
  }
}
console.log(`package-lock.json packages: ${paths.size}, resolved-version differences: ${diffs}`);
console.log(`package-lock.json byte-identical: ${readFileSync("package-lock.json", "utf8") === readFileSync(`${BACKUP}/package-lock.json`, "utf8")}`);
if (diffs > 0) ok = false;
console.log(ok ? "RESULT: no dependency changes" : "RESULT: CHANGES FOUND");
process.exit(ok ? 0 : 1);
