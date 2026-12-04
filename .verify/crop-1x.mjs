// Temporary: crop the 1x mobile shots to the 390×844 app frame and blank-check every 1x shot.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { decodePng, encodePng } from "./morrow/png.mjs";

const DIR = ".verify/shots-review";
for (const name of ["final-desktop-ambient", "final-desktop-tap-0800", "final-mobile-ambient-raw", "final-mobile-tap-0800-raw"]) {
  const path = `${DIR}/${name}.png`;
  if (!existsSync(path)) {
    console.log(`${name}: MISSING`);
    continue;
  }
  const img = decodePng(readFileSync(path));
  let varied = 0;
  for (let i = 0; i < img.rgba.length; i += 4 * 97)
    if (Math.abs(img.rgba[i] - img.rgba[0]) + Math.abs(img.rgba[i + 1] - img.rgba[1]) + Math.abs(img.rgba[i + 2] - img.rgba[2]) > 24) varied++;
  const share = varied / Math.ceil(img.rgba.length / 4 / 97);
  console.log(`${name}: ${img.width}x${img.height} varied=${(share * 100).toFixed(1)}% ${share < 0.3 ? "SUSPECT" : "ok"}`);
  if (!name.endsWith("-raw")) continue;
  const W = 390;
  const H = 844;
  const buf = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const si = (y * img.width + x) * 4;
      const di = (y * W + x) * 4;
      buf[di] = img.rgba[si];
      buf[di + 1] = img.rgba[si + 1];
      buf[di + 2] = img.rgba[si + 2];
      buf[di + 3] = 255;
    }
  const out = name.replace("-raw", "-390x844");
  writeFileSync(`${DIR}/${out}.png`, encodePng(W, H, buf));
  console.log(`wrote ${out}.png`);
}
