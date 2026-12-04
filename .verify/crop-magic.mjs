// Temporary: crop the mobile shots to the 390×844 app frame, and make 2× close-ups of the lantern tap.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { decodePng, encodePng } from "./morrow/png.mjs";

const DIR = ".verify/shots-magic";

function crop(name, x, y, w, h, scale, out) {
  const path = `${DIR}/${name}.png`;
  if (!existsSync(path)) {
    console.log(`missing ${name}`);
    return;
  }
  const img = decodePng(readFileSync(path));
  const buf = Buffer.alloc(w * scale * h * scale * 4);
  for (let sy = 0; sy < h * scale; sy++)
    for (let sx = 0; sx < w * scale; sx++) {
      const ox = Math.min(img.width - 1, x + Math.floor(sx / scale));
      const oy = Math.min(img.height - 1, y + Math.floor(sy / scale));
      const si = (oy * img.width + ox) * 4;
      const di = (sy * w * scale + sx) * 4;
      buf[di] = img.rgba[si];
      buf[di + 1] = img.rgba[si + 1];
      buf[di + 2] = img.rgba[si + 2];
      buf[di + 3] = 255;
    }
  writeFileSync(`${DIR}/${out}.png`, encodePng(w * scale, h * scale, buf));
  console.log(`wrote ${out}.png`);
}

for (const name of ["mobile-ambient", "mobile-tap-1300", "mobile-approach"])
  crop(name, 0, 0, 390, 844, 1, `${name}-390x844`);
// Desktop lantern area: centred at x 683, lantern at the bottom.
for (const name of ["desktop-tap-0500", "desktop-tap-1300", "desktop-tap-2200"])
  crop(name, 483, 440, 400, 328, 2, `${name}-zoom`);
// Ambient close-ups at 3×: the left tree, and cluster A left of the path.
crop("desktop-ambient-a", 120, 410, 230, 180, 3, "desktop-ambient-a-tree-zoom");
crop("desktop-ambient-b", 120, 410, 230, 180, 3, "desktop-ambient-b-tree-zoom");
crop(
  "desktop-ambient-a",
  240,
  490,
  230,
  160,
  3,
  "desktop-ambient-a-cluster-zoom",
);
crop(
  "desktop-ambient-b",
  240,
  490,
  230,
  160,
  3,
  "desktop-ambient-b-cluster-zoom",
);
// Mobile close-up at 3× around the right tree area.
crop("mobile-ambient", 180, 420, 210, 220, 3, "mobile-ambient-zoom");
