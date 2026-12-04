// Generates the Clockwork Crypt SVG placeholder layers and sprites (Spec 04, tasks 4.2b).
// Scratch tool, not part of the app: the SVG files it writes are the source of truth.
// node .verify/crypt-art-gen.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  CLOCKHOUSE_WINDOWS,
  CLOCK_FACE,
  ROSE_WINDOW,
} from "../src/realms/ClockworkCrypt/content/layers.ts";

const OUT = join(
  import.meta.dirname,
  "..",
  "src",
  "assets",
  "scenes",
  "realms",
  "clockwork-crypt",
);
mkdirSync(join(OUT, "sprites"), { recursive: true });

// Palette: Crypt entries, tokens and shared art colours only (design §9.5).
const C = {
  teal: "#123A40",
  navy: "#101C3A",
  bronze: "#A9742F",
  brass: "#D4A24C",
  wine: "#7A2236",
  copper: "#C4622D",
  amber: "#F4A832",
  amberLight: "#FFCF7A",
  glow: "#FFD98A",
  night: "#0D0A1A",
  nightMid: "#1A1430",
  ghost: "#EEF0F8",
  mist: "#6BA3D6",
  moon: "#C9D3E6",
  rose: "#C98A9B",
  burgundy: "#5C1A2E",
};

const r1 = (n) => Math.round(n * 10) / 10;
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const svg = (w, h, defs, body, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"${extra}>\n<defs>\n${defs}\n</defs>\n${body}\n</svg>\n`;
const write = (name, text) => writeFileSync(join(OUT, name), text, "utf8");

const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(
      ([o, c, a = 1]) =>
        `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`,
    )
    .join("")}</linearGradient>`;
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(
      ([o, c, a = 1]) =>
        `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`,
    )
    .join("")}</radialGradient>`;

// A pointed (lancet) arch window, centred on (cx, cy).
const lancetD = (cx, cy, w, h) => {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const top = cy - h / 2;
  const bot = cy + h / 2;
  const sh = top + w * 0.8;
  return `M${r1(x0)} ${r1(bot)}V${r1(sh)}Q${r1(x0)} ${r1(top + w * 0.28)} ${r1(cx)} ${r1(top)}Q${r1(x1)} ${r1(top + w * 0.28)} ${r1(x1)} ${r1(sh)}V${r1(bot)}Z`;
};

// A toothed gear outline with real spoke cut-outs (evenodd), centred on (cx, cy).
function gearD(cx, cy, R, teeth, spokes = 6) {
  const root = R * 0.86;
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    for (const [rad_, da] of [
      [root, -0.3],
      [R, -0.15],
      [R, 0.15],
      [root, 0.3],
    ]) {
      const ang = a + da * step;
      pts.push(`${r1(cx + Math.cos(ang) * rad_)} ${r1(cy + Math.sin(ang) * rad_)}`);
    }
  }
  let d = `M${pts.join("L")}Z`;
  const rin = R * 0.27;
  const rout = R * 0.7;
  const sstep = (Math.PI * 2) / spokes;
  const gap = sstep * 0.2;
  for (let i = 0; i < spokes; i++) {
    const a0 = i * sstep + gap;
    const a1 = (i + 1) * sstep - gap;
    const p = (rr, a) => `${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`;
    d += `M${p(rin, a0)}L${p(rout, a0)}A${r1(rout)} ${r1(rout)} 0 0 1 ${p(rout, a1)}L${p(rin, a1)}A${r1(rin)} ${r1(rin)} 0 0 0 ${p(rin, a0)}Z`;
  }
  return d;
}

const MASONRY = `<pattern id="blocks" width="48" height="28" patternUnits="userSpaceOnUse"><path d="M0 .5H48M0 14.5H48M0 0V14M24 14V28" fill="none" stroke="${C.night}" stroke-opacity=".3" stroke-width="1"/></pattern>`;
const rivets = (pts, r = 2.4, fill = C.brass, op = 0.85) =>
  pts
    .map(
      ([x, y]) =>
        `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" fill-opacity="${op}"/><circle cx="${r1(x - r * 0.3)}" cy="${r1(y - r * 0.3)}" r="${r * 0.4}" fill="${C.glow}" fill-opacity=".7"/>`,
    )
    .join("");
const rivetRow = (x0, x1, y, n, r) =>
  rivets(
    Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), y]),
    r,
  );

// Pointed spire with crockets.
function spire(cx, baseY, halfW, tipY, fill = "url(#stone)") {
  let s = `<path d="M${cx - halfW} ${baseY}L${cx} ${tipY}L${cx + halfW} ${baseY}Z" fill="${fill}"/>`;
  s += `<path d="M${cx} ${tipY}L${cx + halfW} ${baseY}H${cx + halfW * 0.3}Z" fill="${C.moon}" fill-opacity=".14"/>`;
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const y = tipY + (baseY - tipY) * t;
    const hw = halfW * t;
    s += `<path d="M${r1(cx - hw)} ${r1(y)}l-6 2l4 -9z M${r1(cx + hw)} ${r1(y)}l6 2l-4 -9z" fill="${C.teal}" stroke="${C.moon}" stroke-opacity=".25" stroke-width=".8"/>`;
  }
  s += `<circle cx="${cx}" cy="${tipY - 3}" r="4.5" fill="${C.brass}"/><circle cx="${cx - 1.4}" cy="${tipY - 4.4}" r="1.6" fill="${C.glow}"/>`;
  return s;
}

