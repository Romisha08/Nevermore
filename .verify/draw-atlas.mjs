// Spec 03 group B: draws every Enchanted Atlas placeholder SVG (design §3.5, §4, §7.3, §7.5).
// Deterministic (seeded). Node built-ins only. Output: src/assets/scenes/atlas/**
// Run: node .verify/draw-atlas.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "src", "assets", "scenes", "atlas");

// ─── Tokens (tokens.ts only) ───────────────────────────────────────────────
const T = {
  deep: "#0D0A1A",
  mid: "#1A1430",
  surface: "#241D42",
  elev: "#2E2654",
  pDark: "#C8A96E",
  pMid: "#E8D5A3",
  pLight: "#F5EDD6",
  pPale: "#FBF7EE",
  purple: "#9B6DFF",
  purpleL: "#C4A8FF",
  amber: "#F4A832",
  amberL: "#FFCF7A",
  mist: "#6BA3D6",
  mistL: "#A8C8E8",
  moss: "#4A7C59",
  mossL: "#7DB896",
  rust: "#C4622D",
  ink: "#1C1424",
  ghost: "#EEF0F8",
  wilds: "#3D7A5E",
  ath: "#4A3580",
  crypt: "#8B4513",
  cons: "#2D5A3D",
  atel: "#7B3FA0",
  hearth: "#8B2252",
};

// ─── Helpers ───────────────────────────────────────────────────────────────
const f = (n) => String(Math.round(n * 10) / 10);
const rad = (d) => (d * Math.PI) / 180;
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Polar point, angle clockwise from north. */
const P = (cx, cy, r, deg) => ({
  x: cx + r * Math.sin(rad(deg)),
  y: cy - r * Math.cos(rad(deg)),
});
function smooth(pts, closed = true) {
  const n = pts.length;
  const at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1),
      p1 = at(i),
      p2 = at(i + 1),
      p3 = at(i + 2);
    d += `C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d + (closed ? "Z" : "");
}
function polarShape(cx, cy, rf, n = 90) {
  const pts = [];
  for (let i = 0; i < n; i++)
    pts.push(P(cx, cy, rf(i * (360 / n)), i * (360 / n)));
  return smooth(pts);
}
function wobbler(seed, amp = 7) {
  const r = seeded(seed);
  const terms = [3, 4, 6, 7, 9, 11].map((k) => [
    k,
    ((r() * 0.6 + 0.4) * amp) / Math.sqrt(k / 3),
    r() * 6.28,
  ]);
  return (a) =>
    terms.reduce((s, [k, am, ph]) => s + am * Math.sin(rad(k * a) + ph), 0);
}
const angDiff = (a, b) => ((a - b + 540) % 360) - 180;
const g = (id, inner) => `<g id="prop-${id}">${inner}</g>\n`;
const shadow = (x, y, rx, ry, op = 0.35) =>
  `<ellipse cx="${f(x - 5)}" cy="${f(y + 3)}" rx="${f(rx)}" ry="${f(ry)}" fill="${T.deep}" opacity="${op}"/>`;

function write(rel, viewBox, body, label) {
  const file = join(OUT, rel);
  mkdirSync(dirname(file), { recursive: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" aria-hidden="true">\n<!-- ${label} -->\n${body}</svg>\n`;
  writeFileSync(file, svg);
  return svg.length;
}

const HALO_DEFS = `<defs>
<radialGradient id="halo-amber"><stop offset="0" stop-color="${T.amberL}" stop-opacity="0.75"/><stop offset="0.4" stop-color="${T.amber}" stop-opacity="0.25"/><stop offset="1" stop-color="${T.amber}" stop-opacity="0"/></radialGradient>
<radialGradient id="halo-purple"><stop offset="0" stop-color="${T.purpleL}" stop-opacity="0.7"/><stop offset="0.45" stop-color="${T.purple}" stop-opacity="0.22"/><stop offset="1" stop-color="${T.purple}" stop-opacity="0"/></radialGradient>
<radialGradient id="halo-pale"><stop offset="0" stop-color="${T.ghost}" stop-opacity="0.7"/><stop offset="0.45" stop-color="${T.mistL}" stop-opacity="0.22"/><stop offset="1" stop-color="${T.mistL}" stop-opacity="0"/></radialGradient>
</defs>\n`;
/** A light: soft halo plus a bright core. */
function light(x, y, r, kind = "amber", core = T.amberL) {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 4)}" fill="url(#halo-${kind})"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${core}"/>`;
}
function windowPane(x, y, w, h, kind = "amber", fill = T.amberL) {
  return `<circle cx="${f(x + w / 2)}" cy="${f(y + h / 2)}" r="${f(Math.max(w, h) * 1.8)}" fill="url(#halo-${kind})"/><path d="M${f(x)} ${f(y + h)}V${f(y + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(y + w / 2)}V${f(y + h)}Z" fill="${fill}"/>`;
}
const recess = (x, y, w, h) =>
  `<path d="M${f(x)} ${f(y + h)}V${f(y + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(y + w / 2)}V${f(y + h)}Z" fill="${T.deep}"/>`;

// ─── Shared land rendering ─────────────────────────────────────────────────
function landBase(
  d,
  primary,
  accent,
  seed,
  cx = 320,
  cy = 320,
  tufts = 70,
  rmax = 220,
) {
  const r = seeded(seed);
  let s = `<defs>
<linearGradient id="land" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${primary}" stop-opacity="0.95"/><stop offset="0.55" stop-color="${primary}" stop-opacity="0.6"/><stop offset="1" stop-color="${primary}" stop-opacity="0.28"/></linearGradient>
<radialGradient id="moonlit" cx="0.72" cy="0.22" r="0.75"><stop offset="0" stop-color="${T.purpleL}" stop-opacity="0.2"/><stop offset="1" stop-color="${T.purpleL}" stop-opacity="0"/></radialGradient>
<path id="coast" d="${d}"/>
</defs>\n`;
  const use = (attrs) => `<use href="#coast" ${attrs}/>`;
  s += g(
    "coast-shadow",
    use(`transform="translate(-14 16)" fill="${T.deep}" opacity="0.6"`),
  );
  s += g(
    "foam",
    use(`fill="none" stroke="${T.mistL}" stroke-width="14" opacity="0.14"`) +
      use(
        `fill="none" stroke="${T.ghost}" stroke-width="2" opacity="0.4" stroke-dasharray="16 12"`,
      ),
  );
  s += g(
    "ground",
    use(`fill="${T.mid}"`) +
      use(`fill="url(#land)"`) +
      use(`fill="url(#moonlit)"`),
  );
  s += g(
    "cliff",
    use(
      `fill="none" stroke="${T.deep}" stroke-width="16" opacity="0.35" transform="translate(-3 5)"`,
    ) + use(`fill="none" stroke="${accent}" stroke-width="3" opacity="0.4"`),
  );
  let tf = "";
  for (let i = 0; i < tufts; i++) {
    const p = P(cx, cy, Math.sqrt(r()) * rmax, r() * 360);
    const c = r() < 0.5 ? T.mossL : T.deep;
    tf += `<path d="M${f(p.x - 4)} ${f(p.y + 2)}q4 -7 8 0" stroke="${c}" stroke-width="1.6" fill="none" opacity="${r() < 0.5 ? 0.35 : 0.3}"/>`;
  }
  s += g("tufts", tf);
  return s;
}
function mistLayer(cx, cy, seed, angles, rr = 235) {
  const r = seeded(seed);
  let s = `<defs><radialGradient id="mist"><stop offset="0" stop-color="${T.mistL}" stop-opacity="0.55"/><stop offset="0.6" stop-color="${T.purpleL}" stop-opacity="0.2"/><stop offset="1" stop-color="${T.purpleL}" stop-opacity="0"/></radialGradient></defs>\n`;
  // Mist banks lie along the coast (long axis tangent to it) and stay inside the 640 tile.
  for (const a of angles) {
    const p = P(cx, cy, Math.min(rr, 215) - 10 + r() * 25, a);
    const w = 105 + r() * 40;
    s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(w)}" ry="${f(w * 0.34)}" fill="url(#mist)" transform="rotate(${f(a)} ${f(p.x)} ${f(p.y)})"/>\n`;
  }
  return s;
}
function glowLayer(d, accent, cx = 320, cy = 250, r0 = 230) {
  // The glow fades to nothing before the tile edge, so no square edge ever shows.
  const r = Math.min(r0, cx, cy, 640 - cx, 640 - cy) - 6;
  return `<defs><radialGradient id="rim" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${T.purpleL}" stop-opacity="0.42"/><stop offset="0.5" stop-color="${T.purple}" stop-opacity="0.16"/><stop offset="1" stop-color="${T.purple}" stop-opacity="0"/></radialGradient></defs>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rim)"/>
<path d="${d}" fill="none" stroke="${accent}" stroke-width="10" opacity="0.22"/>\n`;
}

