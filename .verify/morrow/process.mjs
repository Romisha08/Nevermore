// Temporary: make a transparent copy of Morrow by removing the baked-in checkerboard.
// The original is only read. Output goes to .verify/morrow/ for review.
//
// 1. Background = near-neutral, bright pixels connected to the image border (flood fill).
//    Enclosed neutral pixels (eye highlights, fangs, charm shine) are kept.
// 2. Lace holes: enclosed neutral regions inside the hem area are also background.
// 3. Edge fringe (pixels up to 3 px from the background): a known-background matte.
//    For each pixel, B = local checker colour, F = nearby solid character colour,
//    alpha = projection of (C − B) onto (F − B). The colour is un-mixed from the
//    background so no grey or white halo remains. Pixels further inside are untouched.
import { readFileSync, writeFileSync } from "node:fs";
import { decodePng, encodePng } from "./png.mjs";

const SRC = "src/assets/characters/morrow.png";
const OUT = ".verify/morrow/morrow-transparent.png";
const { width: W, height: H, rgba: src } = decodePng(readFileSync(SRC));

const NEUTRAL = 8;
const MIN_LIGHT = 185;
const HEM_TOP = 990; // the lace hem starts below this row
const BAND = 3; // fringe width in px
const CORE = 4; // pixels at least this far from the background count as solid character

const N = W * H;
const r = (i) => src[i * 4],
  g = (i) => src[i * 4 + 1],
  b = (i) => src[i * 4 + 2];
const bgLike = new Uint8Array(N);
for (let i = 0; i < N; i++) {
  const mx = Math.max(r(i), g(i), b(i)),
    mn = Math.min(r(i), g(i), b(i));
  bgLike[i] = mx - mn <= NEUTRAL && mn >= MIN_LIGHT ? 1 : 0;
}

// ── 1 + 2: label background-like regions; keep the border-connected ones and hem holes ──
const isBg = new Uint8Array(N);
const seen = new Uint8Array(N);
let holes = 0,
  holePx = 0,
  keptRegions = 0,
  patches = 0,
  patchPx = 0;