// ─────────────────────────────────────────────────────────────────────────────
// L0 sky (1600×900, opaque)
// ─────────────────────────────────────────────────────────────────────────────
{
  const r = rng(11);
  const defs = [
    lin("sky", [
      [0, C.night],
      [0.32, C.navy],
      [0.72, C.teal],
      [1, C.teal],
    ]),
    rad("moon", [[0, C.ghost], [0.7, C.moon], [1, C.moon]]),
    rad("halo", [[0, C.moon, 0.34], [0.5, C.moon, 0.1], [1, C.moon, 0]]),
    rad("horizon", [[0, C.amber, 0.2], [1, C.amber, 0]], 0.5, 0.5, 0.5),
    lin("cloud", [[0, C.moon, 0.2], [0.35, C.nightMid, 0.55], [1, C.nightMid, 0]]),
  ].join("\n");
  let b = `<rect width="1600" height="900" fill="url(#sky)"/>`;
  b += `<ellipse cx="1067" cy="610" rx="760" ry="240" fill="url(#horizon)"/>`;
  for (let i = 0; i < 70; i++) {
    const x = r() * 1600;
    const y = r() * 360;
    b += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(0.7 + r() * 1.1)}" fill="${C.moon}" fill-opacity="${r1(0.25 + r() * 0.5)}"/>`;
  }
  b += `<circle cx="330" cy="150" r="230" fill="url(#halo)"/>`;
  b += `<circle cx="330" cy="150" r="58" fill="url(#moon)"/>`;
  for (const [x, y, rr] of [
    [312, 138, 11],
    [346, 168, 8],
    [336, 128, 5],
    [310, 172, 6],
  ])
    b += `<circle cx="${x}" cy="${y}" r="${rr}" fill="${C.navy}" fill-opacity=".16"/>`;
  const rails = [
    [60, 250, 520, 28],
    [720, 190, 640, 24],
    [1180, 300, 480, 30],
    [200, 380, 700, 26],
    [900, 420, 520, 22],
  ];
  for (const [x, y, w, h] of rails)
    b += `<path d="M${x} ${y}Q${x + w * 0.2} ${y - h} ${x + w * 0.5} ${y - h * 0.5}T${x + w} ${y}Q${x + w * 0.6} ${y + h} ${x + w * 0.3} ${y + h * 0.6}T${x} ${y}Z" fill="url(#cloud)"/>`;
  // Distant gothic spires on the horizon.
  let sil = "";
  let x = -20;
  while (x < 1640) {
    const w = 26 + r() * 40;
    const h = 40 + r() * 90;
    const y0 = 520;
    sil += `M${r1(x)} ${y0}V${r1(y0 - h * 0.5)}L${r1(x + w / 2)} ${r1(y0 - h)}L${r1(x + w)} ${r1(y0 - h * 0.5)}V${y0}`;
    x += w + 6 + r() * 26;
  }
  b += `<path d="${sil}H1640V560H-20Z" fill="${C.nightMid}" fill-opacity=".72"/>`;
  for (let i = 0; i < 26; i++)
    b += `<rect x="${r1(r() * 1600)}" y="${r1(480 + r() * 36)}" width="2.4" height="4" fill="${C.amber}" fill-opacity="${r1(0.45 + r() * 0.4)}"/>`;
  write(
    "l0-sky.svg",
    svg(1600, 900, defs, b, ' preserveAspectRatio="xMidYMid slice"'),
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// L1 Grand Clockhouse (900×900, alpha)
// ─────────────────────────────────────────────────────────────────────────────
{
  const defs = [
    lin("stone", [[0, C.navy], [0.55, C.teal], [1, C.teal]], 0, 0, 1, 0),
    lin("shade", [[0, C.night, 0], [1, C.night, 0.6]]),
    lin("brassG", [[0, C.glow], [0.45, C.brass], [1, C.bronze]], 0, 0, 1, 1),
    lin("fade", [[0, C.teal, 0], [1, C.teal, 0.92]]),
    rad("face", [[0, C.nightMid], [1, C.night]], 0.5, 0.5, 0.5),
    MASONRY,
  ].join("\n");
  const body = [];
  const solid = [];
  const add = (d) => solid.push(`<path d="${d}"/>`);

  // Outer low towers.
  add("M20 900V470H110V900Z");
  add("M790 900V490H880V900Z");
  // Piers and the main halls.
  add("M100 900V560H160V900Z");
  add("M740 900V560H800V900Z");
  add("M150 900V540H750V900Z");
  add("M230 540V250H670V540Z");
  add("M230 250L450 170L670 250Z");
  add("M235 250V160H285V250Z");
  add("M615 250V160H665V250Z");

  // The silhouette: stone body with masonry and moonlit edge.
  body.push(`<g fill="url(#stone)">${solid.join("")}</g>`);
  body.push(
    `<g fill="url(#blocks)" opacity=".9">${solid.join("")}</g>`,
  );
  body.push(`<g fill="url(#shade)" opacity=".5">${solid.join("")}</g>`);

  // Roofs and spires.
  body.push(spire(65, 470, 55, 345));
  body.push(spire(835, 490, 55, 372));
  body.push(spire(450, 172, 36, 28));
  body.push(spire(260, 162, 28, 92));
  body.push(spire(640, 162, 28, 92));
  // Pier pinnacles.
  body.push(spire(130, 562, 30, 492));
  body.push(spire(770, 562, 30, 492));
  // Flying buttresses.
  for (const [x0, y0, x1, y1] of [
    [232, 400, 130, 562],
    [668, 400, 770, 562],
  ])
    body.push(
      `<path d="M${x0} ${y0}Q${(x0 + x1) / 2 + (x0 < 450 ? -40 : 40)} ${y0 - 30} ${x1} ${y1}" fill="none" stroke="url(#stone)" stroke-width="26"/><path d="M${x0} ${y0}Q${(x0 + x1) / 2 + (x0 < 450 ? -40 : 40)} ${y0 - 30} ${x1} ${y1}" fill="none" stroke="${C.moon}" stroke-opacity=".2" stroke-width="3" transform="translate(${x0 < 450 ? -9 : 9} -6)"/><path d="M${x0} ${y0 + 40}Q${(x0 + x1) / 2 + (x0 < 450 ? -20 : 20)} ${y0 + 36} ${x1} ${y1 + 8}" fill="none" stroke="${C.night}" stroke-opacity=".5" stroke-width="3"/>`,
    );
  // Cornices and string courses.
  for (const [x0, x1, y] of [
    [150, 750, 540],
    [230, 670, 250],
    [230, 670, 440],
    [20, 110, 470],
    [790, 880, 490],
  ])
    body.push(
      `<rect x="${x0 - 6}" y="${y - 8}" width="${x1 - x0 + 12}" height="14" fill="${C.bronze}" fill-opacity=".85"/><rect x="${x0 - 6}" y="${y - 8}" width="${x1 - x0 + 12}" height="3" fill="${C.glow}" fill-opacity=".45"/>`,
    );
  // Crenellations on tier B base cornice.
  for (let x = 236; x < 668; x += 26)
    body.push(
      `<rect x="${x}" y="${232}" width="14" height="16" fill="${C.teal}"/>`,
    );

  // Windows: dark openings with brass frames and tracery.
  for (const w of CLOCKHOUSE_WINDOWS) {
    const d = lancetD(w.lx, w.ly, w.w, w.h);
    body.push(
      `<path d="${d}" fill="${C.night}" fill-opacity=".9" stroke="${C.brass}" stroke-opacity=".8" stroke-width="3"/><path d="M${w.lx} ${w.ly - w.h / 2 + w.w * 0.7}V${w.ly + w.h / 2}M${w.lx - w.w / 2} ${w.ly + w.h * 0.1}H${w.lx + w.w / 2}" stroke="${C.brass}" stroke-opacity=".6" stroke-width="2" fill="none"/><path d="M${w.lx - w.w / 2 - 4} ${w.ly + w.h / 2 + 4}H${w.lx + w.w / 2 + 4}" stroke="${C.bronze}" stroke-width="5"/>`,
    );
  }
  // The great door frame (arch over the central opening).
  body.push(
    `<path d="${lancetD(450, 740, 96, 166)}" fill="none" stroke="${C.bronze}" stroke-width="6"/><path d="M450 670V815" stroke="${C.night}" stroke-opacity=".7" stroke-width="3"/>`,
  );

  // The dark clock face: brass ring, dark dial, hour bars, stopped hands.
  const { lx: cx, ly: cy, r } = CLOCK_FACE;
  body.push(`<circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="${C.bronze}"/>`);
  body.push(`<circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="url(#brassG)"/>`);
  body.push(`<circle cx="${cx}" cy="${cy}" r="${r - 6}" fill="url(#face)"/>`);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const big = i % 3 === 0;
    const r0 = r - (big ? 28 : 22);
    const r2 = r - 12;
    body.push(
      `<path d="M${r1(cx + Math.sin(a) * r0)} ${r1(cy - Math.cos(a) * r0)}L${r1(cx + Math.sin(a) * r2)} ${r1(cy - Math.cos(a) * r2)}" stroke="${C.brass}" stroke-opacity=".75" stroke-width="${big ? 7 : 4}" stroke-linecap="round"/>`,
    );
  }
  // Hands stopped at ten past ten.
  body.push(
    `<path d="M${cx} ${cy}L${r1(cx - 52)} ${r1(cy - 30)}" stroke="${C.brass}" stroke-opacity=".8" stroke-width="7" stroke-linecap="round"/><path d="M${cx} ${cy}L${r1(cx + 70)} ${r1(cy - 46)}" stroke="${C.brass}" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="9" fill="${C.bronze}" stroke="${C.glow}" stroke-opacity=".5" stroke-width="2"/>`,
  );
  // A fine ring of rivets around the clock.
  body.push(
    rivets(
      Array.from({ length: 24 }, (_, i) => [
        cx + Math.sin((i * Math.PI) / 12) * (r + 10),
        cy - Math.cos((i * Math.PI) / 12) * (r + 10),
      ]),
      2,
    ),
  );
  // The rose window opening and its tracery.
  {
    const { lx, ly, r: rr } = ROSE_WINDOW;
    body.push(
      `<circle cx="${lx}" cy="${ly}" r="${rr + 5}" fill="${C.bronze}"/><circle cx="${lx}" cy="${ly}" r="${rr}" fill="${C.night}" fill-opacity=".92"/>`,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      body.push(
        `<path d="M${lx} ${ly}L${r1(lx + Math.cos(a) * rr)} ${r1(ly + Math.sin(a) * rr)}" stroke="${C.brass}" stroke-opacity=".7" stroke-width="2"/>`,
      );
    }
    body.push(
      `<circle cx="${lx}" cy="${ly}" r="${rr * 0.5}" fill="none" stroke="${C.brass}" stroke-opacity=".7" stroke-width="2"/>`,
    );
  }
  // Small gable oculus and finials.
  body.push(
    `<circle cx="450" cy="224" r="14" fill="${C.night}" fill-opacity=".9" stroke="${C.brass}" stroke-width="3"/>`,
  );
  // Narrow slit windows on the outer towers.
  for (const [x, y] of [
    [65, 560],
    [65, 680],
    [835, 580],
    [835, 700],
  ])
    body.push(
      `<path d="${lancetD(x, y, 26, 76)}" fill="${C.night}" fill-opacity=".88" stroke="${C.brass}" stroke-opacity=".7" stroke-width="2.4"/>`,
    );
  // Moonlit right edges.
  for (const [x, y0, y1] of [
    [670, 250, 540],
    [750, 540, 900],
    [880, 490, 900],
    [110, 470, 900],
    [800, 560, 900],
  ])
    body.push(
      `<path d="M${x} ${y0}V${y1}" stroke="${C.moon}" stroke-opacity=".34" stroke-width="3"/>`,
    );
  // Rivet bands.
  body.push(rivetRow(160, 740, 549, 22, 2.2));
  body.push(rivetRow(240, 660, 259, 16, 2.2));
  // Base fade into the valley mist (alpha).
  body.push(`<rect x="0" y="740" width="900" height="160" fill="url(#fade)"/>`);
  write("l1-clockhouse.svg", svg(900, 900, defs, body.join("\n")));
}