// ─── Small prop builders ───────────────────────────────────────────────────
function tree(x, y, s, dark, light) {
  return (
    shadow(x, y + 2, s * 0.9, s * 0.35) +
    `<rect x="${f(x - s * 0.12)}" y="${f(y - s * 0.6)}" width="${f(s * 0.24)}" height="${f(s * 0.62)}" fill="${T.ink}"/>` +
    `<circle cx="${f(x)}" cy="${f(y - s * 0.95)}" r="${f(s * 0.62)}" fill="${dark}"/>` +
    `<circle cx="${f(x - s * 0.38)}" cy="${f(y - s * 0.7)}" r="${f(s * 0.42)}" fill="${dark}"/>` +
    `<circle cx="${f(x + s * 0.36)}" cy="${f(y - s * 0.72)}" r="${f(s * 0.4)}" fill="${dark}"/>` +
    `<circle cx="${f(x + s * 0.18)}" cy="${f(y - s * 1.12)}" r="${f(s * 0.32)}" fill="${light}" opacity="0.45"/>`
  );
}
function pine(x, y, h, c) {
  return (
    shadow(x, y, h * 0.32, h * 0.12) +
    `<path d="M${f(x)} ${f(y - h)}L${f(x + h * 0.3)} ${f(y - h * 0.35)}L${f(x + h * 0.2)} ${f(y - h * 0.35)}L${f(x + h * 0.38)} ${f(y)}L${f(x - h * 0.38)} ${f(y)}L${f(x - h * 0.2)} ${f(y - h * 0.35)}L${f(x - h * 0.3)} ${f(y - h * 0.35)}Z" fill="${c}"/>` +
    `<path d="M${f(x)} ${f(y - h)}L${f(x + h * 0.3)} ${f(y - h * 0.35)}" stroke="${T.purpleL}" stroke-width="1.2" opacity="0.4"/>`
  );
}
function rock(x, y, s, c = T.elev) {
  return (
    shadow(x, y, s, s * 0.4, 0.3) +
    `<path d="M${f(x - s)} ${f(y)}Q${f(x - s * 0.8)} ${f(y - s * 0.9)} ${f(x)} ${f(y - s)}Q${f(x + s * 0.9)} ${f(y - s * 0.8)} ${f(x + s)} ${f(y)}Z" fill="${c}"/><path d="M${f(x)} ${f(y - s)}Q${f(x + s * 0.9)} ${f(y - s * 0.8)} ${f(x + s)} ${f(y)}" fill="none" stroke="${T.purpleL}" stroke-width="1.2" opacity="0.35"/>`
  );
}
function house(x, y, w, h, wall, roof, winList, opts = {}) {
  const roofH = opts.roofH ?? h * 0.8;
  let s = shadow(x + w / 2, y + h, w * 0.6, w * 0.16);
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${wall}"/>`;
  s += `<rect x="${f(x + w * 0.62)}" y="${f(y)}" width="${f(w * 0.38)}" height="${f(h)}" fill="${T.purpleL}" opacity="0.08"/>`;
  s += `<path d="M${f(x - 4)} ${f(y + 2)}L${f(x + w / 2)} ${f(y - roofH)}L${f(x + w + 4)} ${f(y + 2)}Z" fill="${roof}"/>`;
  s += `<path d="M${f(x + w / 2)} ${f(y - roofH)}L${f(x + w + 4)} ${f(y + 2)}" stroke="${T.purpleL}" stroke-width="1.4" opacity="0.4"/>`;
  const ww = Math.max(5, w * 0.18);
  const wy = y + h * 0.3;
  for (const wx of [x + w * 0.2, x + w * 0.62]) {
    s += recess(wx, wy, ww, ww * 1.5);
    winList.push([wx, wy, ww, ww * 1.5]);
  }
  if (opts.chimney)
    s += `<rect x="${f(x + w * 0.7)}" y="${f(y - roofH * 0.75)}" width="${f(w * 0.12)}" height="${f(roofH * 0.5)}" fill="${T.ink}"/>`;
  return s;
}
function lanternPost(x, y, lights, h = 18) {
  lights.push(light(x, y - h, 2.4));
  return `<path d="M${f(x)} ${f(y)}V${f(y - h)}" stroke="${T.ink}" stroke-width="2.2"/><rect x="${f(x - 2.5)}" y="${f(y - h - 3)}" width="5" height="5" fill="${T.deep}"/>`;
}
function mushroom(x, y, s, cap, lights) {
  lights.push(light(x, y - s * 0.9, s * 0.35, "purple", T.purpleL));
  return (
    `<rect x="${f(x - s * 0.15)}" y="${f(y - s * 0.75)}" width="${f(s * 0.3)}" height="${f(s * 0.75)}" fill="${T.pMid}" opacity="0.85"/>` +
    `<path d="M${f(x - s * 0.6)} ${f(y - s * 0.7)}Q${f(x)} ${f(y - s * 1.6)} ${f(x + s * 0.6)} ${f(y - s * 0.7)}Z" fill="${cap}"/>` +
    `<circle cx="${f(x - s * 0.2)}" cy="${f(y - s * 1)}" r="${f(s * 0.09)}" fill="${T.ghost}" opacity="0.8"/><circle cx="${f(x + s * 0.22)}" cy="${f(y - s * 0.9)}" r="${f(s * 0.07)}" fill="${T.ghost}" opacity="0.8"/>`
  );
}
function gearPath(cx, cy, r, teeth, inner = 0.78) {
  const pts = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i * 360) / (teeth * 4);
    const rr = i % 4 < 2 ? r : r * inner;
    pts.push(P(cx, cy, rr, a));
  }
  return "M" + pts.map((p) => `${f(p.x)} ${f(p.y)}`).join("L") + "Z";
}
function flower(x, y, s, lights, petal = T.ghost) {
  lights.push(light(x, y, s * 0.4, "pale", T.pPale));
  let p = "";
  for (let i = 0; i < 5; i++) {
    const q = P(x, y, s * 0.55, i * 72);
    p += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(s * 0.38)}" ry="${f(s * 0.22)}" fill="${petal}" opacity="0.88" transform="rotate(${i * 72 + 90} ${f(q.x)} ${f(q.y)})"/>`;
  }
  return (
    p +
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * 0.22)}" fill="${T.amberL}"/>`
  );
}
function leaf(x, y, len, angle, c) {
  return `<path d="M0 0Q${f(len * 0.5)} ${f(-len * 0.32)} ${f(len)} 0Q${f(len * 0.5)} ${f(len * 0.32)} 0 0Z" fill="${c}" transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})"/><path d="M0 0L${f(len * 0.9)} 0" stroke="${T.mossL}" stroke-width="1.2" opacity="0.5" transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})"/>`;
}
const lightsFile = (items) => HALO_DEFS + items.join("\n") + "\n";

// Local direction from a kingdom toward the castle.
const towardCastle = (A) => (A + 180) % 360;

// ═══ Kingdoms ══════════════════════════════════════════════════════════════

