import type { ArtRect } from "@core/realm/hotspotLayout";
import type {
  Discoverable,
  LightingRigConfig,
  StagePoint,
} from "@core/realm/types";

import { WILDS_INK } from "./palette";

// Where things sit on the Whispering Wilds artboard (design §5.1, §4.2).

export const HOTSPOTS = {
  // The START HERE headstone at the foot of the trail.
  "lost-forest-paths": { x: 660, y: 690 },
  // The low branch where the fireflies rest.
  "firefly-sequence": { x: 920, y: 470 },
  // The carved face of the Whispering Tree.
  "ancient-tree-riddles": { x: 800, y: 340 },
} as const satisfies Record<string, StagePoint>;

/** Each close-up is its own location, seen straight on with a gentle push in (design §4.3). */
export const LOCATION_FOCUS = { x: 800, y: 450, zoom: 1.06 } as const;

/** Salem sits on a mossy boulder beside the trail; his "hear it again" button is 70 units above his feet. */
export const SALEM_AT: StagePoint = { x: 940, y: 720 };
export const CHARACTER_BUTTON_OFFSET = 70;

/** The opaque parts of the L6 foreground (FramingTrunks.tsx, Foreground). No hotspot may touch them. */
export const FOREGROUND_RECTS: readonly ArtRect[] = [
  { id: "ferns-left", x: 0, y: 720, width: 330, height: 180 },
  { id: "bridge", x: 180, y: 766, width: 320, height: 134 },
  { id: "ferns-right", x: 1270, y: 720, width: 330, height: 180 },
];

export const CURIOSITIES: readonly Discoverable[] = [
  {
    id: "mushroom-ring",
    label: "Ring of mushrooms",
    x: 420,
    y: 720,
    reaction: "The mushrooms light up one by one!",
  },
  {
    id: "owl",
    label: "Sleepy owl on a branch",
    x: 1180,
    y: 250,
    reaction: "The owl blinks and turns to look at you.",
  },
  {
    id: "pond",
    label: "Moonlit pond",
    x: 330,
    y: 610,
    reaction: "Ripples spread, and a water lily opens.",
  },
  {
    id: "lantern",
    label: "Hanging lantern",
    x: 1130,
    y: 430,
    reaction: "The lantern swings and glows brighter.",
  },
  {
    id: "house-door",
    label: "Little woodland door",
    x: 1240,
    y: 560,
    reaction: "A tiny mouse peeks out and waves hello!",
  },
];

export const WILDS_LIGHTING: LightingRigConfig = {
  ambient: WILDS_INK.forest,
  ambientOpacity: 0.18,
  beams: [
    {
      x: 470,
      y: 0,
      width: 220,
      length: 760,
      angle: -18,
      color: WILDS_INK.moon,
      opacity: 0.06,
    },
  ],
  glows: [
    { x: 300, y: 330, radius: 70, color: WILDS_INK.gold, opacity: 0.35 },
    { x: 1130, y: 430, radius: 70, color: WILDS_INK.gold, opacity: 0.35 },
  ],
  rim: WILDS_INK.moon,
};