// ─────────────────────────────────────────────────────────────────────────────
// L2 far valley (1600×700, alpha). Local y = artboard y − 200.
// ─────────────────────────────────────────────────────────────────────────────
{
  const defs = [
    lin("wall", [[0, C.navy], [0.7, C.teal], [1, C.teal]], 0, 0, 1, 1),
    lin("wallR", [[0, C.teal], [1, C.navy]], 0, 0, 1, 1),
    lin("fade", [[0, C.teal, 0], [1, C.teal, 0.9]]),
    lin("tank", [[0, C.bronze], [0.5, C.brass], [1, C.bronze]], 0, 0, 1, 0),
    MASONRY,
  ].join("\n");
  const b = [];
  const left =
    "M0 700V150L110 112L230 150L330 240L440 340L540 460L620 600L670 700Z";
  const right =
    "M1600 700V70L1480 90L1360 150L1250 250L1150 380L1070 520L1010 640L980 700Z";
  b.push(`<path d="${left}" fill="url(#wall)"/><path d="${left}" fill="url(#blocks)"/>`);
  b.push(`<path d="${right}" fill="url(#wallR)"/><path d="${right}" fill="url(#blocks)"/>`);
  // Moonlit crests.
  b.push(
    `<path d="M0 150L110 112L230 150L330 240L440 340" fill="none" stroke="${C.moon}" stroke-opacity=".3" stroke-width="3"/><path d="M1600 70L1480 90L1360 150L1250 250" fill="none" stroke="${C.moon}" stroke-opacity=".28" stroke-width="3"/>`,
  );
  // Carved pointed arches in the walls.
  for (const [x, y] of [
    [60, 230], [150, 250], [240, 285], [330, 335],
    [60, 340], [150, 360], [240, 395],
    [1540, 170], [1450, 190], [1360, 235], [1270, 300],
    [1540, 290], [1450, 310], [1360, 355],
  ]) {
    b.push(
      `<path d="${lancetD(x, y, 46, 96)}" fill="${C.night}" fill-opacity=".8" stroke="${C.brass}" stroke-opacity=".6" stroke-width="3"/>`,
    );
  }
  // Stacked machinery: boiler tanks and platforms along the walls.
  const tank = (x, y, w, h) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#tank)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`;
    for (let i = 1; i < 4; i++)
      s += `<rect x="${x + (w * i) / 4 - 3}" y="${y}" width="6" height="${h}" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".4"/>`;
    s += `<ellipse cx="${x + w * 0.3}" cy="${y + h * 0.28}" rx="${w * 0.2}" ry="${h * 0.1}" fill="${C.glow}" fill-opacity=".3"/>`;
    s += rivetRow(x + 14, x + w - 14, y + h - 7, 8, 1.8);
    return s;
  };
  b.push(tank(30, 420, 170, 60));
  b.push(tank(70, 500, 130, 50));
  b.push(tank(1400, 440, 180, 64));
  b.push(tank(1450, 520, 130, 52));
  // Stone and iron catwalk beams.
  for (const [x0, x1, y] of [
    [200, 380, 470],
    [1190, 1400, 480],
  ])
    b.push(
      `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="12" fill="${C.bronze}"/><path d="M${x0} ${y + 12}L${x0 + 20} ${y + 44}M${x1} ${y + 12}L${x1 - 20} ${y + 44}" stroke="${C.bronze}" stroke-width="5"/>${rivetRow(x0 + 8, x1 - 8, y + 5, Math.round((x1 - x0) / 22), 1.6)}`,
    );
  // The waterfall housing: a stone chute with a pointed arch (centre x 430, art y 360 to 640).
  {
    const x = 430;
    b.push(
      `<path d="M${x - 78} 520V270Q${x - 78} 200 ${x} 150Q${x + 78} 200 ${x + 78} 270V520Z" fill="url(#wall)" stroke="${C.brass}" stroke-opacity=".5" stroke-width="4"/><path d="M${x - 78} 520V270Q${x - 78} 200 ${x} 150Q${x + 78} 200 ${x + 78} 270V520Z" fill="url(#blocks)"/>`,
    );
    b.push(
      `<path d="M${x - 52} 520V280Q${x - 52} 232 ${x} 200Q${x + 52} 232 ${x + 52} 280V520Z" fill="${C.night}" fill-opacity=".72"/>`,
    );
    b.push(
      `<rect x="${x - 94}" y="500" width="188" height="26" fill="${C.bronze}"/><rect x="${x - 94}" y="500" width="188" height="4" fill="${C.glow}" fill-opacity=".4"/>${rivetRow(x - 84, x + 84, 514, 10, 2)}`,
    );
    b.push(
      `<ellipse cx="${x}" cy="530" rx="110" ry="16" fill="${C.teal}" stroke="${C.mist}" stroke-opacity=".3" stroke-width="2"/>`,
    );
    b.push(spire(x, 156, 22, 96));
  }
  // Soft valley mist (alpha fade at the base).
  b.push(`<rect x="0" y="560" width="1600" height="140" fill="url(#fade)"/>`);
  write("l2-far-valley.svg", svg(1600, 700, defs, b.join("\n")));
}