function whisperingWilds() {
  const A = 330,
    dc = towardCastle(A),
    wob = wobbler(11);
  const d = polarShape(
    320,
    320,
    (a) => 248 + 30 * Math.cos(rad(5 * angDiff(a, dc))) + wob(a),
  );
  const L = [];
  const r = seeded(101);
  let s = landBase(d, T.wilds, T.purple, 12);
  // Streams from the tree roots to the sea, with stepping stones and a root bridge.
  s += g(
    "stream-west",
    `<path d="M300 362C250 380 200 360 150 400S90 470 80 470" fill="none" stroke="${T.mist}" stroke-width="12" opacity="0.5" stroke-linecap="round"/><path d="M300 362C250 380 200 360 150 400S90 470 80 470" fill="none" stroke="${T.ghost}" stroke-width="2" opacity="0.35"/>`,
  );
  s += g(
    "stream-east",
    `<path d="M340 360C380 350 420 380 460 360S530 300 560 290" fill="none" stroke="${T.mist}" stroke-width="10" opacity="0.5" stroke-linecap="round"/><path d="M340 360C380 350 420 380 460 360S530 300 560 290" fill="none" stroke="${T.ghost}" stroke-width="2" opacity="0.35"/>`,
  );
  s += g(
    "stepping-stones",
    [
      [190, 372],
      [204, 384],
      [218, 376],
    ]
      .map(
        ([x, y]) =>
          `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="${T.pDark}" opacity="0.7"/>`,
      )
      .join(""),
  );
  s += g(
    "root-bridge",
    `<path d="M470 378Q478 340 500 352" fill="none" stroke="${T.crypt}" stroke-width="7" stroke-linecap="round"/><path d="M470 378Q478 340 500 352" fill="none" stroke="${T.pDark}" stroke-width="1.5" opacity="0.5"/>`,
  );
  // Ring of small trees and ferns.
  const ring = [
    [150, 260],
    [180, 200],
    [230, 150],
    [430, 140],
    [480, 190],
    [520, 250],
    [170, 470],
    [240, 520],
    [410, 520],
    [480, 470],
    [120, 340],
    [540, 400],
  ];
  ring.forEach(([x, y], i) => {
    s += g(`tree-${i + 1}`, tree(x, y, 26 + r() * 10, T.cons, T.mossL));
  });
  s += g(
    "ferns",
    Array.from({ length: 14 }, () => {
      const p = P(320, 330, 120 + r() * 110, r() * 360);
      return `<path d="M${f(p.x)} ${f(p.y)}l-6 -9M${f(p.x)} ${f(p.y)}l0 -11M${f(p.x)} ${f(p.y)}l6 -9" stroke="${T.mossL}" stroke-width="1.6" opacity="0.55"/>`;
    }).join(""),
  );
  // Mushrooms (about 12), glowing violet and teal.
  const ms = [
    [230, 330],
    [245, 345],
    [400, 330],
    [415, 345],
    [390, 410],
    [250, 420],
    [200, 300],
    [450, 300],
    [330, 455],
    [300, 470],
    [160, 420],
    [500, 330],
  ];
  s += g(
    "mushrooms",
    ms
      .map(([x, y], i) =>
        mushroom(x, y, 9 + (i % 3) * 3, i % 3 === 0 ? T.mossL : T.purple, L),
      )
      .join(""),
  );
  s += g(
    "fallen-log",
    `<rect x="380" y="455" width="70" height="16" rx="8" fill="${T.crypt}" transform="rotate(-14 415 463)"/><ellipse cx="447" cy="455" rx="6" ry="8" fill="${T.pDark}" opacity="0.6" transform="rotate(-14 447 455)"/>`,
  );
  // Hedge archway where the road lands (the road comes from the lower right).
  s += g(
    "hedge-archway",
    `<path d="M372 432V408A20 20 0 0 1 412 408V432" fill="none" stroke="${T.cons}" stroke-width="12"/><path d="M372 432V408A20 20 0 0 1 412 408V432" fill="none" stroke="${T.mossL}" stroke-width="2" opacity="0.5"/><circle cx="380" cy="398" r="2" fill="${T.purpleL}"/><circle cx="404" cy="396" r="2" fill="${T.purpleL}"/>`,
  );
  s += g(
    "pole-lanterns",
    lanternPost(360, 410, L) +
      lanternPost(420, 446, L) +
      lanternPost(300, 395, L),
  );
  // The Ancient Whispering Tree: twisted trunk, spiralling branches, a glowing hollow, a wide canopy.
  s += g(
    "tree-roots",
    `<g fill="none" stroke="${T.ink}" stroke-width="7" stroke-linecap="round"><path d="M296 366Q270 378 250 372"/><path d="M308 368Q300 390 282 398"/><path d="M342 366Q368 380 392 374"/><path d="M330 368Q338 392 356 398"/></g>`,
  );
  s += g(
    "whispering-tree-trunk",
    shadow(322, 368, 70, 18, 0.45) +
      `<path d="M282 368C300 330 268 300 298 258C310 238 332 236 344 258C372 300 338 330 362 368Z" fill="${T.ink}"/><path d="M344 258C372 300 338 330 362 368" fill="none" stroke="${T.pDark}" stroke-width="2" opacity="0.35"/><path d="M300 350C312 320 296 300 316 275M328 352C340 322 326 300 336 270" fill="none" stroke="${T.elev}" stroke-width="2.4"/><ellipse cx="322" cy="322" rx="13" ry="19" fill="${T.deep}"/>`,
  );
  L.push(
    `<ellipse cx="322" cy="322" rx="34" ry="40" fill="url(#halo-amber)"/><ellipse cx="322" cy="324" rx="7" ry="11" fill="${T.amber}" opacity="0.9"/>`,
  );
  s += g(
    "whispering-tree-branches",
    `<g fill="none" stroke="${T.ink}" stroke-linecap="round"><path d="M304 262C280 236 248 236 222 206" stroke-width="10"/><path d="M336 258C360 230 392 236 420 200" stroke-width="10"/><path d="M318 248C316 214 330 196 318 160" stroke-width="9"/><path d="M226 210C214 196 222 182 236 186" stroke-width="5"/><path d="M416 204C428 190 420 176 406 180" stroke-width="5"/></g>`,
  );
  const canopy = [
    [320, 168, 70],
    [252, 192, 56],
    [388, 190, 56],
    [215, 226, 40],
    [425, 226, 40],
    [290, 140, 44],
    [352, 142, 44],
    [320, 214, 52],
  ];
  s += g(
    "whispering-tree-canopy",
    canopy
      .map(
        ([x, y, rr]) =>
          `<circle cx="${x}" cy="${y}" r="${rr}" fill="${T.cons}"/>`,
      )
      .join("") +
      canopy
        .map(
          ([x, y, rr]) =>
            `<circle cx="${x + rr * 0.25}" cy="${y - rr * 0.3}" r="${f(rr * 0.6)}" fill="${T.wilds}" opacity="0.8"/>`,
        )
        .join("") +
      [
        [356, 128],
        [400, 170],
        [300, 120],
        [440, 214],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="16" fill="${T.mossL}" opacity="0.35"/>`,
        )
        .join(""),
  );
  s += g(
    "canopy-glimmers",
    Array.from({ length: 16 }, () => {
      const p = P(320, 185, r() * 110, r() * 360);
      return `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="1.8" fill="${T.purpleL}" opacity="0.8"/>`;
    }).join(""),
  );
  L.push(
    ...Array.from({ length: 6 }, () => {
      const p = P(320, 185, 40 + r() * 80, r() * 360);
      return light(p.x, p.y, 1.6, "purple", T.purpleL);
    }),
  );
  const mist = mistLayer(320, 320, 13, [40, 100, 200, 250, 290]);
  const sprites = {
    spore: `<circle cx="50" cy="50" r="40" fill="url(#halo-purple)"/><circle cx="50" cy="50" r="9" fill="${T.purpleL}"/><circle cx="47" cy="47" r="3" fill="${T.ghost}"/>`,
  };
  return {
    d,
    land: s,
    lights: lightsFile(L),
    mist,
    glow: glowLayer(d, T.purple, 320, 220),
    sprites,
  };
}

function midnightAthenaeum() {
  const A = 30,
    dc = towardCastle(A),
    wob = wobbler(21, 5),
    jag = wobbler(22, 9);
  const d = polarShape(
    320,
    330,
    (a) => {
      const s = Math.sin(rad(a)),
        c = Math.cos(rad(a));
      const ell = 1 / Math.sqrt((s / 228) ** 2 + (c / 292) ** 2);
      const peak = 1 + 0.07 * Math.max(0, c) ** 8;
      return Math.min(305, ell * peak + wob(a) + Math.abs(jag(a * 2)) * 0.6);
    },
    110,
  );
  const L = [];
  const r = seeded(201);
  let s = landBase(d, T.ath, T.amber, 23, 320, 330);
  // Moonlit mountains behind the library.
  const peaks = [
    [180, 420, 170, 205],
    [460, 420, 175, 210],
    [250, 400, 205, 160],
    [395, 400, 210, 165],
  ];
  peaks.forEach(([x, base, top, w], i) => {
    s += g(
      `peak-${i + 1}`,
      `<path d="M${x - w / 2} ${base}L${x - w * 0.08} ${top + 12}L${x} ${top}L${x + w * 0.1} ${top + 16}L${x + w / 2} ${base}Z" fill="${T.surface}"/><path d="M${x - w / 2} ${base}L${x - w * 0.08} ${top + 12}L${x} ${top}L${x + w * 0.1} ${top + 16}L${x + w / 2} ${base}Z" fill="${T.ath}" opacity="0.55"/><path d="M${x} ${top}L${x + w * 0.1} ${top + 16}L${x + w / 2} ${base}" fill="none" stroke="${T.purpleL}" stroke-width="2" opacity="0.4"/><path d="M${x - w * 0.08} ${top + 12}L${x} ${top}L${x + w * 0.1} ${top + 16}L${x + w * 0.04} ${top + 28}L${x - w * 0.04} ${top + 24}Z" fill="${T.ghost}" opacity="0.35"/>`,
    );
  });
  s += g(
    "ridge",
    `<path d="M110 420L150 392L172 404L206 372L236 390L262 362L300 380L340 360L376 384L410 364L446 392L474 376L520 416" fill="none" stroke="${T.purpleL}" stroke-width="1.6" opacity="0.35"/>`,
  );
  // Pines on the slopes.
  const pines = [
    [140, 470],
    [170, 500],
    [205, 480],
    [470, 470],
    [500, 495],
    [440, 500],
    [120, 420],
    [520, 430],
    [240, 515],
    [400, 520],
    [330, 540],
    [290, 528],
    [560, 380],
    [90, 380],
  ];
  pines.forEach(([x, y], i) => {
    s += g(`pine-${i + 1}`, pine(x, y, 26 + r() * 12, T.cons));
  });
  // The towering gothic library.
  s += g(
    "terrace",
    shadow(320, 362, 110, 16, 0.45) +
      `<rect x="236" y="330" width="168" height="34" fill="${T.elev}"/><rect x="236" y="330" width="168" height="5" fill="${T.pDark}" opacity="0.4"/>`,
  );
  s += g(
    "flying-buttresses",
    `<g fill="none" stroke="${T.elev}" stroke-width="7"><path d="M246 330Q246 280 268 262"/><path d="M394 330Q394 280 372 262"/></g><rect x="238" y="290" width="14" height="42" fill="${T.surface}"/><rect x="388" y="290" width="14" height="42" fill="${T.surface}"/><path d="M238 290L245 272L252 290Z" fill="${T.surface}"/><path d="M388 290L395 272L402 290Z" fill="${T.surface}"/>`,
  );
  s += g(
    "library-hall",
    `<rect x="264" y="212" width="112" height="120" fill="${T.surface}"/><rect x="330" y="212" width="46" height="120" fill="${T.ath}" opacity="0.45"/><path d="M376 212V332" stroke="${T.purpleL}" stroke-width="2" opacity="0.45"/>`,
  );
  const spires = [
    [270, 214, 150, 22],
    [294, 214, 128, 22],
    [320, 214, 86, 28],
    [346, 214, 128, 22],
    [370, 214, 150, 22],
  ];
  s += g(
    "spires",
    spires
      .map(
        ([x, base, top, w]) =>
          `<rect x="${x - w / 2}" y="${base - 34}" width="${w}" height="34" fill="${T.surface}"/><path d="M${x - w / 2 - 3} ${base - 32}L${x} ${top}L${x + w / 2 + 3} ${base - 32}Z" fill="${T.elev}"/><path d="M${x} ${top}L${x + w / 2 + 3} ${base - 32}" stroke="${T.purpleL}" stroke-width="1.4" opacity="0.45"/><circle cx="${x}" cy="${top - 4}" r="2.4" fill="${T.pDark}"/>`,
      )
      .join(""),
  );
  s += g("rose-window", `<circle cx="320" cy="248" r="20" fill="${T.deep}"/>`);
  L.push(
    `<circle cx="320" cy="248" r="56" fill="url(#halo-amber)"/><circle cx="320" cy="248" r="17" fill="${T.amberL}"/>` +
      Array.from({ length: 8 }, (_, i) => {
        const p = P(320, 248, 17, i * 45);
        return `<path d="M320 248L${f(p.x)} ${f(p.y)}" stroke="${T.ath}" stroke-width="2"/>`;
      }).join("") +
      `<circle cx="320" cy="248" r="5" fill="${T.purple}"/>`,
  );
  const lancets = [
    [276, 270],
    [292, 270],
    [340, 270],
    [356, 270],
    [276, 300],
    [356, 300],
  ];
  s += g(
    "lancet-windows",
    lancets.map(([x, y]) => recess(x, y, 9, 20)).join("") +
      spires
        .filter((_, i) => i !== 2)
        .map(([x, base]) => recess(x - 4, base - 28, 8, 14))
        .join(""),
  );
  lancets.forEach(([x, y]) => L.push(windowPane(x, y, 9, 20)));
  spires
    .filter((_, i) => i !== 2)
    .forEach(([x, base]) => L.push(windowPane(x - 4, base - 28, 8, 14)));
  s += g(
    "great-door",
    `<path d="M308 332V306A12 12 0 0 1 332 306V332Z" fill="${T.deep}"/>`,
  );
  L.push(
    `<path d="M310 332V307A10 10 0 0 1 330 307V332Z" fill="${T.amber}" opacity="0.7"/><ellipse cx="320" cy="334" rx="26" ry="7" fill="url(#halo-amber)"/>`,
  );
  s += g(
    "observatory",
    `<rect x="410" y="300" width="34" height="34" fill="${T.surface}"/><path d="M406 302A21 21 0 0 1 448 302Z" fill="${T.elev}"/><path d="M427 282L438 298" stroke="${T.pDark}" stroke-width="3"/>`,
  );
  L.push(windowPane(420, 312, 8, 14));
  s += g(
    "balcony",
    `<rect x="300" y="226" width="40" height="4" fill="${T.pDark}" opacity="0.6"/><path d="M302 226V220M310 226V220M318 226V220M326 226V220M334 226V220" stroke="${T.pDark}" stroke-width="1.2" opacity="0.6"/>`,
  );
  // The carved stair down toward the road (lower left).
  s += g(
    "carved-stair",
    `<path d="M308 364L292 380L304 392L284 410L298 422L274 444" fill="none" stroke="${T.pDark}" stroke-width="7" opacity="0.65" stroke-linejoin="round"/><path d="M308 364L292 380L304 392L284 410L298 422L274 444" fill="none" stroke="${T.deep}" stroke-width="2" opacity="0.5" stroke-dasharray="3 4"/>`,
  );
  s += g(
    "stair-lanterns",
    lanternPost(286, 378, L) +
      lanternPost(310, 420, L) +
      lanternPost(266, 440, L),
  );
  s += g(
    "giant-books",
    `<g transform="rotate(-8 170 380)"><rect x="150" y="364" width="44" height="14" fill="${T.hearth}"/><rect x="154" y="352" width="40" height="12" fill="${T.ath}"/><rect x="150" y="364" width="4" height="14" fill="${T.pDark}"/></g><g transform="rotate(10 470 360)"><rect x="452" y="350" width="38" height="12" fill="${T.cons}"/><rect x="452" y="350" width="4" height="12" fill="${T.pDark}"/></g>`,
  );
  s += g(
    "waterfall",
    `<path d="M520 360Q530 400 524 440" stroke="${T.mistL}" stroke-width="5" opacity="0.45" fill="none"/><ellipse cx="524" cy="444" rx="12" ry="4" fill="${T.ghost}" opacity="0.3"/>`,
  );
  const mist = mistLayer(320, 330, 24, [60, 120, 170, 240, 300], 240);
  const sprites = {
    page: `<g transform="rotate(-12 50 50)"><path d="M14 30Q32 22 50 30Q68 22 86 30V74Q68 66 50 74Q32 66 14 74Z" fill="${T.pPale}"/><path d="M50 30V74" stroke="${T.pDark}" stroke-width="2"/><path d="M22 42H44M22 52H44M56 42H78M56 52H78" stroke="${T.pDark}" stroke-width="1.5" opacity="0.6"/></g>`,
  };
  return {
    d,
    land: s,
    lights: lightsFile(L),
    mist,
    glow: glowLayer(d, T.amber, 320, 230),
    sprites,
  };
}

function clockworkCrypt() {
  const wob = wobbler(31, 4);
  const d = polarShape(
    320,
    320,
    (a) => {
      const s = Math.abs(Math.sin(rad(a))),
        c = Math.abs(Math.cos(rad(a)));
      return 255 / Math.pow(s ** 4 + c ** 4, 0.25) + wob(a);
    },
    120,
  );
  const L = [];
  const r = seeded(301);
  let s = landBase(d, T.crypt, T.rust, 32);
  // Stepped terraces.
  const terraces = [
    [110, 380, 420, 130],
    [150, 300, 340, 92],
    [190, 232, 260, 76],
  ];
  terraces.forEach(([x, y, w, h], i) => {
    s += g(
      `terrace-${i + 1}`,
      `<rect x="${x - 6}" y="${y + 6}" width="${w}" height="${h}" fill="${T.deep}" opacity="0.4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${T.surface}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${T.crypt}" opacity="0.35"/><path d="M${x} ${y}H${x + w}" stroke="${T.pDark}" stroke-width="2.5" opacity="0.5"/><path d="M${x + w} ${y}V${y + h}" stroke="${T.purpleL}" stroke-width="1.5" opacity="0.3"/>`,
    );
  });
  // Canal with quays, lock gates and a rail bridge.
  // The canal is clipped to the coast, so it never hangs over the sea.
  s += `<defs><clipPath id="on-land"><use href="#coast"/></clipPath></defs>`;
  s += g(
    "canal",
    `<g clip-path="url(#on-land)"><rect x="40" y="458" width="560" height="30" fill="${T.deep}"/><rect x="40" y="458" width="560" height="30" fill="${T.mist}" opacity="0.28"/><path d="M40 458H600M40 488H600" stroke="${T.pDark}" stroke-width="3" opacity="0.55"/><path d="M90 472H140M220 470H300M380 474H450" stroke="${T.ghost}" stroke-width="1.5" opacity="0.35"/></g>`,
  );
  s += g(
    "lock-gates",
    `<rect x="168" y="456" width="8" height="34" fill="${T.crypt}"/><rect x="186" y="456" width="8" height="34" fill="${T.crypt}"/><path d="M172 456V490M190 456V490" stroke="${T.pDark}" stroke-width="1" opacity="0.6"/>`,
  );
  s += g(
    "rail-bridge",
    `<rect x="410" y="450" width="60" height="46" fill="none" stroke="${T.elev}" stroke-width="5"/><path d="M410 450L440 496L470 450M410 496L440 450L470 496" stroke="${T.elev}" stroke-width="2.5"/><path d="M400 448H480" stroke="${T.pDark}" stroke-width="3" opacity="0.6"/>`,
  );
  // The Grand Clockhouse.
  s += g(
    "clockhouse-hall",
    shadow(320, 334, 110, 14, 0.45) +
      `<rect x="228" y="236" width="184" height="96" fill="${T.crypt}"/><rect x="340" y="236" width="72" height="96" fill="${T.rust}" opacity="0.25"/><path d="M220 238L320 196L420 238Z" fill="${T.elev}"/><path d="M320 196L420 238" stroke="${T.purpleL}" stroke-width="1.6" opacity="0.4"/><g stroke="${T.deep}" stroke-width="1" opacity="0.35"><path d="M228 262H412M228 288H412M228 314H412"/></g>`,
  );
  s += g(
    "clock-tower",
    `<rect x="290" y="112" width="60" height="140" fill="${T.crypt}"/><rect x="322" y="112" width="28" height="140" fill="${T.rust}" opacity="0.25"/><path d="M284 114L320 66L356 114Z" fill="${T.elev}"/><path d="M320 66L356 114" stroke="${T.purpleL}" stroke-width="1.6" opacity="0.4"/><circle cx="320" cy="62" r="3" fill="${T.pDark}"/>`,
  );
  s += g(
    "clock-face",
    `<circle cx="320" cy="160" r="24" fill="${T.pMid}"/><circle cx="320" cy="160" r="24" fill="none" stroke="${T.pDark}" stroke-width="3"/>` +
      Array.from({ length: 12 }, (_, i) => {
        const a = P(320, 160, 20, i * 30),
          b = P(320, 160, 16, i * 30);
        return `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}" stroke="${T.ink}" stroke-width="1.6"/>`;
      }).join("") +
      `<path d="M320 160L320 144M320 160L331 166" stroke="${T.ink}" stroke-width="2.6" stroke-linecap="round"/>`,
  );
  L.push(
    `<circle cx="320" cy="160" r="62" fill="url(#halo-amber)" opacity="0.8"/>`,
  );
  const hallWin = [
    [244, 262],
    [268, 262],
    [364, 262],
    [388, 262],
    [244, 296],
    [388, 296],
  ];
  s += g(
    "hall-windows",
    hallWin.map(([x, y]) => recess(x, y, 10, 18)).join("") +
      recess(306, 200, 10, 18) +
      recess(324, 200, 10, 18),
  );
  hallWin.forEach(([x, y]) => L.push(windowPane(x, y, 10, 18)));
  L.push(windowPane(306, 200, 10, 18), windowPane(324, 200, 10, 18));
  s += g(
    "hall-door",
    `<path d="M308 332V306A12 12 0 0 1 332 306V332Z" fill="${T.deep}"/>`,
  );
  L.push(
    `<path d="M310 332V307A10 10 0 0 1 330 307V332Z" fill="${T.amber}" opacity="0.7"/>`,
  );
  // Half-buried gears in the valley.
  const gears = [
    [140, 360, 30, 10],
    [500, 360, 26, 9],
    [150, 430, 18, 8],
    [520, 430, 22, 8],
    [470, 270, 16, 7],
  ];
  gears.forEach(([x, y, rr, teeth], i) => {
    s += g(
      `buried-gear-${i + 1}`,
      `<path d="${gearPath(x, y, rr, teeth)}" fill="${T.pDark}" opacity="0.55"/><circle cx="${x}" cy="${y}" r="${rr * 0.35}" fill="${T.deep}"/><rect x="${x - rr - 4}" y="${y + rr * 0.3}" width="${rr * 2 + 8}" height="${rr}" fill="${T.surface}"/>`,
    );
  });
  s += g(
    "copper-pipes",
    `<g fill="none" stroke="${T.rust}" stroke-width="5" stroke-linecap="round" opacity="0.85"><path d="M228 300H200V250H170"/><path d="M412 300H440V240H470"/><path d="M200 330V370"/></g><g fill="${T.pDark}"><circle cx="200" cy="250" r="4"/><circle cx="440" cy="240" r="4"/></g>`,
  );
  const chimneys = [
    [164, 236],
    [384, 192],
    [464, 256],
  ];
  s += g(
    "chimneys",
    chimneys
      .map(
        ([x, y]) =>
          `<rect x="${x - 7}" y="${y}" width="14" height="40" fill="${T.ink}"/><rect x="${x - 9}" y="${y - 4}" width="18" height="6" fill="${T.elev}"/>`,
      )
      .join(""),
  );
  s += g(
    "vault-door",
    `<circle cx="180" cy="340" r="20" fill="${T.elev}"/><circle cx="180" cy="340" r="20" fill="none" stroke="${T.rust}" stroke-width="4"/>` +
      Array.from({ length: 6 }, (_, i) => {
        const p = P(180, 340, 14, i * 60);
        return `<path d="M180 340L${f(p.x)} ${f(p.y)}" stroke="${T.pDark}" stroke-width="2"/>`;
      }).join("") +
      `<circle cx="180" cy="340" r="4" fill="${T.pDark}"/>`,
  );
  s += g(
    "signal-lamps",
    lanternPost(260, 380, L, 22) +
      lanternPost(380, 380, L, 22) +
      lanternPost(230, 456, L) +
      lanternPost(300, 456, L),
  );
  s += g(
    "brick-houses",
    [
      [120, 300, 30, 24],
      [470, 300, 32, 26],
      [120, 520, 34, 24],
      [480, 520, 30, 24],
    ]
      .map(([x, y, w, h]) => house(x, y, w, h, T.crypt, T.elev, []))
      .join(""),
  );
  // Spec 3 note: brick-house windows are lit through the lights list below.
  [
    [120, 300, 30, 24],
    [470, 300, 32, 26],
    [120, 520, 34, 24],
    [480, 520, 30, 24],
  ].forEach(([x, y, w, h]) => {
    const ww = Math.max(5, w * 0.18);
    L.push(
      windowPane(x + w * 0.2, y + h * 0.3, ww, ww * 1.5),
      windowPane(x + w * 0.62, y + h * 0.3, ww, ww * 1.5),
    );
  });
  s += g(
    "crates",
    [
      [250, 420],
      [264, 420],
      [257, 408],
    ]
      .map(
        ([x, y]) =>
          `<rect x="${x}" y="${y}" width="12" height="12" fill="${T.crypt}" stroke="${T.pDark}" stroke-width="1"/>`,
      )
      .join(""),
  );
  const mist = mistLayer(320, 320, 33, [50, 130, 200, 230, 320]);
  const sprites = {
    gear:
      `<path d="${gearPath(50, 50, 46, 12, 0.8)}" fill="${T.pDark}"/><circle cx="50" cy="50" r="30" fill="${T.crypt}"/><circle cx="50" cy="50" r="30" fill="none" stroke="${T.pDark}" stroke-width="3"/>` +
      Array.from(
        { length: 4 },
        (_, i) =>
          `<path d="M50 50L${f(P(50, 50, 28, i * 90 + 45).x)} ${f(P(50, 50, 28, i * 90 + 45).y)}" stroke="${T.pDark}" stroke-width="5"/>`,
      ).join("") +
      `<circle cx="50" cy="50" r="8" fill="${T.deep}"/>`,
    steam: `<defs><radialGradient id="puff"><stop offset="0" stop-color="${T.ghost}" stop-opacity="0.75"/><stop offset="1" stop-color="${T.mistL}" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="60" r="26" fill="url(#puff)"/><circle cx="60" cy="48" r="22" fill="url(#puff)"/><circle cx="50" cy="34" r="18" fill="url(#puff)"/>`,
  };
  return {
    d,
    land: s,
    lights: lightsFile(L),
    mist,
    glow: glowLayer(d, T.rust, 320, 200),
    sprites,
  };
}

