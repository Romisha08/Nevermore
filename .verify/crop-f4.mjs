// Temporary (F4): blank-check every capture and crop the mobile ones to the 390×844 app frame.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { decodePng, encodePng } from "./morrow/png.mjs";

const DIR = ".verify/shots-f4";
const NAMES = [
  "desktop-opening",
  "desktop-intro",
  "desktop-atlas",
  "desktop-opening-reduced",
  "desktop-intro-reduced",
  "mobile-opening-raw",
  "mobile-intro-raw",
  "mobile-atlas-raw",
];
for (const name of NAMES) {
  const path = `${DIR}/${name}.png`;
  if (!existsSync(path)) {
    console.log(`${name}: MISSING`);
    continue;
  }
  const img = decodePng(readFileSync(path));
  let varied = 0;
  for (let i = 0; i < img.rgba.length; i += 4 * 97) {
    const d =
      Math.abs(img.rgba[i] - img.rgba[0]) + Math.abs(img.rgba[i + 1] - img.rgba[1]) + Math.abs(img.rgba[i + 2] - img.rgba[2]);
    if (d > 24) varied++;
  }
  const share = varied / Math.ceil(img.rgba.length / 4 / 97);
  // The Atlas stub is a plain dark page with one line of text, so a low share is expected there.
  const verdict = name.includes("atlas") ? "(stub page)" : share < 0.3 ? "SUSPECT" : "ok";
  console.log(`${name}: ${img.width}x${img.height} varied=${(share * 100).toFixed(1)}% ${verdict}`);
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
