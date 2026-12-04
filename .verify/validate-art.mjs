// Temporary C2 validator (not part of the app).
import { readFileSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";

const DIR = join(
  resolve(import.meta.dirname, ".."),
  "src",
  "assets",
  "scenes",
  "opening",
);
const FILES = [
  "sky",
  "moon",
  "clouds-back",
  "clouds-front",
  "hill",
  "castle",
  "castle-windows",
  "castle-door-glow",
  "fog",
  "lantern",
];

// Spec 01 tokens (src/core/tokens/tokens.ts) plus the castle colour named in design §6.1.
const PALETTE = new Set(
  [
    "#0D0A1A",
    "#1A1430",
    "#241D42",
    "#2E2654",
    "#C8A96E",
    "#E8D5A3",
    "#F5EDD6",
    "#FBF7EE",
    "#9B6DFF",
    "#C4A8FF",
    "#F4A832",
    "#FFCF7A",
    "#6BA3D6",
    "#A8C8E8",
    "#4A7C59",
    "#7DB896",
    "#C4622D",
    "#1C1424",
    "#EEF0F8",
    "#3D7A5E",
    "#4A3580",
    "#8B4513",
    "#2D5A3D",
    "#7B3FA0",
    "#8B2252",
    "#120E22",
  ].map((c) => c.toUpperCase()),
);
const SAFE = { minX: 500, maxX: 1100, minY: 150, maxY: 750 };

let failures = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failures++;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`,
  );
};

// ── Geometry: sample the real outline of each shape ───────────────────────────
function numbers(s) {
  return (s.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
}
function pathPoints(d) {
  const points = [];
  const tokens = d.match(/[MLHVCQAZ][^MLHVCQAZ]*/gi) ?? [];
  let x = 0,
    y = 0,
    sx = 0,
    sy = 0;
  for (const token of tokens) {
    const cmd = token[0];
    const n = numbers(token.slice(1));
    if (cmd !== cmd.toUpperCase())
      throw new Error(`relative command ${cmd} not supported`);
    if (cmd === "M") {
      for (let i = 0; i < n.length; i += 2) {
        x = n[i];
        y = n[i + 1];
        if (i === 0) {
          sx = x;
          sy = y;
        }
        points.push([x, y]);
      }
    } else if (cmd === "L") {
      for (let i = 0; i < n.length; i += 2) {
        x = n[i];
        y = n[i + 1];
        points.push([x, y]);
      }
    } else if (cmd === "H") {
      for (const v of n) {
        x = v;
        points.push([x, y]);
      }
    } else if (cmd === "V") {
      for (const v of n) {
        y = v;
        points.push([x, y]);
      }
    } else if (cmd === "C") {
      for (let i = 0; i < n.length; i += 6) {
        const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6);
        for (let k = 1; k <= 40; k++) {
          const t = k / 40,
            u = 1 - t;
          points.push([
            u ** 3 * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3,
            u ** 3 * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3,
          ]);
        }
        x = x3;
        y = y3;
      }
    } else if (cmd === "Q") {
      for (let i = 0; i < n.length; i += 4) {
        const [x1, y1, x2, y2] = n.slice(i, i + 4);
        for (let k = 1; k <= 40; k++) {
          const t = k / 40,
            u = 1 - t;
          points.push([
            u * u * x + 2 * u * t * x1 + t * t * x2,
            u * u * y + 2 * u * t * y1 + t * t * y2,
          ]);
        }
        x = x2;
        y = y2;
      }
    } else if (cmd === "A") {
      // Conservative: the arc stays within its radius of the chord midpoint.
      for (let i = 0; i < n.length; i += 7) {
        const [rx, ry, , , , ex, ey] = n.slice(i, i + 7);
        const mx = (x + ex) / 2,
          my = (y + ey) / 2;
        points.push([mx - rx, my - ry], [mx + rx, my + ry], [ex, ey]);
        x = ex;
        y = ey;
      }
    } else if (cmd === "Z") {
      x = sx;
      y = sy;
    }
  }
  return points;
}
function attr(tag, name) {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m ? m[1] : null;
}
function shapeBox(svg, filter = () => true) {
  const box = {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
  };
  const add = ([px, py]) => {
    box.minX = Math.min(box.minX, px);
    box.maxX = Math.max(box.maxX, px);
    box.minY = Math.min(box.minY, py);
    box.maxY = Math.max(box.maxY, py);
  };
  for (const m of svg.matchAll(/<(path|rect|circle|ellipse)\b[^>]*>/g)) {
    const tag = m[0];
    if (!filter(tag)) continue;
    if (m[1] === "path") pathPoints(attr(tag, "d")).forEach(add);
    else if (m[1] === "rect") {
      const x = +attr(tag, "x"),
        y = +attr(tag, "y"),
        w = +attr(tag, "width"),
        h = +attr(tag, "height");
      add([x, y]);
      add([x + w, y + h]);
    } else if (m[1] === "circle") {
      const cx = +attr(tag, "cx"),
        cy = +attr(tag, "cy"),
        r = +attr(tag, "r");
      add([cx - r, cy - r]);
      add([cx + r, cy + r]);
    } else {
      const cx = +attr(tag, "cx"),
        cy = +attr(tag, "cy"),
        rx = +attr(tag, "rx"),
        ry = +attr(tag, "ry");
      add([cx - rx, cy - ry]);
      add([cx + rx, cy + ry]);
    }
  }
  return box;
}
const inSafe = (b) =>
  b.minX >= SAFE.minX &&
  b.maxX <= SAFE.maxX &&
  b.minY >= SAFE.minY &&
  b.maxY <= SAFE.maxY;
const fmt = (b) =>
  `x ${b.minX.toFixed(1)}–${b.maxX.toFixed(1)}, y ${b.minY.toFixed(1)}–${b.maxY.toFixed(1)}`;

// ── Checks ────────────────────────────────────────────────────────────────────
let total = 0;
for (const name of FILES) {
  const path = join(DIR, `${name}.svg`);
  check(`${name}.svg exists`, existsSync(path));
  if (!existsSync(path)) continue;
  const svg = readFileSync(path, "utf8");
  const bytes = statSync(path).size;
  total += bytes;
  const root = /<svg\b[^>]*>/.exec(svg)?.[0] ?? "";

  if (name === "lantern") {
    check(
      `${name}.svg is a standalone icon`,
      attr(root, "viewBox") === "0 0 120 160",
      attr(root, "viewBox"),
    );
  } else {
    check(
      `${name}.svg artboard 1600×900, xMidYMid slice`,
      attr(root, "viewBox") === "0 0 1600 900" &&
        attr(root, "preserveAspectRatio") === "xMidYMid slice",
    );
  }

  const colours = [
    ...new Set(
      (svg.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((c) => c.toUpperCase()),
    ),
  ];
  const offPalette = colours.filter((c) => !PALETTE.has(c));
  check(
    `${name}.svg uses only palette colours`,
    offPalette.length === 0,
    offPalette.length ? offPalette.join(" ") : `${colours.length} colours`,
  );

  const forbidden = [];
  if (/<script\b/i.test(svg)) forbidden.push("script");
  if (/<image\b/i.test(svg)) forbidden.push("raster <image>");
  if (/\bhref=/i.test(svg)) forbidden.push("href");
  if (/url\((?!#)/i.test(svg)) forbidden.push("external url()");
  if (/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(svg))
    forbidden.push("external link");
  check(
    `${name}.svg has no scripts, external references or raster images`,
    forbidden.length === 0,
    forbidden.join(", "),
  );
  console.log(`      ${(bytes / 1024).toFixed(1)} KB`);
}
check(
  "total size under 150 KB",
  total < 150 * 1024,
  `${(total / 1024).toFixed(1)} KB`,
);

console.log("\n== Safe area (x 500–1100, y 150–750) ==");
for (const name of ["castle", "castle-windows", "castle-door-glow"]) {
  const box = shapeBox(readFileSync(join(DIR, `${name}.svg`), "utf8"));
  check(`${name}.svg inside the safe area`, inSafe(box), fmt(box));
}
const hill = readFileSync(join(DIR, "hill.svg"), "utf8");
const pathBox = shapeBox(hill, (tag) =>
  /d="M(781 607|790 640|812 640)/.test(tag),
);
check(
  "hill.svg winding path inside the safe area",
  inSafe(pathBox),
  fmt(pathBox),
);

// ── E1 / E2: Morrow and the Society Hall ─────────────────────────────────────
function forbiddenIn(svg) {
  const found = [];
  if (/<script\b/i.test(svg)) found.push("script");
  if (/<image\b/i.test(svg)) found.push("raster <image>");
  if (/\bhref=/i.test(svg)) found.push("href");
  if (/url\((?!#)/i.test(svg)) found.push("external url()");
  if (/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(svg))
    found.push("external link");
  return found;
}
function colourCheck(label, svg, extra = []) {
  const allowed = new Set([...PALETTE, ...extra]);
  const colours = [
    ...new Set(
      (svg.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((c) => c.toUpperCase()),
    ),
  ];
  const off = colours.filter((c) => !allowed.has(c));
  check(
    `${label} uses only palette colours`,
    off.length === 0,
    off.length ? off.join(" ") : `${colours.length} colours`,
  );
}

console.log("\n== E2: Society Hall layers ==");
const INTRO = join(
  resolve(import.meta.dirname, ".."),
  "src",
  "assets",
  "scenes",
  "intro",
);
let introTotal = 0;
for (const name of ["hall-back", "hall-shelves", "hall-candles"]) {
  const path = join(INTRO, `${name}.svg`);
  check(`${name}.svg exists`, existsSync(path));
  if (!existsSync(path)) continue;
  const svg = readFileSync(path, "utf8");
  introTotal += statSync(path).size;
  const root = /<svg\b[^>]*>/.exec(svg)?.[0] ?? "";
  check(
    `${name}.svg artboard 1600×900, xMidYMid slice`,
    attr(root, "viewBox") === "0 0 1600 900" &&
      attr(root, "preserveAspectRatio") === "xMidYMid slice",
  );
  colourCheck(`${name}.svg`, svg);
  const bad = forbiddenIn(svg);
  check(
    `${name}.svg has no scripts, external references or raster images`,
    bad.length === 0,
    bad.join(", "),
  );
  console.log(`      ${(statSync(path).size / 1024).toFixed(1)} KB`);
}
check(
  "hall total size under 150 KB",
  introTotal < 150 * 1024,
  `${(introTotal / 1024).toFixed(1)} KB`,
);
{
  const back = readFileSync(join(INTRO, "hall-back.svg"), "utf8");
  const glass = shapeBox(back, (tag) => tag.includes("url(#hall-sky)"));
  check("hall window glass inside the safe area", inSafe(glass), fmt(glass));
}

console.log("\n== Floating lantern ==");
{
  const path = join(INTRO, "floating-lantern.svg");
  check("floating-lantern.svg exists", existsSync(path));
  if (existsSync(path)) {
    const svg = readFileSync(path, "utf8");
    const root = /<svg\b[^>]*>/.exec(svg)?.[0] ?? "";
    check(
      "floating-lantern.svg is a standalone icon",
      attr(root, "viewBox") === "0 0 120 220",
      attr(root, "viewBox"),
    );
    colourCheck("floating-lantern.svg", svg);
    const bad = forbiddenIn(svg);
    check(
      "floating-lantern.svg has no scripts, external references or raster images",
      bad.length === 0,
      bad.join(", "),
    );
    console.log(`      ${(statSync(path).size / 1024).toFixed(1)} KB`);
  }
}

console.log("\n== E1: Morrow ==");
{
  const path = join(
    resolve(import.meta.dirname, ".."),
    "src",
    "assets",
    "characters",
    "morrow.svg",
  );
  const svg = readFileSync(path, "utf8");
  const root = /<svg\b[^>]*>/.exec(svg)?.[0] ?? "";
  check(
    "morrow.svg keeps the 80×160 viewBox",
    attr(root, "viewBox") === "0 0 80 160",
    attr(root, "viewBox"),
  );
  check(
    'morrow.svg keeps role="img" and its aria-label',
    attr(root, "role") === "img" &&
      attr(root, "aria-label") ===
        "Morrow, the friendly ghost guide of Nevermore",
  );
  const upper = svg.toUpperCase();
  for (const [what, colour] of [
    ["body top", "#B79CFF"],
    ["body hem", "#9B6DFF"],
    ["highlight", "#EEF0F8"],
    ["eyes", "#1C1424"],
  ]) {
    check(
      `morrow.svg uses the §3.1 ${what} colour ${colour}`,
      upper.includes(colour),
    );
  }
  // #B79CFF is named in design §3.1, like the castle colour in §6.1.
  colourCheck("morrow.svg", svg, ["#B79CFF"]);
  const bad = forbiddenIn(svg);
  check(
    "morrow.svg has no scripts, external references or raster images",
    bad.length === 0,
    bad.join(", "),
  );
}

console.log(
  `\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`,
);
process.exit(failures === 0 ? 0 : 1);