function thornveilConservatory() {
  const A = 150,
    dc = towardCastle(A),
    wob = wobbler(41, 5);
  const d = polarShape(
    320,
    320,
    (a) => {
      const t = angDiff(a, dc);
      return (
        222 +
        72 * Math.max(0, Math.cos(rad(t))) ** 3 -
        24 * Math.cos(rad(2 * t)) -
        9 * Math.abs(Math.sin(rad(12 * a))) +
        wob(a)
      );
    },
    144,
  );
  const L = [];
  const r = seeded(401);
  let s = landBase(d, T.cons, T.mossL, 42);
  // Thorn hedge just inside the coast, dotted with tiny blossoms.
  const hedge = polarShape(
    320,
    320,
    (a) => {
      const t = angDiff(a, dc);
      return (
        0.86 *
          (222 +
            72 * Math.max(0, Math.cos(rad(t))) ** 3 -
            24 * Math.cos(rad(2 * t))) +
        wob(a) * 0.8
      );
    },
    96,
  );
  s += g(
    "thorn-hedge",
    `<path d="${hedge}" fill="none" stroke="${T.deep}" stroke-width="20" opacity="0.6"/><path d="${hedge}" fill="none" stroke="${T.cons}" stroke-width="14" stroke-dasharray="6 3"/><path d="${hedge}" fill="none" stroke="${T.mossL}" stroke-width="1.5" opacity="0.45"/>`,
  );
  s += g(
    "hedge-blossoms",
    Array.from({ length: 40 }, (_, i) => {
      const a = (i * 360) / 40;
      const t = angDiff(a, dc);
      const rr =
        0.86 *
        (222 +
          72 * Math.max(0, Math.cos(rad(t))) ** 3 -
          24 * Math.cos(rad(2 * t)));
      const p = P(320, 320, rr, a);
      return `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${i % 3 === 0 ? 2.6 : 1.8}" fill="${i % 2 ? T.purpleL : T.ghost}" opacity="0.9"/>`;
    }).join(""),
  );
  // Giant curling leaves and unusual plants.
  const leaves = [
    [170, 300, 60, -30],
    [470, 290, 62, 210],
    [190, 420, 54, 20],
    [450, 420, 58, 160],
    [230, 470, 46, 60],
    [410, 470, 46, 120],
  ];
  leaves.forEach(([x, y, len, ang], i) => {
    s += g(
      `giant-leaf-${i + 1}`,
      leaf(x, y, len, ang, i % 2 ? T.moss : T.wilds),
    );
  });
  s += g(
    "bulb-plants",
    [
      [150, 360],
      [495, 360],
      [280, 470],
      [360, 470],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y}Q${x - 6} ${y - 20} ${x} ${y - 36}" stroke="${T.mossL}" stroke-width="2.5" fill="none"/><circle cx="${x}" cy="${y - 40}" r="7" fill="${T.purple}"/><circle cx="${x + 2}" cy="${y - 42}" r="2.5" fill="${T.purpleL}"/>`,
      )
      .join(""),
  );
  s += g(
    "pitcher-plants",
    [
      [210, 370],
      [430, 370],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x - 8} ${y}Q${x - 12} ${y - 22} ${x} ${y - 28}Q${x + 12} ${y - 22} ${x + 8} ${y}Z" fill="${T.cons}"/><ellipse cx="${x}" cy="${y - 27}" rx="7" ry="3" fill="${T.hearth}" opacity="0.8"/>`,
      )
      .join(""),
  );
  // Vine arches.
  [
    [250, 412],
    [320, 430],
    [390, 412],
  ].forEach(([x, y], i) => {
    s += g(
      `vine-arch-${i + 1}`,
      `<path d="M${x - 16} ${y}V${y - 18}A16 16 0 0 1 ${x + 16} ${y - 18}V${y}" fill="none" stroke="${T.moss}" stroke-width="5"/><circle cx="${x - 10}" cy="${y - 28}" r="2.4" fill="${T.mossL}"/><circle cx="${x + 9}" cy="${y - 29}" r="2.4" fill="${T.purpleL}"/>`,
    );
  });
  // The Moonflower Conservatory: iron-ribbed glass dome and two glass wings.
  s += g(
    "conservatory-base",
    shadow(320, 336, 140, 16, 0.45) +
      `<rect x="232" y="322" width="176" height="14" fill="${T.elev}"/><rect x="232" y="322" width="176" height="3" fill="${T.pDark}" opacity="0.5"/>`,
  );
  const wing = (x) =>
    `<rect x="${x}" y="272" width="64" height="52" fill="${T.mistL}" opacity="0.22"/><rect x="${x}" y="272" width="64" height="52" fill="none" stroke="${T.elev}" stroke-width="3"/><path d="M${x} 272L${x + 32} 254L${x + 64} 272" fill="${T.mistL}" fill-opacity="0.2" stroke="${T.elev}" stroke-width="3"/><path d="M${x + 16} 272V324M${x + 32} 262V324M${x + 48} 272V324M${x} 298H${x + 64}" stroke="${T.elev}" stroke-width="1.6"/>`;
  s += g("glass-wings", wing(184) + wing(392));
  s += g(
    "glass-dome",
    `<rect x="256" y="252" width="128" height="72" fill="${T.mistL}" opacity="0.22"/><path d="M252 254C252 186 388 186 388 254Z" fill="${T.mistL}" opacity="0.26"/><path d="M252 254C252 186 388 186 388 254Z" fill="none" stroke="${T.elev}" stroke-width="3.5"/><g stroke="${T.elev}" stroke-width="2" fill="none"><path d="M320 204V324M286 212Q284 240 284 324M354 212Q356 240 356 324M262 232Q320 222 378 232M256 254H384M256 290H384"/></g><path d="M320 188V204" stroke="${T.pDark}" stroke-width="3"/><circle cx="320" cy="186" r="4" fill="${T.pDark}"/><path d="M352 204C372 214 384 232 386 252" stroke="${T.ghost}" stroke-width="2" opacity="0.5" fill="none"/>`,
  );
  L.push(`<ellipse cx="320" cy="262" rx="90" ry="70" fill="url(#halo-pale)"/>`);
  s += g(
    "moonflowers-inside",
    [
      [290, 300],
      [320, 286],
      [350, 300],
      [304, 240],
      [338, 240],
    ]
      .map(([x, y]) => flower(x, y, 11, L))
      .join(""),
  );
  const blooms = [
    [190, 250],
    [450, 250],
    [250, 380],
    [390, 380],
    [160, 330],
    [480, 330],
    [300, 506],
    [340, 500],
    [210, 450],
    [430, 450],
  ];
  s += g(
    "moonflowers",
    blooms
      .map(([x, y], i) =>
        flower(x, y, 9 + (i % 3) * 2, L, i % 2 ? T.ghost : T.purpleL),
      )
      .join(""),
  );
  s += g(
    "fountain",
    `<ellipse cx="320" cy="380" rx="26" ry="10" fill="${T.elev}"/><ellipse cx="320" cy="378" rx="20" ry="7" fill="${T.mist}" opacity="0.6"/><path d="M320 376V356M320 358Q310 352 306 366M320 358Q330 352 334 366" stroke="${T.mistL}" stroke-width="2" fill="none" opacity="0.8"/>`,
  );
  s += g(
    "gravel-paths",
    `<path d="M320 336V360M320 400Q320 440 300 470M294 320Q260 300 230 260" stroke="${T.pDark}" stroke-width="5" opacity="0.4" fill="none" stroke-dasharray="2 3"/>`,
  );
  s += g(
    "garden-lanterns",
    lanternPost(270, 350, L) +
      lanternPost(370, 350, L) +
      lanternPost(296, 300, L, 14),
  );
  const mist = mistLayer(320, 320, 43, [80, 170, 210, 260, 20]);
  const sprites = {
    petal: `<ellipse cx="50" cy="50" rx="30" ry="15" fill="${T.ghost}" opacity="0.9" transform="rotate(-25 50 50)"/><ellipse cx="50" cy="50" rx="18" ry="8" fill="${T.purpleL}" opacity="0.6" transform="rotate(-25 50 50)"/>`,
  };
  return {
    d,
    land: s,
    lights: lightsFile(L),
    mist,
    glow: glowLayer(d, T.mossL, 320, 240),
    sprites,
  };
}