// ─────────────────────────────────────────────────────────────────────────────
// L3 mid valley (1600×600, alpha). Local y = artboard y − 300.
// ─────────────────────────────────────────────────────────────────────────────
{
  const defs = [
    lin("roof", [[0, C.nightMid], [1, C.navy]], 0, 0, 1, 1),
    lin("house", [[0, C.navy], [1, C.teal]], 0, 0, 1, 0),
    lin("viaduct", [[0, C.teal], [1, C.navy]], 0, 0, 0, 1),
    lin("pipe", [[0, C.copper], [0.4, C.amberLight, 0.55], [1, C.bronze]]),
    lin("fade", [[0, C.teal, 0], [1, C.teal, 0.85]]),
    MASONRY,
  ].join("\n");
  const b = [];
  // The viaduct: deck, pointed arches, piers.
  const vy = 330;
  b.push(
    `<rect x="0" y="${vy}" width="1600" height="270" fill="url(#viaduct)"/><rect x="0" y="${vy}" width="1600" height="270" fill="url(#blocks)"/>`,
  );
  for (let x = 40; x < 1600; x += 160)
    b.push(
      `<path d="${lancetD(x + 40, vy + 150, 110, 230)}" fill="${C.night}" fill-opacity=".72" stroke="${C.brass}" stroke-opacity=".35" stroke-width="3"/>`,
    );
  b.push(
    `<rect x="0" y="${vy - 16}" width="1600" height="20" fill="${C.bronze}" fill-opacity=".9"/><rect x="0" y="${vy - 16}" width="1600" height="4" fill="${C.glow}" fill-opacity=".4"/>${rivetRow(10, 1590, vy - 6, 60, 1.8)}`,
  );
  for (let x = 0; x < 1600; x += 40)
    b.push(
      `<rect x="${x + 14}" y="${vy - 44}" width="6" height="30" fill="${C.bronze}" fill-opacity=".8"/>`,
    );
  b.push(
    `<rect x="0" y="${vy - 50}" width="1600" height="7" fill="${C.bronze}" fill-opacity=".85"/>`,
  );
  // Copper pipe runs along the viaduct.
  b.push(
    `<path d="M0 ${vy + 38}H1600" stroke="url(#pipe)" stroke-width="12"/><path d="M0 ${vy + 34}H1600" stroke="${C.glow}" stroke-opacity=".3" stroke-width="2"/>`,
  );
  for (let x = 90; x < 1600; x += 220)
    b.push(
      `<rect x="${x}" y="${vy + 30}" width="14" height="28" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".4"/>`,
    );
  // Workshops.
  const house = (x, y, w, h, roofH, windows) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#house)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#blocks)" opacity=".6"/>`;
    s += `<path d="M${x - 8} ${y}L${x + w / 2} ${y - roofH}L${x + w + 8} ${y}Z" fill="url(#roof)" stroke="${C.moon}" stroke-opacity=".25" stroke-width="2"/>`;
    s += `<path d="M${x + w / 2} ${y - roofH}L${x + w + 8} ${y}H${x + w * 0.6}Z" fill="${C.moon}" fill-opacity=".1"/>`;
    for (const [wx, wy] of windows)
      s += `<path d="${lancetD(x + wx, y + wy, 20, 38)}" fill="${C.night}" fill-opacity=".9" stroke="${C.brass}" stroke-opacity=".7" stroke-width="2"/>`;
    s += `<rect x="${x + w - 24}" y="${y - roofH * 0.7}" width="14" height="${roofH * 0.5}" fill="${C.navy}" stroke="${C.bronze}" stroke-width="2"/>`;
    return s;
  };
  for (const [x, y, w, h, rh] of [
    [40, 196, 110, 128, 56],
    [170, 220, 90, 104, 48],
    [280, 190, 120, 134, 60],
    [1200, 200, 120, 124, 58],
    [1340, 176, 100, 148, 64],
    [1460, 214, 100, 110, 50],
  ])
    b.push(
      house(x, y, w, h, rh, [
        [w * 0.3, h * 0.45],
        [w * 0.7, h * 0.45],
      ]),
    );
  // Smokestacks.
  for (const [x, y, h] of [
    [430, 150, 180],
    [1170, 140, 190],
  ])
    b.push(
      `<path d="M${x - 16} ${y + h}L${x - 10} ${y}H${x + 10}L${x + 16} ${y + h}Z" fill="${C.navy}" stroke="${C.bronze}" stroke-width="3"/><rect x="${x - 14}" y="${y - 8}" width="28" height="12" fill="${C.bronze}"/>${rivetRow(x - 11, x + 11, y + 40, 3, 1.6)}`,
    );
  // Platform tracks: a diagonal rail with sleepers (empty at level 0).
  const track = (x0, y0, x1, y1) => {
    let s = `<path d="M${x0} ${y0}L${x1} ${y1}M${x0} ${y0 + 8}L${x1} ${y1 + 8}" stroke="${C.bronze}" stroke-width="4"/>`;
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      s += `<path d="M${r1(x)} ${r1(y - 3)}V${r1(y + 11)}" stroke="${C.bronze}" stroke-opacity=".75" stroke-width="3"/>`;
    }
    return s;
  };
  b.push(track(440, 336, 780, 262));
  b.push(track(1010, 262, 1190, 300));
  // Arched gateway.
  b.push(
    `<path d="${lancetD(800, 270, 100, 130)}" fill="${C.night}" fill-opacity=".75" stroke="${C.brass}" stroke-opacity=".6" stroke-width="4"/>`,
  );
  b.push(`<rect x="0" y="470" width="1600" height="130" fill="url(#fade)"/>`);
  write("l3-mid-valley.svg", svg(1600, 600, defs, b.join("\n")));
}

// ─────────────────────────────────────────────────────────────────────────────
// L4 ledge (1000×500, alpha). Local = artboard − (300, 270).
// ─────────────────────────────────────────────────────────────────────────────
{
  const defs = [
    lin("ledge", [[0, C.teal], [1, C.navy]], 0, 0, 0, 1),
    lin("top", [[0, C.moon, 0.38], [1, C.moon, 0.1]]),
    lin("cab", [[0, C.brass], [0.4, C.bronze], [1, C.bronze]], 0, 0, 1, 1),
    lin("cabDark", [[0, C.night, 0.5], [1, C.night, 0.1]], 0, 0, 1, 0),
    lin("pillar", [[0, C.bronze], [0.45, C.brass], [1, C.bronze]], 0, 0, 1, 0),
    MASONRY,
  ].join("\n");
  const b = [];
  // Ledge body with a lit top surface and arched underside.
  b.push(
    `<path d="M0 420H1000V500H0Z" fill="url(#ledge)"/><path d="M0 420H1000V500H0Z" fill="url(#blocks)"/><path d="M-4 420H1004L1000 438H4Z" fill="url(#top)"/><rect x="0" y="418" width="1000" height="4" fill="${C.moon}" fill-opacity=".4"/>`,
  );
  for (let x = 60; x < 1000; x += 160)
    b.push(
      `<path d="${lancetD(x, 470, 70, 60)}" fill="${C.night}" fill-opacity=".55" stroke="${C.brass}" stroke-opacity=".3" stroke-width="2"/>`,
    );
  // Balustrade along the front edge.
  b.push(
    `<rect x="0" y="448" width="1000" height="10" fill="${C.bronze}"/><rect x="0" y="448" width="1000" height="3" fill="${C.glow}" fill-opacity=".45"/>`,
  );
  for (let x = 8; x < 1000; x += 28)
    b.push(
      `<path d="M${x} 458H${x + 12}L${x + 9} 468L${x + 12} 480L${x + 9} 488H${x + 12}V492H${x}V488H${x + 3}L${x} 480L${x + 3} 468Z" fill="${C.bronze}" fill-opacity=".92" stroke="${C.night}" stroke-opacity=".4" stroke-width="1"/>`,
    );
  b.push(`<rect x="0" y="490" width="1000" height="8" fill="${C.bronze}"/>`);
  // The stopped machine (art 590 to 770, y 520 to 690): local x 290 to 470, y 250 to 420.
  {
    const x = 290;
    const y = 250;
    const w = 180;
    const h = 170;
    b.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#cab)" stroke="${C.night}" stroke-opacity=".55" stroke-width="3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#cabDark)"/>`,
    );
    b.push(
      `<rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="5" fill="none" stroke="${C.glow}" stroke-opacity=".28" stroke-width="2"/>`,
    );
    b.push(rivetRow(x + 16, x + w - 16, y + 16, 9, 2.6) + rivetRow(x + 16, x + w - 16, y + h - 16, 9, 2.6));
    // Exhaust pipes on top.
    for (const px of [x + 30, x + 80])
      b.push(
        `<rect x="${px}" y="${y - 40}" width="26" height="44" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><rect x="${px - 4}" y="${y - 46}" width="34" height="10" fill="${C.brass}"/>${rivetRow(px + 4, px + 22, y - 18, 3, 1.6)}`,
      );
    // Gauge.
    b.push(
      `<circle cx="${x + 148}" cy="${y + 52}" r="22" fill="${C.night}" stroke="${C.brass}" stroke-width="4"/><path d="M${x + 148} ${y + 52}L${x + 138} ${y + 40}" stroke="${C.brass}" stroke-width="3" stroke-linecap="round"/>`,
    );
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.8 + i * 0.23);
      b.push(
        `<path d="M${r1(x + 148 + Math.cos(a) * 15)} ${r1(y + 52 + Math.sin(a) * 15)}L${r1(x + 148 + Math.cos(a) * 19)} ${r1(y + 52 + Math.sin(a) * 19)}" stroke="${C.brass}" stroke-opacity=".7" stroke-width="2"/>`,
      );
    }
    // The dark lamp (lights when the machine runs).
    b.push(
      `<circle cx="${x + 34}" cy="${y + 52}" r="14" fill="${C.night}" stroke="${C.brass}" stroke-width="4"/><circle cx="${x + 34}" cy="${y + 52}" r="8" fill="${C.nightMid}"/>`,
    );
    // The row of five empty sockets (the gears go here).
    b.push(
      `<rect x="${x + 16}" y="${y + 92}" width="${w - 32}" height="54" rx="27" fill="${C.night}" fill-opacity=".6" stroke="${C.bronze}" stroke-width="3"/>`,
    );
    for (let i = 0; i < 5; i++) {
      const sx = x + 44 + i * 23;
      b.push(
        `<circle cx="${sx}" cy="${y + 119}" r="10" fill="${C.night}" stroke="${C.brass}" stroke-opacity=".85" stroke-width="3"/><circle cx="${sx}" cy="${y + 119}" r="3" fill="${C.bronze}"/>`,
      );
    }
    // Feet.
    b.push(
      `<rect x="${x - 6}" y="${y + h - 4}" width="${w + 12}" height="10" fill="${C.bronze}"/>`,
    );
  }
  // The scale's pillar and plate (art 800 centre: local 500).
  b.push(
    `<rect x="484" y="190" width="32" height="232" fill="url(#pillar)" stroke="${C.night}" stroke-opacity=".45" stroke-width="2"/><rect x="480" y="268" width="40" height="10" fill="${C.bronze}"/><rect x="480" y="340" width="40" height="10" fill="${C.bronze}"/>${rivetRow(488, 512, 273, 3, 1.6)}${rivetRow(488, 512, 345, 3, 1.6)}`,
  );
  b.push(
    `<path d="M412 190H588L572 172H428Z" fill="url(#cab)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><rect x="412" y="190" width="176" height="14" fill="${C.bronze}"/><rect x="412" y="190" width="176" height="3" fill="${C.glow}" fill-opacity=".5"/>${rivetRow(424, 576, 197, 9, 2)}`,
  );
  b.push(
    `<path d="M484 400L452 420H548L516 400Z" fill="${C.bronze}"/><path d="M484 214L452 234M516 214L548 234" stroke="${C.bronze}" stroke-width="6"/>`,
  );
  // Right: a small stone niche.
  b.push(
    `<path d="${lancetD(800, 340, 130, 170)}" fill="${C.night}" fill-opacity=".55" stroke="${C.brass}" stroke-opacity=".6" stroke-width="5"/>`,
  );
  b.push(
    `<path d="${lancetD(800, 340, 90, 130)}" fill="none" stroke="${C.brass}" stroke-opacity=".4" stroke-width="3"/>`,
  );
  b.push(
    `<rect x="740" y="400" width="120" height="20" fill="${C.bronze}"/>${rivetRow(750, 850, 410, 7, 1.8)}`,
  );
  write("l4-ledge.svg", svg(1000, 500, defs, b.join("\n")));
}

