// Scratch: write every line matching a regex in the given files to a text file.
import { readFileSync, writeFileSync } from "node:fs";

const [output, pattern, ...files] = process.argv.slice(2);
const re = new RegExp(pattern);
const out = [];
for (const f of files) {
  readFileSync(f, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (re.test(line)) out.push(`${f}:${i + 1}: ${line.trim()}`);
    });
}
writeFileSync(output, out.join("\n") + "\n");
