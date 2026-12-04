import type { ArtRect } from "@core/realm/hotspotLayout";
import type {
  Discoverable,
  LightingRigConfig,
  StagePoint,
} from "@core/realm/types";

import { THORNVEIL_INK } from "./palette";

// Where things sit on the Thornveil Conservatory artboard (design §5.4, owner's visual direction
// of 1 December 2026): a moonlit botanical garden in front of a great Victorian glasshouse. The
// three activity hotspots keep the approved §5.4 positions; each sits on its destination.

/** The three destinations' hotspots: the seed chamber, the glowing lily, the laboratory lamp. */
export const HOTSPOTS = {
  "grow-the-moonflower": { x: 800, y: 650 },
  "perfect-habitat": { x: 680, y: 420 },
  "shadow-experiment": { x: 930, y: 430 },
} as const satisfies Record<string, StagePoint>;

/** Each hotspot's hit area, larger than the 124-unit minimum. */
export const HOTSPOT_HIT_DIAMETER = 132;

/** Each activity's close-up: the camera eases toward its destination (zoom at most 1.35). */
export const FOCUS_ZOOM = 1.18;

/** The keeper stands on the left path between the pond and the vault; her button is 70 units above her feet. */
export const KEEPER_AT: StagePoint = { x: 656, y: 630 };
export const CHARACTER_BUTTON_OFFSET = 70;

/** The opaque parts of the L6 foreground: leaves and blossoms in the four corners. */
export const FOREGROUND_RECTS: readonly ArtRect[] = [
  { id: "leaves-bottom-left", x: 0, y: 700, width: 330, height: 200 },
  { id: "leaves-bottom-right", x: 1270, y: 690, width: 330, height: 210 },
  { id: "leaves-top-left", x: 0, y: 0, width: 260, height: 140 },
  { id: "leaves-top-right", x: 1340, y: 0, width: 260, height: 150 },
];

/** The five curiosities, at the approved design §5.4 positions. */
export const CURIOSITIES: readonly Discoverable[] = [
  {
    id: "fern",
    label: "Fern in a pot",
    x: 400,
    y: 640,
    reaction: "The fern unrolls its fronds, then curls up again.",
  },
  {
    id: "butterfly",
    label: "Butterfly",
    x: 1000,
    y: 300,
    reaction: "The butterfly lands nearby, then flutters on.",
  },
  {
    id: "fountain",
    label: "Fountain",
    x: 1180,
    y: 560,
    reaction: "Whoosh! The fountain splashes up high and sparkles.",
  },
  {
    id: "statue",
    label: "Mossy statue",
    x: 320,
    y: 440,
    reaction: "A little flower blooms on the statue’s head!",
  },
  {
    id: "planter",
    label: "Hanging planter",
    x: 880,
    y: 190,
    reaction: "The planter swings, and three shiny drops fall.",
  },
];

/** Cool moonlight from the upper right; amber from the glasshouse, turquoise from the pond. */
export const THORNVEIL_LIGHTING: LightingRigConfig = {
  ambient: THORNVEIL_INK.tealDeep,
  ambientOpacity: 0.12,
  beams: [
    {
      x: 1150,
      y: 0,
      width: 200,
      length: 640,
      angle: 22,
      color: THORNVEIL_INK.moon,
      opacity: 0.06,
    },
    {
      x: 1330,
      y: 0,
      width: 160,
      length: 560,
      angle: 26,
      color: THORNVEIL_INK.moon,
      opacity: 0.05,
    },
  ],
  glows: [
    { x: 800, y: 300, radius: 180, color: THORNVEIL_INK.amber, opacity: 0.12 },
    {
      x: 630,
      y: 430,
      radius: 120,
      color: THORNVEIL_INK.turquoise,
      opacity: 0.16,
    },
    {
      x: 800,
      y: 650,
      radius: 90,
      color: THORNVEIL_INK.budGreen,
      opacity: 0.16,
    },
    {
      x: 980,
      y: 420,
      radius: 70,
      color: THORNVEIL_INK.amberLight,
      opacity: 0.16,
    },
  ],
  rim: THORNVEIL_INK.moon,
};
