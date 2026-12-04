// Temporary (F1/F1b check): line-level diff of the edited docs against the pre-Group-F backup. Read-only.
// Prints every removed (-) and added (+) line, using a simple LCS diff.
import { readFileSync } from "node:fs";

const BACKUP = "c:/Users/romis/nevermore-backup-before-group-f";
const FILES = [
  ".kiro/steering/design-system.md",
  ".kiro/specs/02-opening-experience/design.md",
  ".kiro/specs/02-opening-experience/tasks.md",
];

function diff(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push(`- ${i + 1}: ${a[i++]}`);
    else out.push(`+ ${j + 1}: ${b[j++]}`);
  }
  while (i < n) out.push(`- ${i + 1}: ${a[i++]}`);
  while (j < m) out.push(`+ ${j + 1}: ${b[j++]}`);
  return out;
}

for (const f of FILES) {
  const a = readFileSync(`${BACKUP}/${f}`, "utf8").split(/\r?\n/);
  const b = readFileSync(f, "utf8").split(/\r?\n/);
  const d = diff(a, b);
  const removed = d.filter((l) => l.startsWith("-")).length;
  const added = d.filter((l) => l.startsWith("+")).length;
  console.log(`=== ${f}: ${removed} lines removed/changed, ${added} lines added`);
  for (const line of d.filter((l) => l.startsWith("-"))) console.log(line);
}
