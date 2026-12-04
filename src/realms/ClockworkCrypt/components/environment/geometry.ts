// Fixed points of the live parts, read from the vector layer art (artboard units).

/** The five empty sockets of the stopped machine (L4 art, layer origin 300, 270). */
export const MACHINE_SOCKETS = [634, 657, 680, 703, 726].map((x) => ({
  x,
  y: 639,
}));
/** The machine's small lamp (L4 art). */
export const MACHINE_LAMP = { x: 624, y: 572 } as const;
/** The pendulum hangs in front of the scale's pillar, between the two lower hotspots. */
export const PENDULUM = { x: 800, y: 474, length: 150 } as const;
/** The deck gap in the L5 art: x 870 to 990, deck top 612, bottom 642. */
export const BRIDGE_GAP = { x0: 870, x1: 990, top: 612, bottom: 642 } as const;

/**
 * The three activity structures (visual review after Phase 4): large clockwork objects built
 * into the scene at each activity, in place of the small task 4.1 badges. Decorative: the
 * shell's hotspot buttons stay the only controls, and the hotspot positions are unchanged.
 */
export const GEAR_FURNACE = {
  /** The big brass gear set into the right of the stopped machine, clear of the pendulum bob. */
  gear: { x: 740, y: 560, r: 44 },
  /** The arched furnace mouth below the socket row. */
  mouth: { x0: 636, y0: 650, x1: 744, y1: 692 },
} as const;

export const CLOCK_BRIDGE = {
  /** Two clock pillars at the ends of the deck gap. Spire tips at `spire`, clock centres at `clock`. */
  pillars: [
    { x0: 824, x1: 870 },
    { x0: 988, x1: 1034 },
  ],
  spire: 452,
  clock: 500,
  clockR: 20,
  bottom: 662,
  /** The lintel between the pillars, just below Tick-Tock's perch. */
  lintel: { y0: 474, y1: 482 },
  /** The bright lantern at the starting point, standing on the deck at the left pillar. */
  lantern: { x: 842, y: 598 },
  /** Three glowing tiles on the deck past the right pillar, leading back to the gap. */
  tiles: [1046, 1082, 1118],
  tileW: 30,
  tileY: 598,
} as const;

export const GOLDEN_SCALE = {
  x: 800,
  beamY: 262,
  beamHalf: 88,
  dialR: 30,
  /** Pans hang above Tick-Tock's button circle (it starts at y 338). */
  panY: 318,
  panDx: 68,
  panW: 56,
  plinth: { x0: 758, x1: 842, y0: 428, y1: 446 },
} as const;

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** What each structure covers, as rectangles, for the layout tests and the numeral keep-out. */
export const ACTIVITY_STRUCTURES: Readonly<
  Record<
    "repair-the-gears" | "number-bridge" | "balancing-machine",
    readonly Rect[]
  >
> = {
  "repair-the-gears": [
    {
      x0: GEAR_FURNACE.gear.x - 50,
      y0: GEAR_FURNACE.gear.y - 50,
      x1: GEAR_FURNACE.gear.x + 50,
      y1: GEAR_FURNACE.gear.y + 50,
    },
    GEAR_FURNACE.mouth,
  ],
  "number-bridge": [
    ...CLOCK_BRIDGE.pillars.map((p) => ({
      x0: p.x0,
      y0: CLOCK_BRIDGE.spire,
      x1: p.x1,
      y1: CLOCK_BRIDGE.bottom,
    })),
    {
      x0: 847,
      y0: CLOCK_BRIDGE.lintel.y0,
      x1: 1011,
      y1: CLOCK_BRIDGE.lintel.y1,
    },
    {
      x0: CLOCK_BRIDGE.lantern.x - 16,
      y0: CLOCK_BRIDGE.lantern.y - 28,
      x1: CLOCK_BRIDGE.lantern.x + 16,
      y1: CLOCK_BRIDGE.lantern.y + 16,
    },
    { x0: 1046, y0: 592, x1: 1148, y1: 614 },
  ],
  "balancing-machine": [
    // Finial, dial, beam and the two hanging pans.
    {
      x0: GOLDEN_SCALE.x - GOLDEN_SCALE.panDx - 30,
      y0: 224,
      x1: GOLDEN_SCALE.x + GOLDEN_SCALE.panDx + 30,
      y1: 336,
    },
    // The post and the plinth on the ledge plate.
    {
      x0: GOLDEN_SCALE.plinth.x0,
      y0: 262,
      x1: GOLDEN_SCALE.plinth.x1,
      y1: GOLDEN_SCALE.plinth.y1,
    },
  ],
};