// ─────────────────────────────────────────────────────────────────────────────
// L5 bridge (1600×450, alpha). Local y = artboard y − 400.
// ─────────────────────────────────────────────────────────────────────────────
{
  const defs = [
    lin("deck", [[0, C.brass], [0.3, C.bronze], [1, C.bronze]]),
    lin("under", [[0, C.navy], [1, C.teal]]),
    lin("tower", [[0, C.navy], [0.6, C.teal], [1, C.teal]], 0, 0, 1, 0),
    lin("cable", [[0, C.brass], [1, C.bronze]], 0, 0, 1, 0),
    lin("fade", [[0, C.teal, 0], [1, C.teal, 0.85]]),
    MASONRY,
  ].join("\n");
  const b = [];
  // Right span: deck rises gently to the right tower and beyond.
  const deckY = (x) => 212 - Math.max(0, x - 990) * 0.035;
  const ptsTop = [];
  const ptsBot = [];
  for (let x = 990; x <= 1600; x += 10) {
    ptsTop.push(`${x} ${r1(deckY(x))}`);
    ptsBot.push(`${x} ${r1(deckY(x) + 30)}`);
  }
  b.push(
    `<path d="M${ptsTop.join("L")}L${ptsBot.reverse().join("L")}Z" fill="url(#deck)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`,
  );
  // Under-truss pointed arches.
  for (let x = 990; x < 1560; x += 100) {
    const y = deckY(x + 50) + 30;
    b.push(
      `<path d="M${x} ${r1(deckY(x) + 30)}Q${x + 50} ${r1(y + 70)} ${x + 100} ${r1(deckY(x + 100) + 30)}" fill="none" stroke="${C.bronze}" stroke-width="7"/><path d="M${x} ${r1(deckY(x) + 30)}Q${x + 50} ${r1(y + 70)} ${x + 100} ${r1(deckY(x + 100) + 30)}" fill="none" stroke="${C.glow}" stroke-opacity=".28" stroke-width="2" transform="translate(0 -3)"/>`,
    );
  }
  // Piers.
  for (const x of [1160, 1330, 1520])
    b.push(
      `<rect x="${x - 16}" y="${r1(deckY(x) + 30)}" width="32" height="${450 - r1(deckY(x) + 30)}" fill="url(#under)"/><rect x="${x - 16}" y="${r1(deckY(x) + 30)}" width="32" height="${450 - r1(deckY(x) + 30)}" fill="url(#blocks)"/>`,
    );
  // The right tower (art x 1410 to 1470) with a pointed gate and spire.
  b.push(
    `<rect x="1400" y="40" width="80" height="260" fill="url(#tower)"/><rect x="1400" y="40" width="80" height="260" fill="url(#blocks)"/><path d="${lancetD(1440, 190, 44, 120)}" fill="${C.night}" fill-opacity=".85" stroke="${C.brass}" stroke-opacity=".8" stroke-width="4"/><rect x="1394" y="36" width="92" height="12" fill="${C.bronze}"/>`,
  );
  b.push(spire(1440, 36, 36, -70).replace('fill="url(#stone)"', 'fill="url(#tower)"'));
  // Suspension cables and suspenders.
  b.push(
    `<path d="M1440 70Q1300 150 1100 198" fill="none" stroke="url(#cable)" stroke-width="5"/><path d="M1440 70Q1520 110 1600 160" fill="none" stroke="url(#cable)" stroke-width="5"/>`,
  );
  for (let x = 1120; x < 1420; x += 38) {
    const t = (x - 1100) / 340;
    const cy = 198 - 128 * (1 - (1 - t) * (1 - t)) - 8;
    b.push(
      `<path d="M${x} ${r1(cy)}V${r1(deckY(x))}" stroke="${C.bronze}" stroke-width="2.4"/>`,
    );
  }
  // Railing posts on the right span.
  for (let x = 1000; x < 1600; x += 50)
    b.push(
      `<rect x="${x}" y="${r1(deckY(x) - 44)}" width="5" height="44" fill="${C.bronze}"/><circle cx="${x + 2.5}" cy="${r1(deckY(x) - 46)}" r="4" fill="${C.brass}"/>`,
    );
  b.push(
    `<path d="M1000 ${r1(deckY(1000) - 40)}L1600 ${r1(deckY(1600) - 40)}" stroke="${C.bronze}" stroke-width="5"/>`,
  );
  // Broken left stub attached to the ledge pillar side.
  b.push(
    `<path d="M780 212H870L866 242H780Z" fill="url(#deck)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><path d="M866 212L874 230L868 242" fill="${C.night}"/>`,
  );
  for (let x = 782; x < 868; x += 12)
    b.push(
      `<path d="M${x} 212V242" stroke="${C.night}" stroke-opacity=".35" stroke-width="1.5"/>`,
    );
  b.push(
    `<path d="M870 238Q874 270 862 300M994 238Q990 268 1000 296" fill="none" stroke="${C.bronze}" stroke-width="3" stroke-dasharray="7 3"/>`,
  );
  for (let x = 782; x < 870; x += 30)
    b.push(
      `<rect x="${x}" y="168" width="5" height="44" fill="${C.bronze}"/>`,
    );
  b.push(`<path d="M780 170H868" stroke="${C.bronze}" stroke-width="5"/>`);
  // Foreground gear-cluster housings.
  const housing = (cx, cy, R) => {
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.night}" fill-opacity=".5" stroke="${C.bronze}" stroke-width="12"/><circle cx="${cx}" cy="${cy}" r="${R + 8}" fill="none" stroke="${C.glow}" stroke-opacity=".25" stroke-width="2"/>`;
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      s += rivets([[cx + Math.cos(a) * R, cy + Math.sin(a) * R]], 3.4);
    }
    s += `<path d="M${cx - R - 30} ${cy + R + 30}L${cx - R * 0.6} ${cy + R * 0.7}M${cx + R + 30} ${cy + R + 30}L${cx + R * 0.6} ${cy + R * 0.7}" stroke="${C.bronze}" stroke-width="12"/>`;
    return s;
  };
  b.push(housing(120, 380, 150));
  b.push(housing(1500, 390, 128));
  // A short foreground span at the left edge.
  b.push(
    `<path d="M0 290H250L246 318H0Z" fill="url(#deck)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`,
  );
  b.push(`<rect x="0" y="420" width="1600" height="30" fill="url(#fade)"/>`);
  write("l5-bridge.svg", svg(1600, 450, defs, b.join("\n")));
}

