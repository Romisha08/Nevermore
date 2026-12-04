// Temporary: check the review shots for blank frames, crop mobile frames to 390×844,
// and cut actual-pixel close-ups from the 3× captures (no upscaling: 3× is real device detail).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { decodePng, encodePng } from "./morrow/png.mjs";

const DIR = ".verify/shots-review";
const cache = new Map();
function load(name) {
  if (!cache.has(name)) {
    const path = `${DIR}/${name}.png`;
    cache.set(name, existsSync(path) ? decodePng(readFileSync(path)) : null);
  }
  return cache.get(name);
}

/** Blank check: share of pixels that differ visibly from the top-left pixel. */
function report(name) {
  const img = load(name);
  if (!img) return console.log(`${name}: MISSING`);
  const { width, height, rgba } = img;
  let varied = 0;
  for (let i = 0; i < width * height * 4; i += 4 * 97) {
    const d =
      Math.abs(rgba[i] - rgba[0]) + Math.abs(rgba[i + 1] - rgba[1]) + Math.abs(rgba[i + 2] - rgba[2]);
    if (d > 24) varied++;
  }
  const share = varied / Math.ceil((width * height) / 97);
  console.log(`${name}: ${width}x${height} varied=${(share * 100).toFixed(1)}% ${share < 0.02 ? "BLANK" : "ok"}`);
}

/** Crop in CSS px; `s` is the capture's device scale (the crop keeps every real pixel). */
function crop(name, s, x, y, w, h, out) {
  const img = load(name);
  if (!img) return console.log(`skip ${out} (missing ${name})`);
  const W = w * s;
  const H = h * s;
  const buf = Buffer.alloc(W * H * 4);
  for (let py = 0; py < H; py++)
    for (let px = 0; px < W; px++) {
      const ox = Math.min(img.width - 1, x * s + px);
      const oy = Math.min(img.height - 1, y * s + py);
      const si = (oy * img.width + ox) * 4;
      const di = (py * W + px) * 4;
      buf[di] = img.rgba[si];
      buf[di + 1] = img.rgba[si + 1];
      buf[di + 2] = img.rgba[si + 2];
      buf[di + 3] = 255;
    }
  writeFileSync(`${DIR}/${out}.png`, encodePng(W, H, buf));
  console.log(`wrote ${out}.png (${W}x${H})`);
}

const SHOTS = [
  "warmup",
  "desktop-ambient",
  "desktop-tap-1300",
  "desktop3x-ambient-a",
  "desktop3x-ambient-b",
  "desktop3x-tap-0300",
  "desktop3x-tap-0800",
  "desktop3x-tap-1300",
  "desktop3x-tap-2200",
  "mobile-ambient",
  "mobile-tap-1300",
  "mobile3x-ambient",
  "mobile3x-tap-0800",
  "mobile3x-tap-1300",
];
for (const s of SHOTS) report(s);

// Mobile previews: the 390×844 app frame
crop("mobile-ambient", 1, 0, 0, 390, 844, "mobile-ambient-390x844");
crop("mobile-tap-1300", 1, 0, 0, 390, 844, "mobile-tap-1300-390x844");

// Desktop close-ups (CSS px on 1366×768; the artboard fills the viewport)
for (const t of ["a", "b"]) {
  crop(`desktop3x-ambient-${t}`, 3, 110, 430, 190, 140, `close-desktop-${t}-left-tree`); // x 11–19 %, y 59–71 %
  crop(`desktop3x-ambient-${t}`, 3, 260, 500, 150, 120, `close-desktop-${t}-cluster-a`); // cluster A at 24 %, 73 %
  crop(`desktop3x-ambient-${t}`, 3, 950, 560, 150, 130, `close-desktop-${t}-cluster-b`); // cluster B at 75 %, 82 %
  crop(`desktop3x-ambient-${t}`, 3, 1050, 440, 180, 140, `close-desktop-${t}-right-tree`); // x 79–87 %, y 62–72 %
}
// Lantern-tap sequence around the lantern (bottom centre)
for (const t of ["0300", "0800", "1300", "2200"])
  crop(`desktop3x-tap-${t}`, 3, 503, 470, 360, 298, `close-desktop-tap-${t}`);

// Mobile close-ups: the lantern area
crop("mobile3x-ambient", 3, 95, 560, 200, 200, "close-mobile-ambient-lantern");
for (const t of ["0800", "1300"]) crop(`mobile3x-tap-${t}`, 3, 45, 480, 300, 300, `close-mobile-tap-${t}`);
