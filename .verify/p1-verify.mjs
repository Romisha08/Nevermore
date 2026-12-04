// Scratch: Spec 04 Phase 1 final verification. Each command runs on its own,
// its full output goes to .verify/p1v-<n>.log, and every exit code is listed
// in .verify/p1v-summary.log (written after each step, so progress is visible).
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const steps = [
  ["ci", "npm ci"],
  ["test", "npm test"],
  ["lint", "npm run lint"],
  ["tsc", "npx tsc -b"],
  ["build", "npm run build"],
  ["audit", "npm audit --omit=dev"],
  ["budget", "node scripts/check-realm-budget.mjs"],
  ["atlas-budget", "node scripts/check-atlas-budget.mjs --build"],
  ["protected", "node .verify/spec04-protected-check.mjs"],
];
// --skip-ci: npm ci already passed in this session; run the rest again.
if (process.argv.includes("--skip-ci")) steps.shift();
const summary = [`started ${new Date().toISOString()}`];
writeFileSync(
  join(import.meta.dirname, "p1v-summary.log"),
  summary.join("\n") + "\n",
);
for (const [name, cmd] of steps) {
  const started = Date.now();
  const r = spawnSync(cmd, {
    cwd: root,
    shell: true,
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" },
    maxBuffer: 1 << 28,
  });
  writeFileSync(
    join(import.meta.dirname, `p1v-${name}.log`),
    `${r.stdout ?? ""}${r.stderr ?? ""}`,
  );
  summary.push(
    `${name.padEnd(13)} exit=${String(r.status)}  ${((Date.now() - started) / 1000).toFixed(0)} s  (${cmd})`,
  );
  writeFileSync(
    join(import.meta.dirname, "p1v-summary.log"),
    summary.join("\n") + "\n",
  );
}
summary.push("DONE");
writeFileSync(
  join(import.meta.dirname, "p1v-summary.log"),
  summary.join("\n") + "\n",
);