function peculiarAtelier() {
  const A = 210,
    dc = towardCastle(A),
    wob = wobbler(51, 8);
  const d0 = polarShape(
    320,
    330,
    (a) => 205 + 50 * Math.max(0, Math.cos(rad(angDiff(a, dc)))) ** 4 + wob(a),
    96,
  );
  const islets = [dc + 120, dc + 175, dc + 235].map((a, i) => ({
    ...P(320, 322, 222, a),
    r: [54, 58, 50][i],
    a,
  }));
  const ip = islets.map((c, i) =>
    polarShape(c.x, c.y, (a) => c.r + wobbler(60 + i, 4)(a), 48),
  );
  const d = [d0, ...ip].join("");
  const L = [];
  const r = seeded(501);
  let s = landBase(d, T.atel, T.amber, 52, 320, 330, 80, 230);
  s += g(
    "islet-bridges",
    islets
      .map((c) => {
        const q = P(320, 330, 190, c.a);
        return `<path d="M${f(q.x)} ${f(q.y)}L${f(c.x)} ${f(c.y)}" stroke="${T.deep}" stroke-width="16" opacity="0.4" transform="translate(-4 6)"/><path d="M${f(q.x)} ${f(q.y)}L${f(c.x)} ${f(c.y)}" stroke="${T.crypt}" stroke-width="12"/><path d="M${f(q.x)} ${f(q.y)}L${f(c.x)} ${f(c.y)}" stroke="${T.pDark}" stroke-width="12" stroke-dasharray="2 5" opacity="0.6"/>`;
      })
      .join(""),
  );
  // Workshops on the islets.
  islets.forEach((c, i) => {
    const w = [];
    s += g(
      `islet-workshop-${i + 1}`,
      house(
        c.x - 18,
        c.y - 8,
        36,
        26,
        [T.surface, T.elev, T.surface][i],
        [T.rust, T.atel, T.moss][i],
        w,
        { chimney: true },
      ),
    );
    w.forEach(([x, y, ww, hh], k) =>
      L.push(
        windowPane(
          x,
          y,
          ww,
          hh,
          "amber",
          [T.amberL, T.mistL, T.mossL][(i + k) % 3],
        ),
      ),
    );
  });
  // The Grand Inventorium: five crooked towers.
  const towers = [
    [252, 342, 30, 150, -5, "dome", T.surface],
    [286, 342, 34, 200, 3, "cone", T.elev],
    [322, 342, 42, 236, -2, "dome", T.surface],
    [360, 342, 32, 188, 5, "cone", T.elev],
    [394, 342, 30, 160, -4, "flat", T.surface],
  ];
  s += g(
    "inventorium-yard",
    shadow(322, 344, 120, 16, 0.45) +
      `<rect x="226" y="336" width="196" height="14" fill="${T.elev}"/>`,
  );
  towers.forEach(([x, base, w, h, tilt, top, c], i) => {
    let t = `<g transform="rotate(${tilt} ${x} ${base})"><rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w * 0.15}" y="${base - h}" width="${w * 0.35}" height="${h}" fill="${T.atel}" opacity="0.4"/>`;
    if (top === "dome")
      t += `<path d="M${x - w / 2 - 3} ${base - h}A${w / 2 + 3} ${w / 2 + 3} 0 0 1 ${x + w / 2 + 3} ${base - h}Z" fill="${T.rust}"/><path d="M${x} ${base - h - w / 2 - 3}A${w / 2 + 3} ${w / 2 + 3} 0 0 1 ${x + w / 2 + 3} ${base - h}" stroke="${T.amberL}" stroke-width="1.4" opacity="0.5" fill="none"/>`;
    if (top === "cone")
      t += `<path d="M${x - w / 2 - 4} ${base - h}L${x + 6} ${base - h - 44}L${x + w / 2 + 4} ${base - h}Z" fill="${T.atel}"/><path d="M${x + 6} ${base - h - 44}Q${x + 16} ${base - h - 52} ${x + 20} ${base - h - 44}" stroke="${T.ink}" stroke-width="2" fill="none"/>`;
    if (top === "flat")
      t += `<rect x="${x - w / 2 - 3}" y="${base - h - 6}" width="${w + 6}" height="6" fill="${T.pDark}" opacity="0.7"/>`;
    const rows = Math.floor(h / 40);
    for (let k = 0; k < rows; k++) {
      const wy = base - h + 22 + k * 40;
      t += recess(x - 5, wy, 10, 16);
      L.push(
        `<g transform="rotate(${tilt} ${x} ${base})">${windowPane(x - 5, wy, 10, 16, "amber", [T.amberL, T.mistL, T.mossL, T.purpleL][(i + k) % 4])}</g>`,
      );
    }
    s += g(`crooked-tower-${i + 1}`, t + "</g>");
  });
  s += g(
    "telescope",
    `<g transform="rotate(-38 330 112)"><rect x="318" y="96" width="62" height="12" rx="3" fill="${T.pDark}"/><rect x="372" y="94" width="10" height="16" rx="2" fill="${T.rust}"/></g><circle cx="388" cy="70" r="3" fill="${T.mistL}"/>`,
  );
  s += g(
    "scaffolding",
    `<g stroke="${T.pDark}" stroke-width="1.6" opacity="0.65" fill="none"><path d="M410 342V230M440 342V230M410 230H440M410 260H440M410 290H440M410 320H440M410 260L440 290M440 260L410 290"/></g>`,
  );
  s += g(
    "banners",
    `<path d="M268 220Q304 236 340 214" stroke="${T.pDark}" stroke-width="1" fill="none"/>` +
      [
        [276, 223, T.mossL],
        [290, 228, T.hearth],
        [304, 229, T.amber],
        [318, 226, T.mossL],
        [332, 219, T.hearth],
      ]
        .map(
          ([x, y, c]) =>
            `<path d="M${x} ${y}l4 11l4 -11Z" fill="${c}" opacity="0.75"/>`,
        )
        .join(""),
  );
  s += g(
    "balloon-tether",
    `<path d="M450 340Q458 250 450 186" stroke="${T.pDark}" stroke-width="1.4" fill="none" opacity="0.7"/><rect x="444" y="332" width="12" height="10" fill="${T.crypt}"/>`,
  );
  s += g(
    "paint-pots",
    [
      [230, 380, T.mossL],
      [246, 384, T.hearth],
      [262, 380, T.amber],
    ]
      .map(
        ([x, y, c]) =>
          `<rect x="${x - 6}" y="${y - 10}" width="12" height="12" fill="${T.elev}"/><ellipse cx="${x}" cy="${y - 10}" rx="6" ry="2.5" fill="${c}"/>`,
      )
      .join(""),
  );
  s += g(
    "giant-brush",
    `<g transform="rotate(30 400 400)"><rect x="396" y="360" width="8" height="60" fill="${T.crypt}"/><rect x="394" y="352" width="12" height="10" fill="${T.pDark}"/><path d="M394 352Q400 324 406 352Z" fill="${T.purple}"/></g>`,
  );
  s += g(
    "crates",
    [
      [350, 384],
      [364, 384],
      [357, 372],
    ]
      .map(
        ([x, y]) =>
          `<rect x="${x}" y="${y}" width="12" height="12" fill="${T.crypt}" stroke="${T.pDark}" stroke-width="1"/>`,
      )
      .join(""),
  );
  s += g(
    "lanterns",
    lanternPost(300, 370, L) +
      lanternPost(344, 368, L) +
      lanternPost(230, 350, L),
  );
  s += g(
    "cogs-sign",
    `<path d="${gearPath(200, 300, 12, 8)}" fill="${T.pDark}" opacity="0.7"/><circle cx="200" cy="300" r="4" fill="${T.deep}"/>`,
  );
  const mist = mistLayer(320, 330, 53, [80, 140, 300, 340], 220);
  const sprites = {
    vane: `<path d="M50 90V20" stroke="${T.pDark}" stroke-width="3"/><path d="M50 30L84 40L50 44Z" fill="${T.rust}"/><path d="M50 30L22 36L26 42L50 44" fill="${T.pDark}"/><circle cx="50" cy="20" r="4" fill="${T.amberL}"/>`,
    balloon: `<path d="M50 10C78 10 88 34 74 56L58 70H42L26 56C12 34 22 10 50 10Z" fill="${T.atel}"/><path d="M50 10C64 10 70 34 62 56L56 70H44L38 56C30 34 36 10 50 10Z" fill="${T.hearth}" opacity="0.8"/><path d="M58 18C72 24 76 38 70 50" stroke="${T.purpleL}" stroke-width="2" fill="none" opacity="0.6"/><path d="M44 70L42 82M56 70L58 82" stroke="${T.pDark}" stroke-width="1.5"/><rect x="40" y="82" width="20" height="12" fill="${T.crypt}"/>`,
  };
  return {
    d,
    land: s,
    lights: lightsFile(L),
    mist,
    glow: glowLayer(d, T.amber, 322, 210),
    sprites,
  };
}

