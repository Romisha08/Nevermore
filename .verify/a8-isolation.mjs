// Spec 04 task 4.0, isolation gate: compare the app build output before and after the install,
// and check that no app chunk contains Three.js. node .verify/a8-isolation.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");
const rows = (file) =>
  strip(readFileSync(join(ROOT, ".verify", file), "utf8"))
    .split(/\r?\n/)
    .map((l) => l.match(/dist\/(\S+)\s+([\d,.]+ kB)/))
    .filter(Boolean)
    .map((m) => `${m[1]} ${m[2]}`)
    .sort();
const before = rows("a8-build-before.log");
const after = rows("a8-verify-build.log");
const onlyBefore = before.filter((r) => !after.includes(r));
const onlyAfter = after.filter((r) => !before.includes(r));
const assets = join(ROOT, "dist", "assets");
const threeIn = readdirSync(assets)
  .filter((f) => f.endsWith(".js"))
  .filter((f) => /WebGLRenderer|__THREE__/.test(readFileSync(join(assets, f), "utf8")));
const ls = strip(readFileSync(join(ROOT, ".verify", "a8-verify-ls.log"), "utf8"));
const lsProblems = ls.split(/\r?\n/).filter((l) => /invalid|missing|extraneous|UNMET|ERR!/i.test(l));
const status = readFileSync(join(ROOT, ".verify", "a8-verify.status"), "utf8");
const report = [
  `build rows before=${before.length} after=${after.length}`,
  `identical (name, hash and size): ${onlyBefore.length === 0 && onlyAfter.length === 0}`,
  `only before: ${onlyBefore.join("; ") || "none"}`,
  `only after: ${onlyAfter.join("; ") || "none"}`,
  `app chunks containing three: ${threeIn.join(", ") || "none"}`,
  `npm ls problem lines: ${lsProblems.length ? lsProblems.join(" | ") : "none"}`,
  `three in npm ls: ${(ls.match(/three@0\.187\.0/g) ?? []).length} lines`,
  `status file:\n${status}`,
].join("\n");
writeFileSync(join(ROOT, ".verify", "a8-isolation.txt"), `${report}\n`);
