import { readFileSync } from "node:fs";
const root = "c:/Users/romis/nevermore/";
const css = readFileSync(root + "src/styles/keyframes.css", "utf8");
for (const name of [
  "drift",
  "realm-bob",
  "realm-ripple",
  "realm-glint",
  "fog-drift",
  "realm-beam-breathe",
  "realm-mote-rise",
  "flicker",
  "glow-pulse",
]) {
  const i = css.indexOf(`@keyframes ${name} {`);
  console.log(css.slice(i, css.indexOf("\n}\n", i) + 2));
}
for (const m of css.matchAll(
  /\.animate-(drift|fog-drift|steam-rise|flicker|glow-pulse|gear-turn|ship-bob)\b[^{]*\{[^}]*\}/g,
))
  console.log(m[0]);
const i = css.indexOf("[data-paused='true']");
console.log(css.slice(i, i + 900));