// ─────────────────────────────────────────────────────────────────────────────
// L6 rails (1600×220, vector). Local y = artboard y − 680.
// ─────────────────────────────────────────────────────────────────────────────
{
  const defs = [
    lin("bar", [[0, C.brass], [0.2, C.bronze], [1, C.nightMid]]),
    lin("cyl", [[0, C.bronze], [0.35, C.brass], [1, C.bronze]], 0, 0, 1, 0),
  ].join("\n");
  const b = [];
  b.push(
    `<rect x="0" y="166" width="1600" height="54" fill="url(#bar)"/><rect x="0" y="166" width="1600" height="4" fill="${C.glow}" fill-opacity=".5"/>${rivetRow(14, 1586, 188, 72, 2.4)}`,
  );
  b.push(
    `<rect x="0" y="146" width="1600" height="8" fill="${C.bronze}" fill-opacity=".9"/>`,
  );
  for (let x = 60; x < 1600; x += 120)
    b.push(
      `<rect x="${x}" y="146" width="8" height="22" fill="${C.bronze}"/>`,
    );
  for (const x of [20, 1430]) {
    b.push(
      `<rect x="${x}" y="90" width="150" height="130" rx="6" fill="url(#cyl)" stroke="${C.night}" stroke-opacity=".5" stroke-width="3"/>`,
    );
    for (const yy of [110, 150])
      b.push(
        `<rect x="${x - 6}" y="${yy}" width="162" height="12" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".4"/>`,
      );
    b.push(rivetRow(x + 14, x + 136, 100, 6, 2.4));
    b.push(
      `<rect x="${x + 62}" y="40" width="26" height="56" fill="${C.brass}" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><rect x="${x + 54}" y="30" width="42" height="14" rx="4" fill="${C.bronze}"/>`,
    );
  }
  // Steam vents: small grilles.
  for (const x of [330, 760, 1180])
    b.push(
      `<rect x="${x}" y="126" width="46" height="24" rx="4" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 8 + i * 10} 130V146" stroke="${C.night}" stroke-opacity=".7" stroke-width="3"/>`).join("")}`,
    );
  write("l6-rails.svg", svg(1600, 220, defs, b.join("\n")));
}

// ─────────────────────────────────────────────────────────────────────────────
// L7 vignette (1600×900, vector)
// ─────────────────────────────────────────────────────────────────────────────
write(
  "l7-vignette.svg",
  svg(
    1600,
    900,
    [
      rad("v", [[0.5, C.night, 0], [1, C.night, 0.78]], 0.5, 0.45, 0.78),
      rad("glow", [[0, C.amber, 0.26], [1, C.amber, 0]], 0.5, 1, 0.55),
    ].join("\n"),
    `<rect width="1600" height="900" fill="url(#glow)"/><rect width="1600" height="900" fill="url(#v)"/>`,
    ' preserveAspectRatio="xMidYMid slice"',
  ),
);

// ─────────────────────────────────────────────────────────────────────────────
// Sprites
// ─────────────────────────────────────────────────────────────────────────────
const sprite = (name, w, h, defs, body, extra = "") =>
  write(`sprites/${name}.svg`, svg(w, h, defs, body, extra));

// Gear (400×400): real spoke cut-outs, hub, rim highlight, rivets.
{
  const R = 190;
  const d = gearD(200, 200, R, 28, 8);
  const defs = [
    lin("g", [[0, C.glow], [0.35, C.brass], [1, C.bronze]], 0, 0, 1, 1),
    lin("h", [[0, C.brass], [1, C.bronze]], 0, 0, 1, 1),
  ].join("\n");
  let b = `<path d="${d}" fill="url(#g)" fill-rule="evenodd" stroke="${C.night}" stroke-opacity=".6" stroke-width="3"/>`;
  b += `<circle cx="200" cy="200" r="${R * 0.74}" fill="none" stroke="${C.night}" stroke-opacity=".35" stroke-width="3"/>`;
  b += `<circle cx="200" cy="200" r="${R * 0.78}" fill="none" stroke="${C.glow}" stroke-opacity=".35" stroke-width="2"/>`;
  b += `<circle cx="200" cy="200" r="${R * 0.28}" fill="url(#h)" stroke="${C.night}" stroke-opacity=".6" stroke-width="3"/>`;
  b += `<circle cx="200" cy="200" r="${R * 0.12}" fill="${C.night}" fill-opacity=".85"/><circle cx="200" cy="200" r="${R * 0.12}" fill="none" stroke="${C.brass}" stroke-width="3"/>`;
  b += rivets(
    Array.from({ length: 16 }, (_, i) => [
      200 + Math.cos((i * Math.PI) / 8) * R * 0.64,
      200 + Math.sin((i * Math.PI) / 8) * R * 0.64,
    ]),
    3.4,
  );
  b += `<path d="M${r1(200 + Math.cos(3.5) * R * 0.95)} ${r1(200 + Math.sin(3.5) * R * 0.95)}A${R * 0.95} ${R * 0.95} 0 0 1 ${r1(200 + Math.cos(4.8) * R * 0.95)} ${r1(200 + Math.sin(4.8) * R * 0.95)}" fill="none" stroke="${C.glow}" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`;
  sprite("gear", 400, 400, defs, b);
}

// Window glow (80×200): the opening plus a soft halo. Stretches with the window.
{
  const defs = [
    rad("w", [[0, C.glow], [0.55, C.amberLight], [1, C.amber]], 0.5, 0.62, 0.7),
    rad("hl", [[0, C.amber, 0.5], [1, C.amber, 0]], 0.5, 0.5, 0.5),
  ].join("\n");
  const open = lancetD(40, 100, 44, 150);
  const b = `<ellipse cx="40" cy="100" rx="40" ry="100" fill="url(#hl)"/><path d="${open}" fill="url(#w)"/><path d="M40 30V175M18 120H62" stroke="${C.bronze}" stroke-opacity=".85" stroke-width="2.4" fill="none"/><path d="${open}" fill="none" stroke="${C.brass}" stroke-width="3"/>`;
  sprite("window-glow", 80, 200, defs, b, ' preserveAspectRatio="none"');
}

// Lit clock face (244×244), the same circle as the dark one in L1.
{
  const r = CLOCK_FACE.r;
  const c = 122;
  const defs = [
    rad("lf", [[0, C.glow], [0.7, C.amberLight], [1, C.amber]], 0.5, 0.5, 0.5),
    rad("rim", [[0.8, C.amber, 0.5], [1, C.amber, 0]], 0.5, 0.5, 0.5),
  ].join("\n");
  let b = `<circle cx="${c}" cy="${c}" r="${c}" fill="url(#rim)"/><circle cx="${c}" cy="${c}" r="${r - 6}" fill="url(#lf)"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const big = i % 3 === 0;
    const r0 = r - (big ? 28 : 22);
    const r2 = r - 12;
    b += `<path d="M${r1(c + Math.sin(a) * r0)} ${r1(c - Math.cos(a) * r0)}L${r1(c + Math.sin(a) * r2)} ${r1(c - Math.cos(a) * r2)}" stroke="${C.bronze}" stroke-width="${big ? 7 : 4}" stroke-linecap="round"/>`;
  }
  b += `<path d="M${c} ${c}L${c - 52} ${c - 30}" stroke="${C.bronze}" stroke-width="7" stroke-linecap="round"/><path d="M${c} ${c}L${c + 70} ${c - 46}" stroke="${C.bronze}" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${c}" r="9" fill="${C.bronze}"/>`;
  sprite("clock-face-lit", 244, 244, defs, b);
}

