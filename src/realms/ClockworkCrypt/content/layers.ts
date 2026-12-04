// The Clockwork Crypt layer manifest (design §5.3.2 and §5.3.5, amendment A8).
//
// Plain data with no imports, so a Node script can read it directly for the
// Checkpoint 4a composite. Positions are in 1600×900 artboard units. Every
// painted layer has an SVG placeholder at the same box; a WebP file supplied
// later replaces it at the same path, box and pixel size (REQ-R06-08).

export const ARTBOARD = { width: 1600, height: 900 } as const;

/** Where the SVG placeholders and, later, the WebP layers live (relative to `src/assets/scenes/realms/`). */
export const CRYPT_ART_DIR = "clockwork-crypt";

export interface LayerBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CryptLayer {
  id: string;
  /** Parallax depth (design §4.1). */
  depth: number;
  box: LayerBox;
  /** Authored pixels per artboard unit for the painted version. */
  pxPerUnit: number;
  /** `required`: the painted file needs a genuine alpha channel (D39). */
  alpha: "none" | "required";
  /** `painted`: a WebP replaces the placeholder. `vector`: stays SVG. */
  kind: "painted" | "vector";
  /** The SVG placeholder, relative to the art folder. */
  svg: string;
  /** The painted WebP, relative to the art folder, once delivered. */
  webp: string;
  /** What the layer shows, and what is deliberately left out of it. */
  shows: string;
  leavesOut: string;
}

export const CRYPT_LAYERS: readonly CryptLayer[] = [
  {
    id: "l0-sky",
    depth: 0.02,
    box: { x: 0, y: 0, width: 1600, height: 900 },
    pxPerUnit: 1,
    alpha: "none",
    kind: "painted",
    svg: "l0-sky.svg",
    webp: "l0-sky.webp",
    shows:
      "Dark teal-navy sky, a moon with a soft halo, thin cloud rails, a few distant spires on the horizon.",
    leavesOut: "Birds, stars that look like text, any figure.",
  },
  {
    id: "l1-clockhouse",
    depth: 0.06,
    box: { x: 617, y: 0, width: 900, height: 900 },
    pxPerUnit: 1.5,
    alpha: "required",
    kind: "painted",
    svg: "l1-clockhouse.svg",
    webp: "l1-clockhouse.webp",
    shows:
      "The Grand Clockhouse: a tall central tower with a spire cluster, flying buttresses, pointed windows, a big dark clock face, a rose window, two flanking towers.",
    leavesOut:
      "Lit window glow, the lit clock face, clock hands, tower lights (all separate overlays), fog at the base (a fog band overlay).",
  },
  {
    id: "l2-far-valley",
    depth: 0.12,
    box: { x: 0, y: 200, width: 1600, height: 700 },
    pxPerUnit: 1,
    alpha: "required",
    kind: "painted",
    svg: "l2-far-valley.svg",
    webp: "l2-far-valley.webp",
    shows:
      "The far valley walls with carved pointed arches and stacked machinery, and the stone housing of the mechanical waterfall (the housing only).",
    leavesOut:
      "The giant gears (sprites), the waterfall water bands (an SVG overlay), steam, banners.",
  },
  {
    id: "l3-mid-valley",
    depth: 0.2,
    box: { x: 0, y: 300, width: 1600, height: 600 },
    pxPerUnit: 1,
    alpha: "required",
    kind: "painted",
    svg: "l3-mid-valley.svg",
    webp: "l3-mid-valley.webp",
    shows:
      "Workshops with dark windows, copper pipe runs, a stone viaduct with pointed arches, empty platform tracks.",
    leavesOut:
      "Window glow, the moving platforms, the workshop mechanic, steam puffs, lamps.",
  },
  {
    id: "l4-ledge",
    depth: 0.3,
    box: { x: 300, y: 270, width: 1000, height: 500 },
    pxPerUnit: 1,
    alpha: "required",
    kind: "painted",
    svg: "l4-ledge.svg",
    webp: "l4-ledge.webp",
    shows:
      "The stone ledge and balustrade, the body of the stopped machine with its empty sockets, the pillar and plate the brass scale stands on.",
    leavesOut:
      "Gears in the sockets, the scale itself, the pendulum, Tick-Tock, the hotspots, lamps.",
  },
  {
    id: "l5-bridge",
    depth: 0.5,
    box: { x: 0, y: 400, width: 1600, height: 450 },
    pxPerUnit: 1,
    alpha: "required",
    kind: "painted",
    svg: "l5-bridge.svg",
    webp: "l5-bridge.webp",
    shows:
      "The suspension bridge frame with a gap in the deck, its arches, towers and chains, and the foreground gear-cluster housings.",
    leavesOut:
      "The planks that fill the gap and the extension sections (sprites), the gears (sprites), lamps.",
  },
  {
    id: "l6-rails",
    depth: 0.8,
    box: { x: 0, y: 680, width: 1600, height: 220 },
    pxPerUnit: 1,
    alpha: "none",
    kind: "vector",
    svg: "l6-rails.svg",
    webp: "",
    shows: "Rails, piston housings, rivets, steam vents. Stays vector.",
    leavesOut: "Steam (a CSS keyframe).",
  },
  {
    id: "l7-vignette",
    depth: 0,
    box: { x: 0, y: 0, width: 1600, height: 900 },
    pxPerUnit: 1,
    alpha: "none",
    kind: "vector",
    svg: "l7-vignette.svg",
    webp: "",
    shows: "Edge vignette and a soft amber under-glow. Stays vector.",
    leavesOut: "Fog bands (separate overlays).",
  },
];

