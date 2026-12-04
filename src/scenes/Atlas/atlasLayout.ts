import { REALM_IDS } from "@core/types/realm";
import type { RealmId } from "@core/types/realm";

// ═══════════════════════════════════════════════════════════════════════════
// Enchanted Atlas world layout (design §4, §4.11). Everything here is data in
// world units on a 2200 × 2200 artboard. Art, hit areas, roads and decoration
// are placed from this one file, never baked into the art (REQ-A14-02, A14-04).
// ═══════════════════════════════════════════════════════════════════════════

export const WORLD_SIZE = 2200;
/**
 * The box the camera fits to the stage at the overview, centred on the castle.
 * As built (Spec 03 composition fix): it hugs the archipelago (land spans about
 * x 80–2120 and y 170–2030) instead of the full 2100-unit square, so the map
 * fills the window height instead of leaving a wide band of plain sea. Every
 * kingdom, the castle, the islets and the ship tracks stay inside it.
 */
export const FIT_WIDTH = 2060;
export const FIT_HEIGHT = 1920;
export const WORLD_CENTER: Point = { x: 1100, y: 1100 };
export const RING_RADIUS = 700;
export const KINGDOM_HIT_RADIUS = 170;
export const CASTLE_HIT_RADIUS = 190;
/** How far a kingdom island floats up while its details show, in world units (about 13 px on a 1080p screen). */
export const KINGDOM_LIFT = 24;
/** Kingdom labels show when the overview scale is at least this (design §5.7). */
export const LABELS_MIN_SCALE = 0.26;
/** Pan and zoom controls show when the overview scale is below this (design §5.10). */
export const ZOOM_UI_MAX_SCALE = 0.3;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 2.5;
/** The camera may show this much beyond the world edge (design §9.4). */
export const WORLD_MARGIN = 100;
/** Where the road crosses the water: distance from the castle centre. */
export const BRIDGE_RADIUS = 325;

export interface Point {
  x: number;
  y: number;
}

/** A box in world units. */
export interface ArtBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type SpriteKind =
  | "spore"
  | "page"
  | "gear"
  | "steam"
  | "petal"
  | "vane"
  | "balloon"
  | "smoke"
  | "boat"
  | "lamp"
  | "ship-a"
  | "ship-b";

export type SpriteMotion =
  | "float"
  | "gear-turn"
  | "steam-rise"
  | "sway"
  | "drift"
  | "ship-bob"
  | "glow-pulse";

export interface SpritePlacement {
  id: string;
  kind: SpriteKind;
  box: ArtBox;
  motion: SpriteMotion;
  durationS: number;
  delayS: number;
}

export interface KingdomPlacement {
  id: RealmId;
  /** Reading order, 0 to 5, clockwise from the Whispering Wilds. Not shown on screen. */
  order: number;
  /** Degrees clockwise from north. */
  angle: number;
  center: Point;
  hit: { x: number; y: number; r: number };
  /** The kingdom's 640 × 640 art box. */
  box: ArtBox;
  landmark: string;
  /** Road start (castle gate), bridge centre and road end (landmark foot). */
  roadStart: Point;
  bridgeCenter: Point;
  /** Direction of the road at the bridge, in degrees. */
  bridgeAngle: number;
  roadEnd: Point;
  /** Cubic Bézier control points P0..P3 of the road. */
  road: [Point, Point, Point, Point];
  roadPath: string;
  sprites: SpritePlacement[];
}

const ANGLES: Record<RealmId, number> = {
  "whispering-wilds": 330,
  "midnight-athenaeum": 30,
  "clockwork-crypt": 90,
  "thornveil-conservatory": 150,
  "peculiar-atelier": 210,
  "hollow-hearth": 270,
};

const LANDMARKS: Record<RealmId, string> = {
  "whispering-wilds": "Ancient Whispering Tree",
  "midnight-athenaeum": "Towering gothic library",
  "clockwork-crypt": "Grand Clockhouse",
  "thornveil-conservatory": "Moonflower Conservatory",
  "peculiar-atelier": "Grand Inventorium",
  "hollow-hearth": "Hollow Hearth Mansion",
};

