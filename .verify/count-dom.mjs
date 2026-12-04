// Temporary: count the firefly, sprite and lantern elements in the dumped opening DOM.
import { readFileSync } from "node:fs";

const html = readFileSync(".verify/opening-dom.html", "utf8");
const count = (s) => html.split(s).length - 1;
console.log(`bytes=${html.length}`);
console.log(`data-firefly=""        ${count('data-firefly=""')}`);
console.log(`data-firefly-body      ${count("data-firefly-body")}`);
console.log(`data-firefly-sparkle   ${count("data-firefly-sparkle")}`);
console.log(`Enter Nevermore button ${count('aria-label="Enter Nevermore"')}`);
const i = html.indexOf("data-firefly-body");
if (i >= 0) console.log(html.slice(Math.max(0, i - 200), i + 900));