function hollowHearth() {
  const wob = wobbler(61, 6);
  const coveA = 125;
  const d = polarShape(
    320,
    320,
    (a) => 258 + wob(a) - 128 * Math.exp(-((angDiff(a, coveA) / 9) ** 2)),
    150,
  );
  const basin = P(320, 320, 150, coveA);
  const L = [];
  const r = seeded(601);
  let s = landBase(d, T.hearth, T.amberL, 62);
  s += g(
    "harbour-water",
    `<circle cx="${f(basin.x)}" cy="${f(basin.y)}" r="46" fill="${T.deep}"/><circle cx="${f(basin.x)}" cy="${f(basin.y)}" r="46" fill="${T.mist}" opacity="0.22"/><circle cx="${f(basin.x)}" cy="${f(basin.y)}" r="46" fill="none" stroke="${T.ghost}" stroke-width="2" opacity="0.35" stroke-dasharray="10 8"/><path d="M${f(basin.x - 20)} ${f(basin.y + 8)}h18M${f(basin.x + 4)} ${f(basin.y - 12)}h14" stroke="${T.ghost}" stroke-width="1.5" opacity="0.4"/>`,
  );
  s += g(
    "pier",
    `<path d="M${f(basin.x - 40)} ${f(basin.y - 30)}L${f(basin.x - 6)} ${f(basin.y - 6)}" stroke="${T.crypt}" stroke-width="8"/><path d="M${f(basin.x - 40)} ${f(basin.y - 30)}L${f(basin.x - 6)} ${f(basin.y - 6)}" stroke="${T.pDark}" stroke-width="8" stroke-dasharray="2 4" opacity="0.5"/>`,
  );
  s += g(
    "moored-boats",
    `<path d="M${f(basin.x + 10)} ${f(basin.y + 22)}q12 8 24 0z" fill="${T.crypt}"/><path d="M${f(basin.x - 34)} ${f(basin.y + 6)}q10 7 20 0z" fill="${T.crypt}"/>`,
  );
  // The Hollow Hearth Mansion: a large, welcoming gabled house with many windows.
  s += g(
    "mansion-body",
    shadow(300, 324, 120, 16, 0.45) +
      `<rect x="216" y="226" width="168" height="98" fill="${T.hearth}"/><rect x="318" y="226" width="66" height="98" fill="${T.purpleL}" opacity="0.1"/><g stroke="${T.deep}" stroke-width="1" opacity="0.25"><path d="M216 250H384M216 276H384M216 302H384"/></g>`,
  );
  s += g(
    "mansion-roof",
    `<path d="M206 230L262 168L318 230Z" fill="${T.elev}"/><path d="M282 230L338 150L394 230Z" fill="${T.surface}"/><path d="M338 150L394 230" stroke="${T.purpleL}" stroke-width="1.6" opacity="0.45"/><path d="M262 168L318 230" stroke="${T.purpleL}" stroke-width="1.2" opacity="0.35"/>`,
  );
  s += g(
    "mansion-chimneys",
    `<rect x="292" y="150" width="16" height="44" fill="${T.ink}"/><rect x="372" y="168" width="14" height="40" fill="${T.ink}"/><rect x="290" y="146" width="20" height="6" fill="${T.elev}"/><rect x="370" y="164" width="18" height="6" fill="${T.elev}"/>`,
  );
  const mw = [
    [230, 240],
    [252, 240],
    [274, 240],
    [330, 240],
    [352, 240],
    [230, 270],
    [252, 270],
    [352, 270],
    [230, 298],
    [352, 298],
    [254, 196],
    [330, 188],
    [346, 188],
  ];
  s += g("mansion-windows", mw.map(([x, y]) => recess(x, y, 11, 18)).join(""));
  mw.forEach(([x, y]) => L.push(windowPane(x, y, 11, 18)));
  s += g(
    "mansion-door",
    `<path d="M290 324V296A12 12 0 0 1 314 296V324Z" fill="${T.deep}"/><rect x="282" y="320" width="40" height="6" fill="${T.pDark}" opacity="0.6"/>`,
  );
  L.push(
    `<path d="M292 324V297A10 10 0 0 1 312 297V324Z" fill="${T.amber}"/><ellipse cx="302" cy="330" rx="34" ry="8" fill="url(#halo-amber)"/>`,
  );
  // Cottages along lantern-lit lanes.
  const cottages = [
    [150, 290, 34, 26, T.crypt],
    [130, 370, 30, 24, T.hearth],
    [190, 450, 34, 26, T.surface],
    [280, 470, 32, 24, T.hearth],
    [370, 460, 34, 26, T.crypt],
    [470, 250, 32, 24, T.surface],
  ];
  cottages.forEach(([x, y, w, h, c], i) => {
    const wl = [];
    s += g(
      `cottage-${i + 1}`,
      house(x, y, w, h, c, T.elev, wl, { chimney: i % 2 === 0 }),
    );
    wl.forEach(([wx, wy, ww, wh]) => L.push(windowPane(wx, wy, ww, wh)));
  });
  s += g(
    "lantern-lanes",
    `<path d="M300 330Q240 380 200 470M302 330Q300 400 296 480M310 330Q380 360 400 470M310 326Q380 300 430 316" stroke="${T.pDark}" stroke-width="6" opacity="0.45" fill="none" stroke-dasharray="2 3"/>` +
      lanternPost(250, 384, L) +
      lanternPost(298, 410, L) +
      lanternPost(360, 380, L) +
      lanternPost(214, 446, L),
  );
  // The hearth-shaped archway where the road lands (the road comes from the east).
  s += g(
    "hearth-archway",
    `<path d="M418 336V306A16 16 0 0 1 450 306V336" fill="none" stroke="${T.elev}" stroke-width="10"/><path d="M418 336V306A16 16 0 0 1 450 306V336" fill="none" stroke="${T.pDark}" stroke-width="2" opacity="0.55"/><path d="M428 292Q434 280 434 270Q440 280 440 292" fill="${T.amber}" opacity="0.8"/>`,
  );
  L.push(light(434, 284, 3.5));
  s += g(
    "orchard",
    [
      [160, 200],
      [195, 175],
      [440, 190],
      [470, 205],
      [150, 230],
    ]
      .map(
        ([x, y]) =>
          tree(x, y, 22, T.cons, T.mossL) +
          `<circle cx="${x - 6}" cy="${y - 22}" r="2.4" fill="${T.amber}"/><circle cx="${x + 6}" cy="${y - 18}" r="2.4" fill="${T.amber}"/>`,
      )
      .join(""),
  );
  s += g(
    "stone-walls",
    `<path d="M120 420Q160 400 190 410M470 380Q500 400 520 380M180 520Q240 540 300 530" stroke="${T.pDark}" stroke-width="4" opacity="0.5" fill="none" stroke-dasharray="6 3"/>`,
  );
  s += g(
    "garden-fences",
    `<path d="M230 352H282M322 352H372" stroke="${T.pMid}" stroke-width="2" opacity="0.45" stroke-dasharray="2 4"/>`,
  );
  s += g(
    "well",
    `<circle cx="210" cy="346" r="9" fill="${T.elev}"/><circle cx="210" cy="346" r="5" fill="${T.deep}"/><path d="M201 336H219M210 336V326" stroke="${T.crypt}" stroke-width="2"/>`,
  );
  const mist = mistLayer(320, 320, 63, [20, 200, 250, 310, 340]);
  const sprites = {
    smoke: `<defs><radialGradient id="puff"><stop offset="0" stop-color="${T.pMid}" stop-opacity="0.55"/><stop offset="1" stop-color="${T.mistL}" stop-opacity="0"/></radialGradient></defs><circle cx="45" cy="62" r="22" fill="url(#puff)"/><circle cx="58" cy="44" r="20" fill="url(#puff)"/><circle cx="48" cy="28" r="16" fill="url(#puff)"/>`,
    boat: `<path d="M14 60Q50 80 86 60L80 70Q50 84 20 70Z" fill="${T.crypt}"/><path d="M50 60V22" stroke="${T.ink}" stroke-width="2.5"/><path d="M50 24L74 56H50Z" fill="${T.pMid}" opacity="0.9"/><circle cx="50" cy="20" r="3" fill="${T.amberL}"/>`,
  };
  return {
    d,
    land: s,
    lights: lightsFile(L),
    mist,
    glow: glowLayer(d, T.amberL, 300, 240),
    sprites,
  };
}