export interface CryptOverlay {
  id: string;
  /** The sprite file, relative to the art folder. */
  sprite: string;
  /** Centre in artboard units, and drawn size. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Which layer the sprite is drawn above in the composite. */
  above: string;
  /** What the sprite becomes in the game. */
  role: string;
}

/** The Clockhouse's lancet windows, in L1-local units (the L1 box starts at x 617, y 0). The L1 art and the glow overlays both read this list. */
export interface ClockhouseWindow {
  id: string;
  /** Centre, L1-local. */
  lx: number;
  ly: number;
  /** Opening size. */
  w: number;
  h: number;
}

export const CLOCKHOUSE_WINDOWS: readonly ClockhouseWindow[] = [
  { id: "belfry-left", lx: 300, ly: 355, w: 44, h: 150 },
  { id: "belfry-right", lx: 600, ly: 355, w: 44, h: 150 },
  { id: "hall-1", lx: 190, ly: 670, w: 40, h: 130 },
  { id: "hall-2", lx: 270, ly: 670, w: 40, h: 130 },
  { id: "hall-3", lx: 350, ly: 670, w: 40, h: 130 },
  { id: "hall-4", lx: 550, ly: 670, w: 40, h: 130 },
  { id: "hall-5", lx: 630, ly: 670, w: 40, h: 130 },
  { id: "hall-6", lx: 710, ly: 670, w: 40, h: 130 },
  { id: "great-door", lx: 450, ly: 740, w: 80, h: 150 },
];

/** The big clock face, L1-local. */
export const CLOCK_FACE = { lx: 450, ly: 330, r: 118 } as const;
/** The rose window under the clock, L1-local. */
export const ROSE_WINDOW = { lx: 450, ly: 500, r: 34 } as const;

const L1 = { x: 617, y: 0 } as const;

