// Scratch: run tsc -b and eslint on the given paths; write exit codes and output to .verify/check.txt.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const paths = process.argv.slice(2);
const run = (args) =>
  spawnSync(process.execPath, args, {
    encoding: "utf8",
    shell: false,
    maxBuffer: 64 * 1024 * 1024,
  });
const tsc = run(["node_modules/typescript/bin/tsc", "-b"]);
const lint = run(["node_modules/eslint/bin/eslint.js", ...paths]);
writeFileSync(
  ".verify/check.txt",
  `tsc exit ${tsc.status}\n${tsc.stdout}${tsc.stderr}\neslint exit ${lint.status}\n${lint.stdout}${lint.stderr}\n`,
);