const KINGDOM_BOX = 640;
const CASTLE_BOX = 560;

export const CASTLE_BOX_ART: ArtBox = {
  x: WORLD_CENTER.x - CASTLE_BOX / 2,
  y: WORLD_CENTER.y - CASTLE_BOX / 2,
  w: CASTLE_BOX,
  h: CASTLE_BOX,
};

export const CASTLE_PLACEMENT = {
  center: WORLD_CENTER,
  hit: { x: WORLD_CENTER.x, y: WORLD_CENTER.y - 40, r: CASTLE_HIT_RADIUS },
  box: CASTLE_BOX_ART,
};

/** Unit vector for a clockwise-from-north angle in degrees. */
export function unitVector(angleDeg: number): Point {
  const a = (angleDeg * Math.PI) / 180;
  return { x: Math.sin(a), y: -Math.cos(a) };
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

function cubicPoint(b: [Point, Point, Point, Point], t: number): Point {
  const u = 1 - t;
  const w0 = u * u * u;
  const w1 = 3 * u * u * t;
  const w2 = 3 * u * t * t;
  const w3 = t * t * t;
  return {
    x: w0 * b[0].x + w1 * b[1].x + w2 * b[2].x + w3 * b[3].x,
    y: w0 * b[0].y + w1 * b[1].y + w2 * b[2].y + w3 * b[3].y,
  };
}

/** A point on a placement's road, `t` from 0 (castle gate) to 1 (landmark foot). */
export function roadPointAt(
  road: [Point, Point, Point, Point],
  t: number,
): Point {
  return cubicPoint(road, t);
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function buildRoad(
  index: number,
  center: Point,
  u: Point,
): [Point, Point, Point, Point] {
  const p0 = { x: WORLD_CENTER.x + u.x * 120, y: WORLD_CENTER.y + u.y * 120 };
  const p3 = { x: center.x - u.x * 50, y: center.y - u.y * 50 };
  const length = distance(p0, p3);
  const n = { x: -u.y, y: u.x };
  const side = index % 2 === 0 ? 1 : -1;
  const along = 0.3 * length;
  const across = 0.12 * length * side;
  const p1 = {
    x: p0.x + u.x * along + n.x * across,
    y: p0.y + u.y * along + n.y * across,
  };
  const p2 = {
    x: p3.x - u.x * along - n.x * across,
    y: p3.y - u.y * along - n.y * across,
  };
  return [p0, p1, p2, p3];
}

/** Find the road point whose distance from the castle centre is `radius`. */
function roadAtRadius(
  road: [Point, Point, Point, Point],
  radius: number,
): { point: Point; angle: number } {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (distance(cubicPoint(road, mid), WORLD_CENTER) < radius) lo = mid;
    else hi = mid;
  }
  const t = (lo + hi) / 2;
  const here = cubicPoint(road, t);
  const ahead = cubicPoint(road, Math.min(1, t + 0.01));
  const angle =
    (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;
  return {
    point: { x: round1(here.x), y: round1(here.y) },
    angle: round1(angle),
  };
}

function pathOf(road: [Point, Point, Point, Point]): string {
  const [a, b, c, d] = road;
  return `M ${round1(a.x)} ${round1(a.y)} C ${round1(b.x)} ${round1(b.y)}, ${round1(c.x)} ${round1(c.y)}, ${round1(d.x)} ${round1(d.y)}`;
}

function box(cx: number, cy: number, w: number, h: number): ArtBox {
  return { x: round1(cx - w / 2), y: round1(cy - h / 2), w, h };
}

/** Small animated sprites for each kingdom, in world units (design §3.5, §7.3). */
function spritesFor(id: RealmId, c: Point): SpritePlacement[] {
  const s = (
    key: string,
    kind: SpriteKind,
    dx: number,
    dy: number,
    size: number,
    motion: SpriteMotion,
    durationS: number,
    delayS: number,
  ): SpritePlacement => ({
    id: `${id}-${key}`,
    kind,
    box: box(c.x + dx, c.y + dy, size, size),
    motion,
    durationS,
    delayS,
  });
  switch (id) {
    case "whispering-wilds":
      return [
        s("spore-1", "spore", -90, -150, 28, "float", 4, 0),
        s("spore-2", "spore", 70, -120, 24, "float", 5, 1.2),
        s("spore-3", "spore", -30, -40, 22, "float", 6, 2.4),
      ];
    case "midnight-athenaeum":
      return [
        s("page-1", "page", -60, -200, 34, "float", 4, 0),
        s("page-2", "page", 40, -170, 30, "float", 5, 1),
        s("page-3", "page", 90, -230, 28, "float", 6, 2),
      ];
    case "clockwork-crypt":
      return [
        s("gear-1", "gear", -85, 70, 120, "gear-turn", 70, 0),
        s("gear-2", "gear", 120, 20, 84, "gear-turn", 90, 0),
        s("steam-1", "steam", -150, -90, 56, "steam-rise", 6, 0),
        s("steam-2", "steam", 70, -140, 52, "steam-rise", 7, 2),
        s("steam-3", "steam", 150, -70, 48, "steam-rise", 5.5, 3.5),
      ];
    case "thornveil-conservatory":
      return [
        s("petal-1", "petal", -80, -120, 30, "drift", 7, 0),
        s("petal-2", "petal", 90, -90, 26, "drift", 6, 1.5),
        s("petal-3", "petal", 10, -170, 28, "drift", 8, 3),
      ];
    case "peculiar-atelier":
      return [
        s("vane-1", "vane", 30, -215, 56, "sway", 6, 0),
        s("balloon-1", "balloon", 130, -150, 96, "float", 5.5, 0),
      ];
    case "hollow-hearth":
      return [
        s("smoke-1", "smoke", -20, -170, 52, "steam-rise", 6, 0),
        s("smoke-2", "smoke", 60, -150, 46, "steam-rise", 7, 2.5),
        s("boat-1", "boat", 120, 82, 56, "ship-bob", 6, 0),
      ];
  }
}

function buildPlacement(id: RealmId, order: number): KingdomPlacement {
  const angle = ANGLES[id];
  const u = unitVector(angle);
  const center = {
    x: round1(WORLD_CENTER.x + u.x * RING_RADIUS),
    y: round1(WORLD_CENTER.y + u.y * RING_RADIUS),
  };
  const road = buildRoad(order, center, u);
  const bridge = roadAtRadius(road, BRIDGE_RADIUS);
  return {
    id,
    order,
    angle,
    center,
    hit: { x: center.x, y: center.y - 20, r: KINGDOM_HIT_RADIUS },
    box: box(center.x, center.y, KINGDOM_BOX, KINGDOM_BOX),
    landmark: LANDMARKS[id],
    roadStart: { x: round1(road[0].x), y: round1(road[0].y) },
    bridgeCenter: bridge.point,
    bridgeAngle: bridge.angle,
    roadEnd: { x: round1(road[3].x), y: round1(road[3].y) },
    road,
    roadPath: pathOf(road),
    sprites: spritesFor(id, center),
  };
}

/** The six kingdoms in reading order (clockwise from the Whispering Wilds). */
export const KINGDOMS: readonly KingdomPlacement[] = REALM_IDS.map(
  (id, order) => buildPlacement(id, order),
);

export const KINGDOM_BY_ID: Record<RealmId, KingdomPlacement> =
  Object.fromEntries(KINGDOMS.map((k) => [k.id, k])) as Record<
    RealmId,
    KingdomPlacement
  >;

export const READING_ORDER: readonly RealmId[] = KINGDOMS.map((k) => k.id);

/** The ring bridge between each pair of neighbouring kingdoms (a closed loop, no start or end). */
export interface RingBridge {
  id: string;
  center: Point;
  /** Angle of the span in degrees (along the line between the two kingdoms' coasts). */
  angle: number;
}

export const RING_BRIDGES: readonly RingBridge[] = KINGDOMS.map((k, i) => {
  const next = KINGDOMS[(i + 1) % KINGDOMS.length];
  return {
    id: `${k.id}--${next.id}`,
    center: {
      x: round1((k.center.x + next.center.x) / 2),
      y: round1((k.center.y + next.center.y) / 2),
    },
    angle: round1(
      (Math.atan2(next.center.y - k.center.y, next.center.x - k.center.x) *
        180) /
        Math.PI,
    ),
  };
});

// ─── Decoration (design §4.8): none of it is interactive ────────────────────

export interface Islet {
  id: string;
  label: string;
  center: Point;
}

export const ISLETS: readonly Islet[] = [
  {
    id: "ruined-tower",
    label: "Ruined tower islet",
    center: { x: 300, y: 330 },
  },
  { id: "lighthouse", label: "Lighthouse islet", center: { x: 1930, y: 330 } },
  {
    id: "standing-stones",
    label: "Standing-stones islet",
    center: { x: 1930, y: 1880 },
  },
  { id: "moon-gate", label: "Moon-gate islet", center: { x: 270, y: 1850 } },
  {
    id: "sunken-clock",
    label: "Sunken clock face",
    center: { x: 2000, y: 1400 },
  },
  {
    id: "lantern-shrine",
    label: "Lantern shrine",
    center: { x: 1100, y: 345 },
  },
];

/** Where the lighthouse lamp sits (world units). */
export const LIGHTHOUSE_LAMP: SpritePlacement = {
  id: "lighthouse-lamp",
  kind: "lamp",
  box: box(1930, 292, 70, 70),
  motion: "glow-pulse",
  durationS: 5,
  delayS: 0,
};

export interface ShipTrack {
  id: string;
  kind: "ship-a" | "ship-b";
  from: Point;
  to: Point;
  /** Size of the ship sprite box. */
  size: number;
  /** Sail leg duration in seconds. */
  durationS: number;
  delayS: number;
}

export const SHIP_TRACKS: readonly ShipTrack[] = [
  {
    id: "ship-north",
    kind: "ship-a",
    from: { x: 900, y: 220 },
    to: { x: 1300, y: 250 },
    size: 110,
    durationS: 80,
    delayS: 0,
  },
  {
    id: "ship-east",
    kind: "ship-b",
    from: { x: 2040, y: 640 },
    to: { x: 2010, y: 900 },
    size: 100,
    durationS: 70,
    delayS: -20,
  },
  {
    id: "ship-west",
    kind: "ship-a",
    from: { x: 160, y: 1560 },
    to: { x: 180, y: 1320 },
    size: 100,
    durationS: 75,
    delayS: -35,
  },
  {
    id: "ship-south",
    kind: "ship-b",
    from: { x: 1000, y: 2030 },
    to: { x: 1300, y: 2000 },
    size: 110,
    durationS: 90,
    delayS: -10,
  },
];

export interface FogBand {
  id: string;
  /** Vertical centre in world units. */
  y: number;
  /** Height in world units. */
  height: number;
  /** Width in world units (wider than the world, so the drift never shows an edge). */
  width: number;
  opacity: number;
  durationS: number;
  delayS: number;
}

/**
 * Fog drifts only in the sea lanes between the kingdom rows, so it never
 * crosses a landmark or a hit circle (design §4.9). A test checks this.
 */
export const FOG_BANDS: readonly FogBand[] = [
  {
    id: "fog-top",
    y: 150,
    height: 200,
    width: 3000,
    opacity: 0.45,
    durationS: 70,
    delayS: -10,
  },
  {
    id: "fog-upper",
    y: 760,
    height: 180,
    width: 3200,
    opacity: 0.35,
    durationS: 45,
    delayS: 0,
  },
  {
    id: "fog-lower",
    y: 1385,
    height: 180,
    width: 3400,
    opacity: 0.3,
    durationS: 55,
    delayS: -18,
  },
  {
    id: "fog-bottom",
    y: 2010,
    height: 180,
    width: 3000,
    opacity: 0.4,
    durationS: 60,
    delayS: -34,
  },
];

/** The moon sits off the map to the upper right; the sea shader and CSS sea glint toward it. */
export const MOON_WORLD: Point = { x: 2300, y: -100 };