export const CRYPT_OVERLAYS: readonly CryptOverlay[] = [
  // Clockhouse: window glow (warm, dim at level 0), clock face and rose window.
  ...CLOCKHOUSE_WINDOWS.map(
    (w): CryptOverlay => ({
      id: `window-glow-${w.id}`,
      sprite: "sprites/window-glow.svg",
      x: L1.x + w.lx,
      y: L1.y + w.ly,
      // The glow sprite is the opening plus a soft halo: 80×200 for a 44×150 opening.
      width: Math.round((w.w * 80) / 44),
      height: Math.round((w.h * 200) / 150),
      above: "l1-clockhouse",
      role: "Warm window glow (opacity breathing, brighter with restoration).",
    }),
  ),
  {
    id: "clock-face-lit",
    sprite: "sprites/clock-face-lit.svg",
    x: 1067,
    y: 330,
    width: 244,
    height: 244,
    above: "l1-clockhouse",
    role: "The lit clock face (cross-fade from dark at the finale).",
  },
  {
    id: "rose-window",
    sprite: "sprites/stained-glass.svg",
    x: 1067,
    y: 500,
    width: 74,
    height: 74,
    above: "l1-clockhouse",
    role: "Stained-glass rose window (warm-lit).",
  },
  // Giant gears: separate sprites, still at level 0.
  {
    id: "gear-far-left",
    sprite: "sprites/gear.svg",
    x: 170,
    y: 500,
    width: 300,
    height: 300,
    above: "l2-far-valley",
    role: "Far hub gear (80 s per turn once running).",
  },
  {
    id: "gear-far-mid",
    sprite: "sprites/gear.svg",
    x: 550,
    y: 655,
    width: 140,
    height: 140,
    above: "l2-far-valley",
    role: "Far hub gear, meshes with the one on its left.",
  },
  {
    id: "gear-far-right",
    sprite: "sprites/gear.svg",
    x: 1440,
    y: 560,
    width: 300,
    height: 300,
    above: "l2-far-valley",
    role: "Far hub gear on the right wall.",
  },
  {
    id: "gear-mid",
    sprite: "sprites/gear.svg",
    x: 1250,
    y: 760,
    width: 190,
    height: 190,
    above: "l3-mid-valley",
    role: "Mid hub gear.",
  },
  {
    id: "gear-fore-left",
    sprite: "sprites/gear.svg",
    x: 120,
    y: 780,
    width: 270,
    height: 270,
    above: "l5-bridge",
    role: "Foreground gear in its housing.",
  },
  {
    id: "gear-fore-right",
    sprite: "sprites/gear.svg",
    x: 1500,
    y: 790,
    width: 240,
    height: 240,
    above: "l5-bridge",
    role: "Foreground gear in its housing.",
  },
  // Waterfall water bands over the stone housing in L2.
  {
    id: "waterfall",
    sprite: "sprites/waterfall.svg",
    x: 430,
    y: 500,
    width: 110,
    height: 320,
    above: "l2-far-valley",
    role: "Mechanical waterfall bands (still at level 0, flowing at level 3).",
  },
  // Banners (wine-red, decoration only).
  ...[
    [860, 440],
    [1274, 440],
    [90, 520],
    [1540, 470],
    [560, 430],
  ].map(
    ([x, y], i): CryptOverlay => ({
      id: `banner-${String(i + 1)}`,
      sprite: "sprites/banner.svg",
      x,
      y,
      width: 70,
      height: 170,
      above: i < 2 ? "l1-clockhouse" : "l2-far-valley",
      role: "Wine-red banner with a brass gear emblem (decoration only).",
    }),
  ),
  // Ironwork along the ledge balustrade.
  {
    id: "ironwork-left",
    sprite: "sprites/ironwork.svg",
    x: 470,
    y: 705,
    width: 280,
    height: 70,
    above: "l4-ledge",
    role: "Ornate ironwork rail.",
  },
  {
    id: "ironwork-right",
    sprite: "sprites/ironwork.svg",
    x: 1130,
    y: 705,
    width: 280,
    height: 70,
    above: "l4-ledge",
    role: "Ornate ironwork rail.",
  },
  // The scale, standing on its plate (the Balancing Machine's hotspot object).
  {
    id: "scale",
    sprite: "sprites/scale.svg",
    x: 800,
    y: 346,
    width: 230,
    height: 190,
    above: "l4-ledge",
    role: "The brass scale (hotspot: balancing-machine).",
  },
  // Furnace lamps.
  ...[
    [352, 652],
    [1246, 652],
    [1010, 566],
    [1180, 566],
    [1380, 540],
    [236, 640],
  ].map(
    ([x, y], i): CryptOverlay => ({
      id: `lamp-${String(i + 1)}`,
      sprite: "sprites/lamp.svg",
      x,
      y,
      width: 54,
      height: 108,
      above: i < 2 ? "l4-ledge" : "l5-bridge",
      role: "Amber furnace lamp with a soft glow ring.",
    }),
  ),
  // Five curiosities (REQ-R02-02, design §5.3 table).
  {
    id: "brass-bird",
    sprite: "sprites/brass-bird.svg",
    // Design 5.3 puts this at (1130, 330), which is now the middle of the big clock face.
    // Moved to the tier-A cornice of the Clockhouse. Deviation for your approval at Checkpoint 4a.
    x: 1317,
    y: 498,
    width: 100,
    height: 78,
    above: "l1-clockhouse",
    role: "Curiosity: small brass bird on a rail (moved from (1130, 330), see the note).",
  },
  {
    id: "steam-valve",
    sprite: "sprites/steam-valve.svg",
    x: 360,
    y: 700,
    width: 110,
    height: 120,
    above: "l4-ledge",
    role: "Curiosity: steam valve.",
  },
  {
    id: "number-plaque",
    sprite: "sprites/number-plaque.svg",
    x: 1220,
    y: 600,
    width: 120,
    height: 100,
    above: "l4-ledge",
    role: "Curiosity: number plaque (digits are cycled by code, not drawn here).",
  },
  {
    id: "wind-up-key",
    sprite: "sprites/wind-up-key.svg",
    x: 520,
    y: 280,
    width: 120,
    height: 120,
    above: "l2-far-valley",
    role: "Curiosity: wind-up key.",
  },
  {
    id: "workshop-window",
    sprite: "sprites/workshop-window.svg",
    // Design 5.3 puts this at (1020, 640), which is now behind the bridge deck.
    // Moved down into an arch of the ledge face. Deviation for your approval at Checkpoint 4a.
    x: 1000,
    y: 738,
    width: 86,
    height: 94,
    above: "l4-ledge",
    role: "Curiosity: workshop window with a friendly mechanic (moved from (1020, 640), see the note).",
  },
];

/** The three activity hotspots (design §5.3, REQ-R02-03). */
export const CRYPT_HOTSPOTS = {
  "repair-the-gears": { x: 690, y: 600 },
  "number-bridge": { x: 930, y: 620 },
  "balancing-machine": { x: 800, y: 360 },
} as const;

/** The opaque parts of L6 (rails, pistons), for the hotspot layout test. */
export const CRYPT_FOREGROUND_RECTS = [
  { id: "rail-bar", x: 0, y: 846, width: 1600, height: 54 },
  { id: "piston-left", x: 20, y: 770, width: 150, height: 130 },
  { id: "piston-right", x: 1430, y: 770, width: 150, height: 130 },
] as const;

/** Decoded size of a painted layer, in bytes (RGBA, 4 bytes per pixel). */
export function decodedBytes(layer: CryptLayer): number {
  const w = Math.round(layer.box.width * layer.pxPerUnit);
  const h = Math.round(layer.box.height * layer.pxPerUnit);
  return w * h * 4;
}