const decisions = [];
for (let start = 0; start < N; start++) {
  if (!bgLike[start] || seen[start]) continue;
  const members = [];
  const stack = [start];
  seen[start] = 1;
  let border = false,
    minY = H;
  while (stack.length) {
    const i = stack.pop();
    members.push(i);
    const x = i % W,
      y = (i - x) / W;
    if (x === 0 || y === 0 || x === W - 1 || y === H - 1) border = true;
    if (y < minY) minY = y;
    for (const j of [i - 1, i + 1, i - W, i + W]) {
      if (j < 0 || j >= N) continue;
      if ((j === i - 1 && x === 0) || (j === i + 1 && x === W - 1)) continue;
      if (bgLike[j] && !seen[j]) {
        seen[j] = 1;
        stack.push(j);
      }
    }
  }
  const hemHole = !border && minY >= HEM_TOP;
  // An enclosed patch that holds plenty of BOTH checker tones is background seen
  // through a gap (for example inside the hat-tip crescent), not a white detail.
  let grey = 0,
    light = 0,
    minX = W,
    maxX = 0,
    maxY = 0;
  for (const i of members) {
    const m = (r(i) + g(i) + b(i)) / 3;
    if (m >= 195 && m <= 232) grey++;
    if (m >= 244) light++;
    const x = i % W,
      y = (i - x) / W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  const checkerPatch = !border && !hemHole && grey >= 40 && light >= 40;
  if (!border && members.length >= 30) {
    decisions.push(
      `  ${String(members.length).padStart(5)} px  x ${minX}-${maxX}  y ${minY}-${maxY}  grey ${grey} light ${light}  -> ${hemHole ? "lace hole (removed)" : checkerPatch ? "checker patch (removed)" : "detail (kept)"}`,
    );
  }
  if (border || hemHole || checkerPatch) {
    for (const i of members) isBg[i] = 1;
    if (hemHole) {
      holes++;
      holePx += members.length;
    }
    if (checkerPatch) {
      patches++;
      patchPx += members.length;
    }
  } else keptRegions++;
}

// Lace hole rims: inside the hem only, light near-neutral blended pixels are hole background too.
// (The lace thread is dark purple; the lavender hem highlight is far more saturated than this.)
let rimPx = 0;
for (let i = 0; i < N; i++) {
  if (isBg[i]) continue;
  const y = Math.floor(i / W);
  if (y < HEM_TOP) continue;
  const mx = Math.max(r(i), g(i), b(i)),
    mn = Math.min(r(i), g(i), b(i));
  if (mn >= 165 && mx - mn <= 45) {
    isBg[i] = 1;
    rimPx++;
  }
}

// ── distance (in px, 4-connected) from the background, up to CORE ──
const dist = new Uint8Array(N).fill(255);
let frontier = [];
for (let i = 0; i < N; i++)
  if (isBg[i]) {
    dist[i] = 0;
    frontier.push(i);
  }
for (let d = 1; d <= CORE + 2; d++) {
  const next = [];
  for (const i of frontier) {
    const x = i % W;
    for (const j of [i - 1, i + 1, i - W, i + W]) {
      if (j < 0 || j >= N) continue;
      if ((j === i - 1 && x === 0) || (j === i + 1 && x === W - 1)) continue;
      if (dist[j] === 255) {
        dist[j] = d;
        next.push(j);
      }
    }
  }
  frontier = next;
}

// ── 3: matte the fringe ──
const out = Buffer.from(src);
let fringe = 0,
  cleared = 0;
function mean(cx, cy, radius, pick) {
  let sr = 0,
    sg = 0,
    sb = 0,
    n = 0;
  for (
    let y = Math.max(0, cy - radius);
    y <= Math.min(H - 1, cy + radius);
    y++
  ) {
    for (
      let x = Math.max(0, cx - radius);
      x <= Math.min(W - 1, cx + radius);
      x++
    ) {
      const j = y * W + x;
      if (!pick(j)) continue;
      sr += r(j);
      sg += g(j);
      sb += b(j);
      n++;
    }
  }
  return n ? [sr / n, sg / n, sb / n] : null;
}
for (let i = 0; i < N; i++) {
  if (isBg[i]) {
    out[i * 4 + 3] = 0;
    cleared++;
    continue;
  }
  if (dist[i] > BAND) continue;
  const x = i % W,
    y = (i - x) / W;
  const B = mean(x, y, 5, (j) => isBg[j] === 1);
  const F = mean(x, y, 6, (j) =>
    dist[j] >= CORE && dist[j] !== 255 ? true : dist[j] === 255,
  );
  if (!B || !F) continue;
  const C = [r(i), g(i), b(i)];
  const fb = [F[0] - B[0], F[1] - B[1], F[2] - B[2]];
  const len2 = fb[0] ** 2 + fb[1] ** 2 + fb[2] ** 2;
  if (len2 < 30 * 30) continue; // too close to separate: keep as is
  const cb = [C[0] - B[0], C[1] - B[1], C[2] - B[2]];
  const alpha = Math.max(
    0,
    Math.min(1, (cb[0] * fb[0] + cb[1] * fb[1] + cb[2] * fb[2]) / len2),
  );
  fringe++;
  out[i * 4 + 3] = Math.round(alpha * 255);
  if (alpha > 0.05) {
    for (let k = 0; k < 3; k++)
      out[i * 4 + k] = Math.max(
        0,
        Math.min(255, Math.round(B[k] + cb[k] / alpha)),
      );
  } else {
    for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.round(F[k]);
  }
}

writeFileSync(OUT, encodePng(W, H, out));

// ── report ──
let untouched = 0,
  changed = 0;
for (let i = 0; i < N; i++) {
  const same =
    out[i * 4] === src[i * 4] &&
    out[i * 4 + 1] === src[i * 4 + 1] &&
    out[i * 4 + 2] === src[i * 4 + 2] &&
    out[i * 4 + 3] === 255;
  if (same) untouched++;
  else changed++;
}
let minX = W,
  maxX = -1,
  minY = H,
  maxY = -1;
for (let i = 0; i < N; i++)
  if (out[i * 4 + 3] > 16) {
    const x = i % W,
      y = (i - x) / W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
console.log(`size ${W}x${H}`);
console.log(
  `background removed: ${cleared} px (${((cleared / N) * 100).toFixed(1)}%), of which lace-hole px ${holePx} in ${holes} holes`,
);
console.log(
  `checker patches seen through enclosed gaps: ${patches} (${patchPx} px)`,
);
console.log(`lace hole rim px: ${rimPx}`);
console.log(
  `enclosed light details kept (eyes, fangs, charm shine, etc.): ${keptRegions} regions`,
);
console.log(
  "enclosed regions of 30 px or more, outside the hem (decision each):",
);
for (const line of decisions.filter((l) => !l.includes("lace hole")))
  console.log(line);
console.log(`edge fringe matted: ${fringe} px`);
console.log(
  `character pixels left exactly as in the original: ${untouched} px; changed or cleared: ${changed} px`,
);
console.log(
  `visible character box: x ${minX}-${maxX}, y ${minY}-${maxY} (${maxX - minX + 1} x ${maxY - minY + 1})`,
);
console.log(`wrote ${OUT}`);
