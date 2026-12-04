// Temporary: draws the three Society Hall layer SVGs (design §7.1). Deterministic.
// Output: src/assets/scenes/intro/{hall-back,hall-shelves,hall-candles}.svg
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const OUT = join(
  resolve(import.meta.dirname, ".."),
  "src",
  "assets",
  "scenes",
  "intro",
);
mkdirSync(OUT, { recursive: true });

// mulberry32, so the book rows are the same on every run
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
const r1 = (n) => Math.round(n * 10) / 10;
const open = (label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">\n  <!-- ${label} -->\n`;
const close = "</svg>\n";

// Window geometry, shared with the Rain clip in hallConfig.ts:
// glass x 690–910, y 170–540, round arch of radius 110.
const WIN = { x0: 690, x1: 910, top: 170, spring: 280, bottom: 540 };

// ─── Layer 1: walls, side arches, window glass with the moon ─────────────────
function hallBack() {
  let s = open(
    "Society Hall layer 1: stone walls, arches and the tall window (design §7.1)",
  );
  s += `  <defs>
    <linearGradient id="hall-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1A1430"/>
      <stop offset="0.55" stop-color="#241D42"/>
      <stop offset="1" stop-color="#2E2654"/>
    </linearGradient>
    <linearGradient id="hall-sky" x1="0" y1="${WIN.top}" x2="0" y2="${WIN.bottom}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#0D0A1A"/>
      <stop offset="0.55" stop-color="#1A1430"/>
      <stop offset="1" stop-color="#6BA3D6" stop-opacity="0.55"/>
    </linearGradient>
    <radialGradient id="hall-moon-halo" cx="845" cy="245" r="60" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#C4A8FF" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#C4A8FF" stop-opacity="0"/>
    </radialGradient>
    <pattern id="hall-stones" width="120" height="60" patternUnits="userSpaceOnUse">
      <rect x="0" y="0" width="120" height="60" fill="none" stroke="#1A1430" stroke-width="2" opacity="0.5"/>
      <path d="M60 30 V60 M0 30 H120" stroke="#1A1430" stroke-width="2" opacity="0.5"/>
    </pattern>
  </defs>
  <rect x="0" y="0" width="1600" height="900" fill="url(#hall-wall)"/>
  <rect x="0" y="0" width="1600" height="760" fill="url(#hall-stones)"/>
`;
  // Side arches (recesses)
  for (const [x0, x1] of [
    [150, 470],
    [1130, 1450],
  ]) {
    const rr = (x1 - x0) / 2;
    s += `  <path d="M${x0} 760 L${x0} 360 A${rr} ${rr} 0 0 1 ${x1} 360 L${x1} 760 Z" fill="#1A1430"/>\n`;
    s += `  <path d="M${x0 + 30} 760 L${x0 + 30} 370 A${rr - 30} ${rr - 30} 0 0 1 ${x1 - 30} 370 L${x1 - 30} 760 Z" fill="#0D0A1A" opacity="0.55"/>\n`;
  }
  // Window: stone surround, glass sky, moon, cloud wisps, a far hill
  s += `  <path d="M660 562 L660 ${WIN.spring} A140 140 0 0 1 940 ${WIN.spring} L940 562 Z" fill="#2E2654"/>
  <path d="M${WIN.x0} ${WIN.bottom} L${WIN.x0} ${WIN.spring} A110 110 0 0 1 ${WIN.x1} ${WIN.spring} L${WIN.x1} ${WIN.bottom} Z" fill="url(#hall-sky)"/>
  <circle cx="845" cy="245" r="60" fill="url(#hall-moon-halo)"/>
  <circle cx="845" cy="245" r="28" fill="#F5EDD6"/>
  <circle cx="836" cy="238" r="5" fill="#E8D5A3" opacity="0.7"/>
  <ellipse cx="800" cy="300" rx="70" ry="10" fill="#2E2654" opacity="0.75"/>
  <ellipse cx="870" cy="268" rx="45" ry="7" fill="#2E2654" opacity="0.6"/>
  <path d="M${WIN.x0} ${WIN.bottom} L${WIN.x0} 505 C740 480 800 498 850 486 C880 480 900 488 ${WIN.x1} 482 L${WIN.x1} ${WIN.bottom} Z" fill="#0D0A1A"/>
`;
  // Floor, baseboard and rug
  s += `  <rect x="0" y="752" width="1600" height="12" fill="#2E2654"/>
  <rect x="0" y="764" width="1600" height="136" fill="#1A1430"/>
`;
  for (let y = 790; y < 900; y += 30)
    s += `  <path d="M0 ${y} H1600" stroke="#241D42" stroke-width="2"/>\n`;
  s += `  <ellipse cx="800" cy="842" rx="430" ry="52" fill="#4A3580" opacity="0.55"/>
  <ellipse cx="800" cy="842" rx="400" ry="42" fill="none" stroke="#C8A96E" stroke-width="3" opacity="0.35"/>
`;
  return s + close;
}

// ─── Layer 3: window frame, bookshelf, portraits, globe, telescope ───────────
function hallShelves() {
  const random = seeded(0x8007);
  const BOOK_COLOURS = [
    "#4A3580",
    "#8B2252",
    "#3D7A5E",
    "#C4622D",
    "#2D5A3D",
    "#7B3FA0",
    "#C8A96E",
    "#6BA3D6",
  ];
  let s = open(
    "Society Hall layer 3: window frame, bookshelf, portraits, globe and telescope (design §7.1)",
  );

  // Window mullions and sill (in front of the rain)
  s += `  <path d="M800 ${WIN.top} V${WIN.bottom} M${WIN.x0} 330 H${WIN.x1} M${WIN.x0} 440 H${WIN.x1}" stroke="#1A1430" stroke-width="7"/>
  <path d="M${WIN.x0} ${WIN.spring} A110 110 0 0 1 ${WIN.x1} ${WIN.spring}" fill="none" stroke="#1A1430" stroke-width="8"/>
  <rect x="646" y="540" width="308" height="22" rx="3" fill="#2E2654"/>
  <rect x="646" y="540" width="308" height="4" fill="#E8D5A3" opacity="0.35"/>
`;
  // Bookshelf on the left
  s += `  <rect x="120" y="250" width="330" height="512" rx="6" fill="#8B4513"/>
  <rect x="140" y="268" width="290" height="478" fill="#1C1424"/>
`;
  const shelfBottoms = [352, 462, 572, 682, 746];
  for (const bottom of shelfBottoms.slice(0, 4)) {
    s += `  <rect x="134" y="${bottom}" width="302" height="10" fill="#C8A96E" opacity="0.85"/>\n`;
  }
  let top = 268;
  for (const bottom of shelfBottoms) {
    let x = 146;
    while (x < 420) {
      const w = r1(14 + random() * 14);
      if (x + w > 424) break;
      const h = r1(Math.min(bottom - top - 10, 52 + random() * 30));
      const colour = BOOK_COLOURS[Math.floor(random() * BOOK_COLOURS.length)];
      const lean = random() < 0.12;
      const y = r1(bottom - h);
      s += lean
        ? `  <rect x="${r1(x)}" y="${y}" width="${w}" height="${h}" rx="2" fill="${colour}" transform="rotate(-10 ${r1(x)} ${bottom})"/>\n`
        : `  <rect x="${r1(x)}" y="${y}" width="${w}" height="${h}" rx="2" fill="${colour}"/>\n`;
      s += `  <rect x="${r1(x + 2)}" y="${r1(y + 8)}" width="${r1(w - 4)}" height="3" fill="#E8D5A3" opacity="0.5"/>\n`;
      x += w + 2 + (random() < 0.15 ? 10 : 0);
    }
    top = bottom + 10;
  }

  // Portraits beside the window: a smiling crescent moon and a friendly owl
  s += `  <ellipse cx="560" cy="320" rx="52" ry="66" fill="#241D42" stroke="#C8A96E" stroke-width="9"/>
  <path d="M572 282 A40 40 0 1 0 572 358 A30 30 0 1 1 572 282 Z" fill="#E8D5A3"/>
  <circle cx="548" cy="312" r="3" fill="#1C1424"/>
  <path d="M542 330 Q548 336 554 331" fill="none" stroke="#1C1424" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="1040" cy="320" rx="52" ry="66" fill="#241D42" stroke="#C8A96E" stroke-width="9"/>
  <ellipse cx="1040" cy="334" rx="24" ry="30" fill="#8B4513"/>
  <path d="M1018 304 L1024 292 L1032 306 Z M1062 304 L1056 292 L1048 306 Z" fill="#8B4513"/>
  <circle cx="1030" cy="322" r="8" fill="#F5EDD6"/>
  <circle cx="1050" cy="322" r="8" fill="#F5EDD6"/>
  <circle cx="1030" cy="322" r="4" fill="#1C1424"/>
  <circle cx="1050" cy="322" r="4" fill="#1C1424"/>
  <path d="M1036 334 L1044 334 L1040 341 Z" fill="#F4A832"/>
`;
  // Globe on a stand
  s += `  <path d="M1196 762 L1210 700 L1224 762 Z" fill="#8B4513"/>
  <rect x="1176" y="756" width="68" height="8" rx="3" fill="#8B4513"/>
  <circle cx="1210" cy="650" r="50" fill="#6BA3D6" opacity="0.85"/>
  <path d="M1182 628 C1194 616 1210 622 1214 636 C1218 650 1200 656 1192 668 C1184 660 1176 642 1182 628 Z M1222 660 C1232 652 1246 656 1244 672 C1236 684 1224 680 1222 660 Z" fill="#4A7C59"/>
  <circle cx="1210" cy="650" r="60" fill="none" stroke="#C8A96E" stroke-width="5"/>
`;
  // Brass telescope on a tripod, pointing up toward the window
  s += `  <path d="M1360 640 L1318 762 M1360 640 L1402 762 M1360 640 L1362 762" stroke="#8B4513" stroke-width="7" stroke-linecap="round"/>
  <g transform="translate(2720 0) scale(-1 1) rotate(-28 1360 630)">
    <rect x="1290" y="618" width="150" height="24" rx="6" fill="#C8A96E"/>
    <rect x="1270" y="614" width="28" height="32" rx="5" fill="#E8D5A3"/>
    <rect x="1430" y="622" width="22" height="16" rx="4" fill="#8B4513"/>
    <rect x="1340" y="618" width="6" height="24" fill="#E8D5A3" opacity="0.8"/>
    <rect x="1390" y="618" width="6" height="24" fill="#E8D5A3" opacity="0.8"/>
  </g>
`;
  return s + close;
}

// ─── Layer 4: candles and wall lanterns ──────────────────────────────────────
function hallCandles() {
  let s = open("Society Hall layer 4: candles and wall lanterns (design §7.1)");
  s += `  <defs>
    <radialGradient id="hall-flame-glow">
      <stop offset="0" stop-color="#FFCF7A" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#F4A832" stop-opacity="0"/>
    </radialGradient>
  </defs>
`;
  const candle = (x, base, h) => {
    const top = base - h;
    return (
      `  <circle cx="${x}" cy="${top - 10}" r="26" fill="url(#hall-flame-glow)"/>\n` +
      `  <rect x="${x - 6}" y="${top}" width="12" height="${h}" rx="2" fill="#F5EDD6"/>\n` +
      `  <path d="M${x - 6} ${top + 4} Q${x - 3} ${top + 10} ${x - 6} ${top + 14}" fill="none" stroke="#FBF7EE" stroke-width="2"/>\n` +
      `  <path d="M${x} ${top - 20} C${x + 6} ${top - 10} ${x + 5} ${top - 3} ${x} ${top - 1} C${x - 5} ${top - 3} ${x - 6} ${top - 10} ${x} ${top - 20} Z" fill="#F4A832"/>\n` +
      `  <path d="M${x} ${top - 13} C${x + 3} ${top - 7} ${x + 2} ${top - 3} ${x} ${top - 2} C${x - 2} ${top - 3} ${x - 3} ${top - 7} ${x} ${top - 13} Z" fill="#FBF7EE"/>\n`
    );
  };
  // Candles on the window sill
  for (const [x, h] of [
    [680, 34],
    [702, 24],
    [898, 30],
    [920, 22],
  ])
    s += candle(x, 540, h);
  // A candelabra on top of the bookshelf
  s += `  <path d="M255 236 Q285 252 315 236 M285 250 V236 M270 250 H300" fill="none" stroke="#C8A96E" stroke-width="4" stroke-linecap="round"/>\n`;
  for (const [x, h] of [
    [255, 22],
    [285, 30],
    [315, 22],
  ])
    s += candle(x, 236, h);
  // Wall lanterns under the portraits
  for (const cx of [560, 1040]) {
    s += `  <circle cx="${cx}" cy="470" r="46" fill="url(#hall-flame-glow)"/>
  <path d="M${cx} 420 V432" stroke="#C8A96E" stroke-width="4"/>
  <path d="M${cx - 18} 448 L${cx - 12} 432 L${cx + 12} 432 L${cx + 18} 448 Z" fill="#2E2654" stroke="#C8A96E" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="${cx - 15}" y="448" width="30" height="40" rx="4" fill="#FFCF7A"/>
  <path d="M${cx} 456 C${cx + 6} 465 ${cx + 5} 474 ${cx} 478 C${cx - 5} 474 ${cx - 6} 465 ${cx} 456 Z" fill="#FBF7EE"/>
  <rect x="${cx - 15}" y="448" width="30" height="40" rx="4" fill="none" stroke="#C8A96E" stroke-width="3"/>
  <path d="M${cx - 18} 488 L${cx + 18} 488 L${cx + 12} 498 L${cx - 12} 498 Z" fill="#2E2654" stroke="#C8A96E" stroke-width="2.5" stroke-linejoin="round"/>
`;
  }
  return s + close;
}

writeFileSync(join(OUT, "hall-back.svg"), hallBack());
writeFileSync(join(OUT, "hall-shelves.svg"), hallShelves());
writeFileSync(join(OUT, "hall-candles.svg"), hallCandles());
console.log("wrote hall-back.svg, hall-shelves.svg, hall-candles.svg");
