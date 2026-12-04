// Temporary: blank check for the detail shots, then single-firefly close-ups (enlarged with nearest-neighbour
// so each real device pixel stays visible) and the lantern-tap sequence crops.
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
function report(name) {
  const img = load(name);
  if (!img) return console.log(`${name}: MISSING`);
  const { width, height, rgba } = img;
  let varied = 0;
  for (let i = 0; i < width * height * 4; i += 4 * 97) {
    const d = Math.abs(rgba[i] - rgba[0]) + Math.abs(rgba[i + 1] - rgba[1]) + Math.abs(rgba[i + 2] - rgba[2]);
    if (d > 24) varied++;
  }
  const share = varied / Math.ceil((width * height) / 97);
  console.log(`${name}: ${width}x${height} varied=${(share * 100).toFixed(1)}% ${share < 0.3 ? "SUSPECT" : "ok"}`);
}
/** cx/cy/half in CSS px; s = device scale; zoom = extra nearest-neighbour enlargement */
function crop(name, s, cx, cy, halfW, halfH, zoom, out) {
  const img = load(name);
  if (!img) return console.log(`skip ${out}`);
  const x0 = Math.round((cx - halfW) * s);
  const y0 = Math.round((cy - halfH) * s);
  const W = Math.round(halfW * 2 * s * zoom);
  const H = Math.round(halfH * 2 * s * zoom);
  const buf = Buffer.alloc(W * H * 4);
  for (let py = 0; py < H; py++)
    for (let px = 0; px < W; px++) {
      const ox = Math.max(0, Math.min(img.width - 1, x0 + Math.floor(px / zoom)));
      const oy = Math.max(0, Math.min(img.height - 1, y0 + Math.floor(py / zoom)));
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

for (const n of ["warmup2x", "desktop2x-still", "desktop2x-ambient", "desktop2x-tap-0300", "desktop2x-tap-0800", "desktop2x-tap-1300", "desktop2x-tap-2200", "mobile3x-still"])
  report(n);

// Desktop artboard = 1366 × 768.4 px, so a firefly at (x %, y %) sits at (13.66·x, 7.684·y).
const at = (x, y) => [13.66 * x, 7.684 * y];
// Reduced motion: still fireflies at known points (cluster members rest at their own offsets).
const singles = [
  ["ff-left-tree-1", ...at(13, 63)], // back, depth 0.5, 29 px insect
  ["ff-left-tree-2", ...at(17.5, 67)], // back, depth 0.6, 31 px
  ["ff-cluster-a", at(24, 73)[0] - 46, at(24, 73)[1] - 20], // back cluster member
  ["ff-front-left", ...at(7, 82)], // front, depth 0.9, 37 px
];
for (const [label, x, y] of singles) crop("desktop2x-still", 2, x, y, 30, 30, 5, `detail-desktop-${label}`);
// Wider still view of the left tree and cluster A at 2× (actual device pixels)
crop("desktop2x-still", 2, 230, 520, 150, 110, 1, "detail-desktop-left-still");

// Lantern-tap sequence at 2×, around the lantern (centre about 683, 605)
for (const t of ["0300", "0800", "1300", "2200"]) crop(`desktop2x-tap-${t}`, 2, 683, 600, 210, 170, 1, `tap-desktop-${t}`);

// Mobile still: artboard 1500.4 × 844 px, offset left by 555 px. Firefly 36.5 %, 61 % sits near the left edge.
crop("mobile3x-still", 3, 195, 640, 120, 120, 1, "detail-mobile-lantern-still");
crop("mobile3x-still", 3, 30, 515, 30, 30, 4, "detail-mobile-ff-edge");
