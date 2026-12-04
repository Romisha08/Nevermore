// Read-only audit comparison for Task 4.0. Runs npm audit (full and --omit=dev) on the
// current project and on a copy of the pre-install package.json + lockfile, then compares.
// Never runs `npm audit fix`. Does not touch .verify/a8-baseline.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const ROOT = "c:/Users/romis/nevermore";
const BASE = `${ROOT}/.verify/a8-baseline`;
const BEFORE = `${ROOT}/.verify/a8-audit-before`;
const hash = (p) => createHash("sha256").update(readFileSync(p)).digest("hex").slice(0, 16);

// The before-folder must hold exact copies of the saved baseline.
mkdirSync(BEFORE, { recursive: true });
for (const f of ["package.json", "package-lock.json"]) {
  const dst = `${BEFORE}/${f}`;
  if (!existsSync(dst) || hash(dst) !== hash(`${BASE}/${f}`)) copyFileSync(`${BASE}/${f}`, dst);
  console.log(`before/${f} matches baseline: ${hash(dst) === hash(`${BASE}/${f}`)}`);
}

function audit(prefix, omitDev) {
  const args = ["audit", "--json", "--prefix", prefix];
  if (omitDev) args.push("--omit=dev");
  let out;
  try {
    out = execFileSync("npm.cmd", args, { encoding: "utf8", shell: true, maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    out = e.stdout; // npm audit exits non-zero when it finds vulnerabilities
  }
  return JSON.parse(out);
}

const runs = {
  afterAll: audit(ROOT, false),
  afterProd: audit(ROOT, true),
  beforeAll: audit(BEFORE, false),
  beforeProd: audit(BEFORE, true),
};
writeFileSync(`${ROOT}/.verify/a8-audit-results.json`, JSON.stringify(runs, null, 2));

const summary = (r) => r.metadata?.vulnerabilities;
for (const [k, r] of Object.entries(runs)) console.log(k.padEnd(11), JSON.stringify(summary(r)));

const rows = (r) =>
  Object.values(r.vulnerabilities ?? {}).map((v) => ({
    name: v.name,
    severity: v.severity,
    range: v.range,
    direct: v.isDirect,
    via: v.via.map((x) => (typeof x === "string" ? x : `${x.title ?? ""} (${x.url ?? ""})`)).join(" | "),
    nodes: v.nodes.join(","),
  }));
const beforeNames = new Set(rows(runs.beforeAll).map((x) => `${x.name}|${x.severity}`));
console.log("\nFULL AUDIT AFTER INSTALL, each finding vs baseline:");
for (const x of rows(runs.afterAll))
  console.log(`  [${beforeNames.has(`${x.name}|${x.severity}`) ? "PRE-EXISTING" : "NEW"}] ${x.severity.padEnd(8)} ${x.name}  ${x.range}\n      via: ${x.via}\n      at: ${x.nodes}`);
const afterNames = new Set(rows(runs.afterAll).map((x) => `${x.name}|${x.severity}`));
const gone = rows(runs.beforeAll).filter((x) => !afterNames.has(`${x.name}|${x.severity}`));
console.log("\nIn baseline but not after:", gone.length ? gone.map((x) => x.name).join(", ") : "none");

const NEW_PKGS = ["three", "@types/three", "@types/webxr", "@types/stats.js", "meshoptimizer", "@tweenjs/tween.js", "@dimforge/rapier3d-compat", "fflate"];
const touching = rows(runs.afterAll).filter((x) => NEW_PKGS.includes(x.name) || NEW_PKGS.some((p) => x.via.includes(p)));
console.log("Findings involving the Three.js packages:", touching.length ? touching.map((x) => x.name).join(", ") : "none");

// Who depended on fflate before the install (explains 6 vs 7)?
const lockB = JSON.parse(readFileSync(`${BASE}/package-lock.json`, "utf8")).packages;
const users = Object.entries(lockB)
  .filter(([, p]) => p.dependencies?.fflate || p.devDependencies?.fflate || p.optionalDependencies?.fflate)
  .map(([k, p]) => `${k.replace(/^node_modules\//, "")}@${p.version}`);
console.log("\nfflate before install: version", lockB["node_modules/fflate"]?.version, "dev:", !!lockB["node_modules/fflate"]?.dev, "required by:", users.join(", ") || "?");
