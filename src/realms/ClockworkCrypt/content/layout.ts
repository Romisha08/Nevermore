import type {
  Discoverable,
  LightingRigConfig,
  StagePoint,
} from "@core/realm/types";

import { CRYPT_HOTSPOTS, CRYPT_OVERLAYS } from "./layers";
import { CRYPT_INK } from "./palette";

// Where things sit on the Clockwork Crypt artboard (design §5.3, amendment A8).
// Hotspot and curiosity positions come from the layer manifest, so the art,
// the composite sheet and the game all read one source.

/** The three activity hotspots: the stopped machine, the bridge gap, the brass scale. */
export const HOTSPOTS = CRYPT_HOTSPOTS satisfies Record<string, StagePoint>;

/** Each hotspot's hit area, larger than the 124-unit minimum. */
export const HOTSPOT_HIT_DIAMETER = 132;

const at = (id: string): StagePoint => {
  const o = CRYPT_OVERLAYS.find((x) => x.id === id);
  if (!o) throw new Error(`no overlay ${id}`);
  return { x: o.x, y: o.y };
};

/** Each activity's close-up: the camera eases toward its object (zoom at most 1.35). */
export const FOCUS_ZOOM = 1.18;

/** Tick-Tock perches on the ledge rail right of the scale; his button is 70 units above his feet. */
export const TICK_TOCK_AT: StagePoint = { x: 940, y: 470 };
export const CHARACTER_BUTTON_OFFSET = 70;

/** The five curiosities (design §5.3 table; two positions moved at Checkpoint 4a, see layers.ts). */
export const CURIOSITIES: readonly Discoverable[] = [
  {
    id: "brass-bird",
    label: "Little brass bird",
    ...at("brass-bird"),
    reaction: "The brass bird flutters its wings and hops along.",
  },
  {
    id: "steam-valve",
    label: "Steam valve",
    ...at("steam-valve"),
    reaction: "Pfff! A soft puff of steam floats up.",
  },
  {
    id: "number-plaque",
    label: "Number plaque",
    ...at("number-plaque"),
    reaction: "The number turns. Tap again for the next one!",
  },
  {
    id: "wind-up-key",
    label: "Wind-up key",
    ...at("wind-up-key"),
    reaction: "The key turns three times, and a gear wiggles.",
  },
  {
    id: "workshop-window",
    label: "Workshop window",
    ...at("workshop-window"),
    reaction: "A tiny mechanic waves a little wrench at you!",
  },
];

/** Cool teal moonlight from the upper right, warm furnace light from below (design §5.3). */
export const CRYPT_LIGHTING: LightingRigConfig = {
  ambient: CRYPT_INK.teal,
  ambientOpacity: 0.12,
  beams: [
    {
      x: 1380,
      y: 40,
      width: 180,
      length: 620,
      angle: 24,
      color: CRYPT_INK.moon,
      opacity: 0.05,
    },
  ],
  glows: [
    { x: 690, y: 640, radius: 120, color: CRYPT_INK.amber, opacity: 0.16 },
    { x: 352, y: 652, radius: 70, color: CRYPT_INK.amber, opacity: 0.18 },
    { x: 1246, y: 652, radius: 70, color: CRYPT_INK.amber, opacity: 0.18 },
  ],
  rim: CRYPT_INK.brass,
};
