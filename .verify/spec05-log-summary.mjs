// Spec 05 scratch: summarise a Vitest text log (totals and failing tests). Read-only.
import { readFileSync } from "node:fs";

const file = process.argv[2];
const text = readFileSync(file, "utf8").replace(/\u001b\[[0-9;]*m/g, "");
const lines = text.split(/\r?\n/);
for (const l of lines) {
  if (/^\s*(Test Files|Tests|Duration|Start at)\b/.test(l)) console.log(l.trim());
}
const fails = [...new Set(lines.filter((l) => /^\s*(FAIL|×)\s/.test(l)).map((l) => l.trim()))];
console.log(`failing entries (${fails.length}):`);
for (const f of fails.slice(0, 60)) console.log("  " + f);
const errs = lines.filter((l) => /(AssertionError|Error:|TypeError|ReferenceError|timed out)/.test(l)).slice(0, 30);
console.log("first error lines:");
for (const e of errs) console.log("  " + e.trim().slice(0, 240));
