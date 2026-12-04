// Spec 05 scratch: summarise a Vite build log (modules, warnings, JS chunks over 20 kB). Read-only.
import { readFileSync } from "node:fs";

const text = readFileSync(process.argv[2], "utf8").replace(/\u001b\[[0-9;]*m/g, "");
const lines = text.split(/\r?\n/).map((l) => l.replace(/^.*\r/, ""));
for (const l of lines) {
  if (/modules transformed|built in|error|Error|\(!\)|PlayerSelect|LanternIcon/.test(l) && !/^\s*dist\/assets\/.*\.svg/.test(l)) console.log(l.trim());
}
console.log("JS chunks over 20 kB:");
for (const l of lines) {
  const m = /dist\/assets\/(\S+\.js)\s+([\d,.]+) kB\s+│ gzip:\s+([\d,.]+) kB/.exec(l);
  if (m && parseFloat(m[2].replace(",", "")) > 20) console.log(`  ${m[1]}  ${m[2]} kB  (gzip ${m[3]} kB)`);
}
