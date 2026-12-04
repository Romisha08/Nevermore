// Spec 05 task 0 self-test: the protected check must fail when a protected file changes.
// Works on a temporary copy; the real tree is never modified.
import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const copy = mkdtempSync(join(tmpdir(), "nv05-"));
for (const p of ["src", "public", "scripts", ".kiro/steering"]) cpSync(join(root, p), join(copy, p), { recursive: true });
for (const f of ["package.json", "package-lock.json", "DEPENDENCIES.md", "eslint.config.js", "eslint.realmZones.js",
  "tailwind.config.ts", "vite.config.ts", "vitest.config.ts", "tsconfig.json", "tsconfig.app.json", "tsconfig.node.json",
  "tsconfig.test.json", "postcss.config.js", "index.html", ".npmrc", ".gitignore"]) {
  if (existsSync(join(root, f))) cpSync(join(root, f), join(copy, f));
}
const check = join(root, ".verify", "spec05-protected-check.mjs");
const run = () => { try { execFileSync("node", [check, "--root", copy], { stdio: "pipe" }); return 0 } catch (e) { return e.status ?? 1 } };
const clean = run();
appendFileSync(join(copy, "src", "realms", "HollowHearth", "realm.config.ts"), "\n// edit\n");
const edited = run();
rmSync(copy, { recursive: true, force: true });
console.log(`clean copy exit ${clean}, edited copy exit ${edited}`);
console.log(clean === 0 && edited !== 0 ? "SELFTEST_OK" : "SELFTEST_FAIL");