// ═══ Castle island ══════════════════════════════════════════════════════════
function castleIsland() {
  const wob = wobbler(71, 6);
  const d = polarShape(280, 280, (a) => 238 + wob(a), 96);
  const opening = readFileSync(
    join(ROOT, "src/assets/scenes/opening/castle.svg"),
    "utf8",
  );
  const inner = opening
    .slice(opening.indexOf("<defs>"), opening.lastIndexOf("</svg>"))
    .replaceAll("#120E22", T.deep);
  const sc = 0.6,
    tx = 280 - 800 * sc,
    ty = 336 - 612 * sc;
  let s = landBase(d, T.moss, T.amberL, 72, 280, 280, 60, 200);
  s += g(
    "courtyard",
    `<circle cx="280" cy="300" r="128" fill="${T.elev}" opacity="0.8"/><circle cx="280" cy="300" r="128" fill="none" stroke="${T.pDark}" stroke-width="3" opacity="0.5"/><circle cx="280" cy="300" r="100" fill="none" stroke="${T.pDark}" stroke-width="1.5" opacity="0.3" stroke-dasharray="4 6"/>`,
  );
  s += g(
    "hill",
    `<ellipse cx="280" cy="320" rx="98" ry="34" fill="${T.surface}"/><path d="M182 320Q280 260 378 320" fill="${T.moss}" opacity="0.6"/>`,
  );
  s += g(
    "winding-path",
    `<path d="M280 340Q300 380 270 410Q250 430 280 460" fill="none" stroke="${T.pDark}" stroke-width="8" opacity="0.6"/>`,
  );
  s += g(
    "castle",
    `<g transform="translate(${f(tx)} ${f(ty)}) scale(${sc})">${inner}</g>`,
  );
  // Six gateposts with gold lamps, one where each road begins (120 units from the centre).
  const L = [];
  const angles = [330, 30, 90, 150, 210, 270];
  s += g(
    "gateposts",
    angles
      .map((a) => {
        const p = P(280, 280, 120, a);
        L.push(light(p.x, p.y - 20, 3.4));
        return `<rect x="${f(p.x - 5)}" y="${f(p.y - 18)}" width="10" height="20" fill="${T.elev}"/><rect x="${f(p.x - 7)}" y="${f(p.y - 22)}" width="14" height="5" fill="${T.pDark}"/>`;
      })
      .join(""),
  );
  s += g(
    "shrubs",
    [
      [150, 220],
      [410, 220],
      [170, 380],
      [390, 380],
      [120, 300],
      [440, 300],
    ]
      .map(([x, y]) => tree(x, y, 18, T.cons, T.mossL))
      .join(""),
  );
  s += g(
    "flower-beds",
    [
      [220, 360],
      [340, 360],
    ]
      .map(
        ([x, y]) =>
          `<ellipse cx="${x}" cy="${y}" rx="18" ry="6" fill="${T.cons}"/>` +
          [0, 1, 2, 3]
            .map(
              (k) =>
                `<circle cx="${x - 12 + k * 8}" cy="${y - 1}" r="2" fill="${k % 2 ? T.purpleL : T.amberL}"/>`,
            )
            .join(""),
      )
      .join(""),
  );
  const win = readFileSync(
    join(ROOT, "src/assets/scenes/opening/castle-windows.svg"),
    "utf8",
  );
  const wInner = win
    .slice(win.indexOf("<defs>"), win.lastIndexOf("</svg>"))
    .replaceAll("#120E22", T.deep);
  L.push(
    `<g transform="translate(${f(tx)} ${f(ty)}) scale(${sc})">${wInner}</g>`,
  );
  L.push(light(280, 334, 6));
  return { d, land: s, lights: lightsFile(L) };
}

// ═══ Roads and bridges (full world) ═══════════════════════════════════════
const WC = { x: 1100, y: 1100 };
const R1 = (n) => Math.round(n * 10) / 10;
const unit = (deg) => ({ x: Math.sin(rad(deg)), y: -Math.cos(rad(deg)) });
const cubic = (b, t) => {
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return {
    x: w.reduce((s, k, i) => s + k * b[i].x, 0),
    y: w.reduce((s, k, i) => s + k * b[i].y, 0),
  };
};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const KING = [330, 30, 90, 150, 210, 270].map((angle, i) => {
  const u = unit(angle);
  const c = { x: R1(1100 + u.x * 700), y: R1(1100 + u.y * 700) };
  const p0 = { x: WC.x + u.x * 120, y: WC.y + u.y * 120 };
  const p3 = { x: c.x - u.x * 50, y: c.y - u.y * 50 };
  const len = dist(p0, p3),
    n = { x: -u.y, y: u.x },
    side = i % 2 === 0 ? 1 : -1;
  const along = 0.3 * len,
    across = 0.12 * len * side;
  const road = [
    p0,
    {
      x: p0.x + u.x * along + n.x * across,
      y: p0.y + u.y * along + n.y * across,
    },
    {
      x: p3.x - u.x * along - n.x * across,
      y: p3.y - u.y * along - n.y * across,
    },
    p3,
  ];
  const path = `M ${R1(road[0].x)} ${R1(road[0].y)} C ${R1(road[1].x)} ${R1(road[1].y)}, ${R1(road[2].x)} ${R1(road[2].y)}, ${R1(road[3].x)} ${R1(road[3].y)}`;
  return { angle, c, road, path };
});
function sampleRoad(road, n = 400) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(cubic(road, i / n));
  return pts;
}
function roads() {
  let s = HALO_DEFS;
  for (const k of KING) {
    const pts = sampleRoad(k.road);
    let lamps = "";
    let acc = 0,
      next = 40;
    for (let i = 1; i < pts.length; i++) {
      acc += dist(pts[i], pts[i - 1]);
      if (acc >= next) {
        const q = pts[i],
          prev = pts[i - 1],
          dx = q.x - prev.x,
          dy = q.y - prev.y,
          l = Math.hypot(dx, dy);
        const side = Math.round(next / 60) % 2 ? 1 : -1;
        lamps += light(
          q.x + (-dy / l) * 13 * side,
          q.y + (dx / l) * 13 * side,
          3.2,
        );
        next += 60;
      }
    }
    s += `<g id="road-${k.angle}">
<path d="${k.path}" fill="none" stroke="${T.amber}" stroke-width="44" opacity="0.1" stroke-linecap="round"/>
<path d="${k.path}" fill="none" stroke="${T.deep}" stroke-width="22" opacity="0.45" stroke-linecap="round" transform="translate(-5 6)"/>
<path d="${k.path}" fill="none" stroke="${T.pDark}" stroke-width="17" stroke-linecap="round"/>
<path d="${k.path}" fill="none" stroke="${T.amber}" stroke-width="12" stroke-linecap="round"/>
<path d="${k.path}" fill="none" stroke="${T.amberL}" stroke-width="3" opacity="0.8" stroke-linecap="round" stroke-dasharray="18 10"/>
${lamps}
</g>\n`;
  }
  return s;
}
function bridges() {
  let s = HALO_DEFS;
  for (const k of KING) {
    const pts = sampleRoad(k.road).filter((p) => {
      const r = dist(p, WC);
      return r >= 200 && r <= 470;
    });
    const dd =
      "M" +
      pts
        .filter((_, i) => i % 3 === 0 || i === pts.length - 1)
        .map((p) => `${f(p.x)} ${f(p.y)}`)
        .join("L");
    const mid = pts[Math.floor(pts.length / 2)],
      a = pts[Math.floor(pts.length / 2) - 2];
    const l = dist(mid, a),
      nx = -(mid.y - a.y) / l,
      ny = (mid.x - a.x) / l;
    s += `<g id="road-bridge-${k.angle}">
<path d="${dd}" fill="none" stroke="${T.deep}" stroke-width="56" opacity="0.55" transform="translate(-9 12)"/>
<path d="${dd}" fill="none" stroke="${T.elev}" stroke-width="50"/>
<path d="${dd}" fill="none" stroke="${T.surface}" stroke-width="40"/>
<path d="${dd}" fill="none" stroke="${T.pDark}" stroke-width="44" opacity="0.35" stroke-dasharray="3 24"/>
${light(mid.x + nx * 24, mid.y + ny * 24, 3)}${light(mid.x - nx * 24, mid.y - ny * 24, 3)}
</g>\n`;
  }
  for (let i = 0; i < 6; i++) {
    const a = KING[i].c,
      b = KING[(i + 1) % 6].c;
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    s += `<g id="ring-bridge-${i + 1}" transform="translate(${f(m.x)} ${f(m.y)}) rotate(${f(ang)})">
<rect x="-120" y="-14" width="240" height="38" fill="${T.deep}" opacity="0.5" transform="translate(-6 10)"/>
<rect x="-120" y="-18" width="240" height="36" fill="${T.elev}"/>
<rect x="-120" y="-12" width="240" height="24" fill="${T.surface}"/>
<path d="M-120 -15H120M-120 15H120" stroke="${T.moss}" stroke-width="4" opacity="0.7" stroke-dasharray="14 9"/>
<path d="M-90 0H-60M-20 0H10M40 0H80" stroke="${T.mossL}" stroke-width="3" opacity="0.35"/>
<path d="M-60 -18V18M0 -18V18M60 -18V18" stroke="${T.deep}" stroke-width="2" opacity="0.4"/>
</g>\n`;
  }
  return s;
}