// Stained-glass rose window (74×74).
{
  const c = 37;
  const cols = [C.amber, C.wine, C.teal, C.rose, C.amberLight, C.navy, C.copper, C.glow];
  const defs = rad("sg", [[0, C.glow, 0.8], [1, C.amber, 0]], 0.5, 0.5, 0.5);
  let b = "";
  for (let i = 0; i < 8; i++) {
    const a0 = (i * Math.PI) / 4;
    const a1 = ((i + 1) * Math.PI) / 4;
    b += `<path d="M${c} ${c}L${r1(c + Math.cos(a0) * 33)} ${r1(c + Math.sin(a0) * 33)}A33 33 0 0 1 ${r1(c + Math.cos(a1) * 33)} ${r1(c + Math.sin(a1) * 33)}Z" fill="${cols[i]}" fill-opacity=".9" stroke="${C.night}" stroke-width="1.8"/>`;
  }
  b += `<circle cx="${c}" cy="${c}" r="15" fill="none" stroke="${C.night}" stroke-width="2"/><circle cx="${c}" cy="${c}" r="6" fill="${C.glow}"/><circle cx="${c}" cy="${c}" r="33" fill="url(#sg)"/>`;
  sprite("stained-glass", 74, 74, defs, b);
}

// Waterfall bands (110×320): translucent bands, still at level 0.
{
  const defs = [
    lin("wf", [[0, C.ghost, 0.55], [0.5, C.mist, 0.4], [1, C.mist, 0.2]]),
    rad("pool", [[0, C.ghost, 0.5], [1, C.mist, 0]], 0.5, 0.5, 0.5),
  ].join("\n");
  let b = `<path d="M26 8H84V250H26Z" fill="url(#wf)"/>`;
  for (const x of [34, 46, 56, 66, 76])
    b += `<path d="M${x} 10V248" stroke="${C.ghost}" stroke-opacity="${x % 20 === 6 ? 0.55 : 0.3}" stroke-width="${x % 20 === 6 ? 3 : 2}" stroke-dasharray="28 12"/>`;
  b += `<rect x="20" y="2" width="70" height="10" rx="3" fill="${C.bronze}"/>`;
  b += `<ellipse cx="55" cy="272" rx="52" ry="34" fill="url(#pool)"/>`;
  sprite("waterfall", 110, 320, defs, b);
}

// Wine-red banner with a brass gear emblem (70×170). Decoration only.
{
  const defs = lin("bn", [[0, C.wine], [1, C.burgundy]], 0, 0, 0, 1);
  let b = `<rect x="6" y="4" width="58" height="7" rx="3" fill="${C.bronze}"/><circle cx="6" cy="7.5" r="5" fill="${C.brass}"/><circle cx="64" cy="7.5" r="5" fill="${C.brass}"/>`;
  b += `<path d="M10 11H60V140L35 156L10 140Z" fill="url(#bn)" stroke="${C.brass}" stroke-width="3"/>`;
  b += `<path d="M16 17H54V134L35 146L16 134Z" fill="none" stroke="${C.brass}" stroke-opacity=".5" stroke-width="1.5"/>`;
  b += `<path d="${gearD(35, 66, 18, 10, 4)}" fill="${C.brass}" fill-rule="evenodd"/><circle cx="35" cy="66" r="4.5" fill="${C.burgundy}"/>`;
  b += `<path d="M24 100H46M28 110H42" stroke="${C.brass}" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>`;
  sprite("banner", 70, 170, defs, b);
}

// Ornate ironwork rail (280×70): scrolling spirals between two rails.
{
  const defs = lin("ir", [[0, C.brass], [1, C.bronze]]);
  let b = `<rect x="0" y="6" width="280" height="6" fill="url(#ir)"/><rect x="0" y="58" width="280" height="6" fill="url(#ir)"/>`;
  for (let i = 0; i < 7; i++) {
    const x = 20 + i * 40;
    const f = i % 2 === 0 ? 1 : -1;
    b += `<path d="M${x - 20} 36C${x - 10} ${36 - 22 * f} ${x + 10} ${36 - 22 * f} ${x + 20} 36C${x + 30} ${36 + 22 * f} ${x + 50} ${36 + 22 * f} ${x + 60} 36" fill="none" stroke="${C.bronze}" stroke-width="4" stroke-linecap="round"/>`;
    b += `<circle cx="${x}" cy="${36 - 8 * f}" r="5" fill="none" stroke="${C.brass}" stroke-width="2.4"/>`;
  }
  b += rivetRow(10, 270, 9, 14, 2) + rivetRow(10, 270, 61, 14, 2);
  sprite("ironwork", 280, 70, defs, b);
}

// The brass scale (230×190), level, with two pans on chains.
{
  const defs = [
    lin("bs", [[0, C.glow], [0.4, C.brass], [1, C.bronze]], 0, 0, 1, 1),
    lin("pan", [[0, C.brass], [1, C.bronze]]),
  ].join("\n");
  let b = `<path d="M92 190L100 170H130L138 190Z" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`;
  b += `<rect x="108" y="64" width="14" height="108" fill="url(#bs)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`;
  b += `<path d="M20 50Q115 32 210 50" fill="none" stroke="url(#bs)" stroke-width="9" stroke-linecap="round"/>`;
  b += `<circle cx="115" cy="50" r="13" fill="url(#bs)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><circle cx="115" cy="50" r="4" fill="${C.night}" fill-opacity=".8"/>`;
  b += `<path d="M115 37V24" stroke="${C.brass}" stroke-width="5"/><circle cx="115" cy="20" r="7" fill="${C.amberLight}" stroke="${C.brass}" stroke-width="3"/>`;
  for (const x of [28, 202]) {
    b += `<path d="M${x} 52L${x - 20} 118M${x} 52L${x + 20} 118M${x} 52V112" stroke="${C.bronze}" stroke-width="2.4"/>`;
    b += `<path d="M${x - 30} 118H${x + 30}Q${x + 24} 140 ${x} 142Q${x - 24} 140 ${x - 30} 118Z" fill="url(#pan)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><rect x="${x - 32}" y="115" width="64" height="5" rx="2" fill="${C.glow}" fill-opacity=".5"/>`;
  }
  sprite("scale", 230, 190, defs, b);
}

