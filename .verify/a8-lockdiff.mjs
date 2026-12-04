// Read-only: compare the pre-install lockfile (.verify/a8-baseline) with the current one.
import { readFileSync } from "node:fs";

const root = "c:/Users/romis/nevermore/";
const before = JSON.parse(readFileSync(root + ".verify/a8-baseline/package-lock.json", "utf8"));
const after = JSON.parse(readFileSync(root + "package-lock.json", "utf8"));
const pkgBefore = JSON.parse(readFileSync(root + ".verify/a8-baseline/package.json", "utf8"));
const pkgAfter = JSON.parse(readFileSync(root + "package.json", "utf8"));

const b = before.packages;
const a = after.packages;
const added = Object.keys(a).filter((k) => !(k in b));
const removed = Object.keys(b).filter((k) => !(k in a));
const changed = Object.keys(a).filter((k) => k in b && k !== "" && a[k].version !== b[k].version);

console.log("lockfileVersion", before.lockfileVersion, "->", after.lockfileVersion);
console.log("entries", Object.keys(b).length, "->", Object.keys(a).length);
console.log("\nADDED:");
for (const k of added) {
  const p = a[k];
  console.log(
    `  ${k}  ${p.version}  ${p.license ?? "?"}  dev=${!!p.dev}  scripts=${p.hasInstallScript ? "YES" : "no"}  deps=${Object.keys(p.dependencies ?? {}).join(",") || "-"}`,
  );
}
console.log("\nREMOVED:", removed.length ? removed.join(", ") : "none");
console.log("CHANGED VERSIONS:", changed.length ? changed.map((k) => `${k} ${b[k].version}->${a[k].version}`).join(", ") : "none");

console.log("\nroot entry dependencies three:", a[""].dependencies?.three, " devDependencies @types/three:", a[""].devDependencies?.["@types/three"]);
console.log("package.json three:", pkgAfter.dependencies?.three, " @types/three:", pkgAfter.devDependencies?.["@types/three"]);

// Every other package.json field unchanged?
const strip = (p) => {
  const c = structuredClone(p);
  delete c.dependencies.three;
  delete c.devDependencies["@types/three"];
  return JSON.stringify(c);
};
console.log("package.json otherwise identical to baseline:", strip(pkgAfter) === JSON.stringify(pkgBefore));

// Was any added package already present before under another path (deduped)?
const names = (pk) => new Set(Object.keys(pk).filter(Boolean).map((k) => k.replace(/^.*node_modules\//, "")));
const nb = names(b);
const expected = ["three", "@types/three", "@types/webxr", "@types/stats.js", "fflate", "meshoptimizer", "@tweenjs/tween.js", "@dimforge/rapier3d-compat"];
console.log("\nEXPECTED 8 (scratch resolution):");
for (const n of expected) {
  const key = `node_modules/${n}`;
  console.log(`  ${n.padEnd(28)} before=${nb.has(n) ? b[key]?.version ?? "nested" : "absent"}  after=${a[key]?.version ?? "absent"}`);
}