// ═══ Decoration ════════════════════════════════════════════════════════════
function islets() {
  let s = HALO_DEFS;
  const isle = (x, y, r, seed) => {
    const w = wobbler(seed, 4);
    const d = polarShape(x, y, (a) => r + w(a), 40);
    return `<path d="${d}" transform="translate(-8 10)" fill="${T.deep}" opacity="0.55"/><path d="${d}" fill="none" stroke="${T.mistL}" stroke-width="8" opacity="0.14"/><path d="${d}" fill="${T.surface}"/><path d="${d}" fill="${T.moss}" opacity="0.4"/><path d="${d}" fill="none" stroke="${T.purpleL}" stroke-width="1.6" opacity="0.3"/>`;
  };
  const L = [];
  s += `<g id="ruined-tower">${isle(300, 330, 62, 81)}<path d="M282 330V262L290 252L296 262L302 248L310 258L316 252V330Z" fill="${T.elev}"/><path d="M310 258L316 252V330" stroke="${T.purpleL}" stroke-width="1.4" opacity="0.4"/>${recess(292, 284, 9, 16)}<path d="M270 330Q300 316 330 330" fill="${T.moss}"/></g>\n`;
  L.push(
    ...[
      [276, 322],
      [328, 326],
      [300, 318],
    ].map(([x, y]) => light(x, y, 2.2, "purple", T.purpleL)),
  );
  s += `<g id="lighthouse">${isle(1930, 340, 58, 82)}<path d="M1916 340L1920 290H1940L1944 340Z" fill="${T.pMid}" opacity="0.85"/><path d="M1918 322H1942M1919 306H1941" stroke="${T.hearth}" stroke-width="5" opacity="0.6"/><rect x="1918" y="276" width="24" height="16" fill="${T.elev}"/><path d="M1914 278L1930 262L1946 278Z" fill="${T.surface}"/></g>\n`;
  s += `<g id="standing-stones">${isle(1930, 1880, 64, 83)}${Array.from(
    { length: 7 },
    (_, i) => {
      const p = P(1930, 1874, 34, i * (360 / 7));
      return `<rect x="${f(p.x - 5)}" y="${f(p.y - 20)}" width="10" height="22" rx="3" fill="${T.elev}"/><rect x="${f(p.x + 1)}" y="${f(p.y - 20)}" width="4" height="22" fill="${T.purpleL}" opacity="0.25"/>`;
    },
  ).join("")}</g>\n`;
  L.push(
    `<circle cx="1930" cy="1872" r="70" fill="url(#halo-purple)" opacity="0.6"/>`,
  );
  s += `<g id="moon-gate">${isle(270, 1850, 58, 84)}<circle cx="270" cy="1824" r="30" fill="none" stroke="${T.elev}" stroke-width="10"/><circle cx="270" cy="1824" r="30" fill="none" stroke="${T.pDark}" stroke-width="1.6" opacity="0.5"/><path d="M240 1850H300" stroke="${T.elev}" stroke-width="8"/></g>\n`;
  L.push(
    `<circle cx="270" cy="1824" r="22" fill="url(#halo-pale)" opacity="0.6"/>`,
  );
  s += `<g id="sunken-clock"><path d="M1952 1400A48 48 0 0 1 2048 1400Z" fill="${T.pMid}" opacity="0.75"/><path d="M1952 1400A48 48 0 0 1 2048 1400" fill="none" stroke="${T.pDark}" stroke-width="5"/>${Array.from(
    { length: 7 },
    (_, i) => {
      const a = -90 + i * 30;
      const p = P(2000, 1400, 42, a),
        q = P(2000, 1400, 36, a);
      return `<path d="M${f(p.x)} ${f(p.y)}L${f(q.x)} ${f(q.y)}" stroke="${T.ink}" stroke-width="2"/>`;
    },
  ).join(
    "",
  )}<path d="M2000 1400L1990 1372M2000 1400L2022 1384" stroke="${T.ink}" stroke-width="3" stroke-linecap="round"/><path d="M1944 1402H2056" stroke="${T.ghost}" stroke-width="2" opacity="0.4" stroke-dasharray="10 6"/></g>\n`;
  s += `<g id="lantern-shrine">${isle(1100, 345, 40, 85)}<rect x="1088" y="316" width="24" height="22" fill="${T.elev}"/><path d="M1082 318L1100 300L1118 318Z" fill="${T.surface}"/></g>\n`;
  L.push(light(1100, 328, 4));
  const reefs = [
    [120, 120],
    [560, 120],
    [1600, 130],
    [2080, 160],
    [2120, 760],
    [2100, 1150],
    [100, 760],
    [80, 1100],
    [600, 2090],
    [1600, 2100],
    [2090, 2080],
    [130, 2060],
    [1350, 300],
    [850, 2120],
    [1980, 1600],
    [70, 1400],
  ];
  s += `<g id="reefs">${reefs.map(([x, y], i) => rock(x, y, 10 + (i % 3) * 4, i % 2 ? T.elev : T.surface)).join("")}</g>\n`;
  return { islets: s, lights: lightsFile(L) };
}
function ship(variant) {
  const sails =
    variant === "a"
      ? `<path d="M50 18V66" stroke="${T.ink}" stroke-width="2.5"/><path d="M50 22Q72 36 50 58Z" fill="${T.purpleL}" opacity="0.9"/><path d="M50 26Q34 38 50 56Z" fill="${T.atel}" opacity="0.85"/>`
      : `<path d="M40 22V66M62 30V66" stroke="${T.ink}" stroke-width="2.5"/><path d="M40 26Q58 38 40 58Z" fill="${T.purpleL}" opacity="0.9"/><path d="M62 34Q76 44 62 60Z" fill="${T.atel}" opacity="0.85"/>`;
  return (
    HALO_DEFS +
    `<ellipse cx="46" cy="78" rx="36" ry="6" fill="${T.deep}" opacity="0.5"/>${sails}<path d="M14 64H86L76 78H24Z" fill="${T.crypt}"/><path d="M14 64H86" stroke="${T.pDark}" stroke-width="2"/><rect x="66" y="66" width="5" height="5" fill="${T.amberL}"/>${light(variant === "a" ? 50 : 40, 16, 2.6)}<path d="M20 82Q34 78 46 82Q60 86 80 82" stroke="${T.ghost}" stroke-width="1.5" fill="none" opacity="0.4"/>\n`
  );
}
function fog() {
  return `<defs><radialGradient id="fog"><stop offset="0" stop-color="${T.mistL}" stop-opacity="0.55"/><stop offset="0.55" stop-color="${T.purpleL}" stop-opacity="0.18"/><stop offset="1" stop-color="${T.purpleL}" stop-opacity="0"/></radialGradient></defs>
${[
  [300, 200, 420],
  [900, 210, 520],
  [1500, 190, 460],
  [2100, 205, 520],
  [2700, 200, 420],
]
  .map(
    ([x, y, w]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="150" fill="url(#fog)"/>`,
  )
  .join("")}
${[
  [600, 220, 300],
  [1200, 180, 320],
  [1800, 220, 300],
  [2400, 190, 320],
]
  .map(
    ([x, y, w]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="90" fill="url(#fog)"/>`,
  )
  .join("")}\n`;
}
function seaShimmer() {
  const r = seeded(91);
  let s = "";
  for (let i = 0; i < 26; i++) {
    const x = r() * 512,
      y = r() * 512,
      w = 18 + r() * 34,
      c = r() < 0.6 ? T.purpleL : T.mistL,
      op = 0.12 + r() * 0.16;
    for (const ox of [-512, 0, 512])
      for (const oy of [-512, 0, 512]) {
        const X = x + ox,
          Y = y + oy;
        if (X + w < 0 || X - w > 512 || Y < -4 || Y > 516) continue;
        s += `<path d="M${f(X - w)} ${f(Y)}Q${f(X)} ${f(Y - 4)} ${f(X + w)} ${f(Y)}" stroke="${c}" stroke-width="1.6" fill="none" opacity="${f(op)}" stroke-linecap="round"/>`;
      }
  }
  return s + "\n";
}
function corner() {
  return `<g fill="none" stroke="${T.pDark}" stroke-linecap="round" opacity="0.85"><path d="M8 8H140M8 8V140" stroke-width="3"/><path d="M18 18H110M18 18V110" stroke-width="1.4"/><path d="M18 18Q60 26 62 62Q26 60 18 18Z" stroke-width="1.6"/><path d="M62 62Q90 70 108 50M62 62Q70 90 50 108" stroke-width="1.6"/><circle cx="62" cy="62" r="6" stroke-width="1.6"/><path d="M110 18Q126 22 130 34M18 110Q22 126 34 130" stroke-width="1.4"/></g><circle cx="62" cy="62" r="2.6" fill="${T.amber}"/>\n`;
}
function compass() {
  let s = `<circle cx="100" cy="100" r="80" fill="none" stroke="${T.pDark}" stroke-width="2" opacity="0.7"/><circle cx="100" cy="100" r="70" fill="none" stroke="${T.pDark}" stroke-width="1" opacity="0.5" stroke-dasharray="3 5"/>`;
  for (let i = 0; i < 8; i++) {
    const long = i % 2 === 0,
      tip = P(100, 100, long ? 78 : 50, i * 45),
      l = P(100, 100, 12, i * 45 - 90),
      rr = P(100, 100, 12, i * 45 + 90);
    s += `<path d="M${f(l.x)} ${f(l.y)}L${f(tip.x)} ${f(tip.y)}L100 100Z" fill="${long ? T.pMid : T.pDark}" opacity="0.85"/><path d="M${f(rr.x)} ${f(rr.y)}L${f(tip.x)} ${f(tip.y)}L100 100Z" fill="${long ? T.pDark : T.elev}" opacity="0.85"/>`;
  }
  return s + `<circle cx="100" cy="100" r="6" fill="${T.amber}"/>\n`;
}
function moon() {
  return `<defs><radialGradient id="moon-halo"><stop offset="0.3" stop-color="${T.purpleL}" stop-opacity="0.35"/><stop offset="1" stop-color="${T.purpleL}" stop-opacity="0"/></radialGradient><radialGradient id="moon-face" cx="0.62" cy="0.38" r="0.7"><stop offset="0" stop-color="${T.pPale}"/><stop offset="1" stop-color="${T.pMid}"/></radialGradient></defs>
<circle cx="150" cy="150" r="148" fill="url(#moon-halo)"/>
<path d="M150 70A80 80 0 1 0 210 205A64 64 0 1 1 150 70Z" fill="url(#moon-face)"/>
<circle cx="120" cy="170" r="7" fill="${T.pDark}" opacity="0.25"/><circle cx="132" cy="120" r="4" fill="${T.pDark}" opacity="0.25"/>\n`;
}

// ═══ Write everything ══════════════════════════════════════════════════════
const sizes = {};
const put = (rel, vb, body, label) => {
  sizes[rel] = write(rel, vb, body, label);
};
const KINGDOM_DRAW = {
  "whispering-wilds": whisperingWilds,
  "midnight-athenaeum": midnightAthenaeum,
  "clockwork-crypt": clockworkCrypt,
  "thornveil-conservatory": thornveilConservatory,
  "peculiar-atelier": peculiarAtelier,
  "hollow-hearth": hollowHearth,
};
for (const [id, draw] of Object.entries(KINGDOM_DRAW)) {
  const k = draw();
  put(
    `kingdoms/${id}/land.svg`,
    "0 0 640 640",
    k.land,
    `${id}: land, landmark and props (Spec 03 design §4.3)`,
  );
  put(
    `kingdoms/${id}/lights.svg`,
    "0 0 640 640",
    k.lights,
    `${id}: windows, lanterns and glows`,
  );
  put(
    `kingdoms/${id}/mist.svg`,
    "0 0 640 640",
    k.mist,
    `${id}: soft coastal mist (the landmark stays clear)`,
  );
  put(
    `kingdoms/${id}/glow.svg`,
    "0 0 640 640",
    k.glow,
    `${id}: soft violet rim light`,
  );
  for (const [name, body] of Object.entries(k.sprites))
    put(
      `kingdoms/${id}/sprites/${name}.svg`,
      "0 0 100 100",
      (body.includes("halo-") ? HALO_DEFS : "") + body + "\n",
      `${id}: ${name} sprite`,
    );
}
const castle = castleIsland();
put(
  "castle/island.svg",
  "0 0 560 560",
  castle.land,
  "The Curious Children's Society castle island",
);
put(
  "castle/lights.svg",
  "0 0 560 560",
  castle.lights,
  "Castle windows and gate lamps",
);
put(
  "roads.svg",
  "0 0 2200 2200",
  roads(),
  "Six identical golden roads with lamps",
);
put(
  "bridges.svg",
  "0 0 2200 2200",
  bridges(),
  "Six road bridges and six old ring bridges",
);
const isl = islets();
put(
  "details/islets.svg",
  "0 0 2200 2200",
  isl.islets,
  "Ruins, lighthouse, standing stones, moon gate, sunken clock, shrine and reefs",
);
put("details/lights.svg", "0 0 2200 2200", isl.lights, "Lights on the islets");
put("details/ship-a.svg", "0 0 100 100", ship("a"), "A friendly one-mast ship");
put("details/ship-b.svg", "0 0 100 100", ship("b"), "A friendly two-mast ship");
put(
  "details/lamp.svg",
  "0 0 100 100",
  HALO_DEFS + light(50, 50, 10) + "\n",
  "Lighthouse lamp",
);
put("fog.svg", "0 0 3000 400", fog(), "A soft fog band");
put(
  "sea-shimmer.svg",
  "0 0 512 512",
  seaShimmer(),
  "Tileable sea glints for the CSS sea",
);
put("frame/corner.svg", "0 0 150 150", corner(), "Corner ornament");
put(
  "frame/compass-rose.svg",
  "0 0 200 200",
  compass(),
  "Compass rose (no letters)",
);
put("frame/moon.svg", "0 0 300 300", moon(), "Crescent moon with a soft halo");
// The road paths, so a test can check roads.svg matches atlasLayout.ts.
let total = 0;
for (const [rel, n] of Object.entries(sizes)) {
  total += n;
  console.log(`${String(n).padStart(7)}  ${rel}`);
}
console.log(`${Object.keys(sizes).length} files, ${total} bytes`);