// Furnace lamp (54×108): chain, cap, glass cage and a soft glow ring.
{
  const defs = [
    rad("lg", [[0, C.amber, 0.55], [1, C.amber, 0]], 0.5, 0.55, 0.5),
    rad("fl", [[0, C.glow], [0.6, C.amberLight], [1, C.amber]], 0.5, 0.5, 0.5),
  ].join("\n");
  let b = `<circle cx="27" cy="60" r="27" fill="url(#lg)"/><path d="M27 0V20" stroke="${C.bronze}" stroke-width="3" stroke-dasharray="4 2"/>`;
  b += `<path d="M13 30L27 18L41 30Z" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".5" stroke-width="1.5"/><rect x="14" y="30" width="26" height="46" rx="4" fill="url(#fl)" stroke="${C.brass}" stroke-width="3"/>`;
  b += `<path d="M20 30V76M27 30V76M34 30V76" stroke="${C.bronze}" stroke-opacity=".8" stroke-width="1.8"/><rect x="12" y="76" width="30" height="8" rx="3" fill="${C.bronze}"/><circle cx="27" cy="54" r="7" fill="${C.glow}"/>`;
  sprite("lamp", 54, 108, defs, b);
}

// Brass songbird on a short rail, for the curiosity (130×100).
{
  const defs = lin("bb", [[0, C.glow], [0.45, C.brass], [1, C.bronze]], 0, 0, 1, 1);
  let b = `<rect x="6" y="80" width="118" height="8" rx="3" fill="${C.bronze}"/>${rivetRow(14, 116, 84, 7, 1.8)}<rect x="22" y="86" width="6" height="12" fill="${C.bronze}"/><rect x="100" y="86" width="6" height="12" fill="${C.bronze}"/>`;
  b += `<path d="M44 78L38 62L56 66Z" fill="${C.bronze}"/>`;
  b += `<path d="M30 56Q24 44 36 38L58 58Z" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".4" stroke-width="1.5"/>`;
  b += `<ellipse cx="68" cy="58" rx="30" ry="22" fill="url(#bb)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`;
  b += `<path d="M58 48Q72 34 90 46Q82 64 62 62Z" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".4" stroke-width="1.5"/><path d="M64 50L84 50M66 56L82 56" stroke="${C.glow}" stroke-opacity=".5" stroke-width="1.5"/>`;
  b += `<circle cx="92" cy="42" r="13" fill="url(#bb)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><path d="M103 41L118 45L103 49Z" fill="${C.amberLight}" stroke="${C.bronze}" stroke-width="1.5"/><circle cx="95" cy="39" r="3.4" fill="${C.night}"/><circle cx="96" cy="38" r="1.2" fill="${C.glow}"/>`;
  b += `<path d="M64 36V28M60 28H68" stroke="${C.brass}" stroke-width="3"/><circle cx="64" cy="26" r="4" fill="none" stroke="${C.brass}" stroke-width="2"/>`;
  b += `<path d="M62 78V82M76 78V82" stroke="${C.bronze}" stroke-width="3"/>`;
  sprite("brass-bird", 130, 100, defs, b);
}

// Steam valve (110×120): pipe, a hand-wheel with spokes and a gauge.
{
  const defs = lin("sv", [[0, C.bronze], [0.45, C.brass], [1, C.bronze]], 0, 0, 1, 0);
  let b = `<rect x="0" y="82" width="110" height="26" fill="url(#sv)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/><rect x="38" y="76" width="34" height="38" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>${rivetRow(10, 100, 95, 6, 2)}`;
  b += `<rect x="52" y="40" width="6" height="40" fill="${C.bronze}"/><circle cx="55" cy="30" r="26" fill="none" stroke="url(#sv)" stroke-width="7"/>`;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    b += `<path d="M${r1(55 + Math.cos(a) * 24)} ${r1(30 + Math.sin(a) * 24)}L${r1(55 - Math.cos(a) * 24)} ${r1(30 - Math.sin(a) * 24)}" stroke="${C.bronze}" stroke-width="4"/>`;
  }
  b += `<circle cx="55" cy="30" r="6" fill="${C.brass}"/><circle cx="92" cy="60" r="12" fill="${C.night}" stroke="${C.brass}" stroke-width="3"/><path d="M92 60L86 54" stroke="${C.brass}" stroke-width="2.4"/>`;
  sprite("steam-valve", 110, 120, defs, b);
}

// Number plaque (120×100): frame with three empty drum windows (digits come from code).
{
  const defs = lin("np", [[0, C.glow], [0.4, C.brass], [1, C.bronze]], 0, 0, 1, 1);
  let b = `<rect x="4" y="8" width="112" height="84" rx="10" fill="url(#np)" stroke="${C.night}" stroke-opacity=".5" stroke-width="3"/><rect x="12" y="16" width="96" height="68" rx="6" fill="none" stroke="${C.night}" stroke-opacity=".45" stroke-width="2"/>${rivets([[16, 20], [104, 20], [16, 80], [104, 80]], 3)}`;
  for (const x of [22, 50, 78])
    b += `<rect x="${x}" y="30" width="22" height="40" rx="4" fill="${C.night}" fill-opacity=".85" stroke="${C.bronze}" stroke-width="3"/><path d="M${x + 4} 50H${x + 18}" stroke="${C.brass}" stroke-opacity=".35" stroke-width="2"/>`;
  sprite("number-plaque", 120, 100, defs, b);
}

// Wind-up key (120×120): a large key with a heart-shaped bow, set in a rosette.
{
  const defs = lin("kg", [[0, C.glow], [0.45, C.brass], [1, C.bronze]], 0, 0, 1, 1);
  let b = `<circle cx="60" cy="60" r="12" fill="${C.bronze}" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`;
  b += `<path d="M60 54V104M60 104H76M60 92H72" stroke="url(#kg)" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M60 56C40 42 28 24 40 12C50 4 60 14 60 22C60 14 70 4 80 12C92 24 80 42 60 56Z" fill="url(#kg)" stroke="${C.night}" stroke-opacity=".5" stroke-width="2.4"/><path d="M60 46C48 36 44 26 50 20C54 17 58 21 60 26" fill="none" stroke="${C.night}" stroke-opacity=".4" stroke-width="2.4"/>`;
  sprite("wind-up-key", 120, 120, defs, b);
}

// Workshop window (110×120): a warm window and a friendly mechanic waving a wrench.
{
  const defs = [
    rad("ww", [[0, C.glow], [1, C.amber]], 0.5, 0.6, 0.7),
    lin("sk", [[0, C.rose], [1, C.rose]]),
  ].join("\n");
  const open = lancetD(55, 62, 76, 100);
  let b = `<path d="${open}" fill="url(#ww)" stroke="${C.brass}" stroke-width="5"/>`;
  b += `<path d="M55 16V112M17 70H93" stroke="${C.bronze}" stroke-opacity=".8" stroke-width="3" fill="none"/>`;
  // The mechanic: cap, round friendly face, overalls, a raised arm and wrench.
  b += `<ellipse cx="55" cy="108" rx="24" ry="10" fill="${C.nightMid}" fill-opacity=".85"/>`;
  b += `<path d="M36 112Q38 80 55 78Q72 80 74 112Z" fill="${C.teal}" stroke="${C.night}" stroke-opacity=".5" stroke-width="2"/>`;
  b += `<circle cx="55" cy="62" r="13" fill="${C.rose}" stroke="${C.night}" stroke-opacity=".4" stroke-width="2"/>`;
  b += `<path d="M41 58Q55 40 69 58Z" fill="${C.wine}" stroke="${C.night}" stroke-opacity=".4" stroke-width="2"/><rect x="40" y="56" width="30" height="5" rx="2" fill="${C.bronze}"/>`;
  b += `<circle cx="50.5" cy="65" r="1.6" fill="${C.night}"/><circle cx="59.5" cy="65" r="1.6" fill="${C.night}"/><path d="M50 70Q55 74 60 70" fill="none" stroke="${C.night}" stroke-width="1.8" stroke-linecap="round"/>`;
  b += `<path d="M72 88L88 66" stroke="${C.rose}" stroke-width="6" stroke-linecap="round"/><path d="M88 66L92 52" stroke="${C.bronze}" stroke-width="5" stroke-linecap="round"/><circle cx="93" cy="48" r="6" fill="none" stroke="${C.brass}" stroke-width="3"/>`;
  sprite("workshop-window", 110, 120, defs, b);
}

console.log("crypt art written to", OUT);
