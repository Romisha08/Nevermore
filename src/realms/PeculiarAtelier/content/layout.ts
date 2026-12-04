import type { ArtRect } from "@core/realm/hotspotLayout";
import type {
  Discoverable,
  LightingRigConfig,
  StagePoint,
} from "@core/realm/types";

import { HUB_INK } from "./palette";

// Where things sit on the Peculiar Atelier artboard (design §5.5): a high, slightly tilted view
// over an invention district at night. The upper half is sky with airships and floating islands;
// the lower half is the workshop floor. The hotspots keep the approved §5.5 positions.

/** The workbench, the creature pod machine, and the shelf of colour bottles hung from a pipe. */
export const HOTSPOTS = {
  "impossible-invention": { x: 700, y: 640 },
  "peculiar-creature": { x: 920, y: 600 },
  "colour-alchemy": { x: 810, y: 350 },
} as const satisfies Record<string, StagePoint>;

/** Each hotspot's hit area, larger than the 124-unit minimum. */
export const HOTSPOT_HIT_DIAMETER = 132;

/** Each activity's close-up (zoom at most 1.35). */
export const FOCUS_ZOOM = 1.18;

/**
 * Barnaby stands on the workshop floor between the workbench and the pod, in front of his
 * Grand Inventorium; his button is 70 units above his feet, inside the central column.
 */
export const KEEPER_AT: StagePoint = { x: 800, y: 610 };
export const CHARACTER_BUTTON_OFFSET = 70;

/** Where the restored pieces appear (decorative). */
export const RESTORED = {
  /** The child's invention floats above the workshop. */
  invention: { x: 620, y: 470 },
  /** The child's creature peeks from its crate beside the pod. */
  creature: { x: 1110, y: 590 },
} as const satisfies Record<string, StagePoint>;

/** The opaque parts of the L6 foreground: paint jars, blueprints and gears along the bottom corners. */
export const FOREGROUND_RECTS: readonly ArtRect[] = [
  { id: "jars-bottom-left", x: 0, y: 790, width: 250, height: 110 },
  { id: "gears-bottom-right", x: 1360, y: 780, width: 240, height: 120 },
];

/** The five curiosities, at the approved design §5.5 positions. */
export const CURIOSITIES: readonly Discoverable[] = [
  {
    id: "weather-vane",
    label: "Weather vane",
    x: 1180,
    y: 230,
    reaction: "The weather vane spins, and its little bird flaps.",
  },
  {
    id: "bell",
    label: "Bell on a string",
    x: 400,
    y: 330,
    reaction: "The bell swings and rings softly. Ting!",
  },
  {
    id: "sketchbook",
    label: "Sketchbook",
    x: 1230,
    y: 640,
    reaction: "The pages flip, and the doodles wiggle!",
  },
  {
    id: "paint-jar",
    label: "Paint jar",
    x: 330,
    y: 700,
    reaction: "A drop of colour floats up and pops into glints.",
  },
  {
    id: "balloon-crate",
    label: "Balloon crate",
    x: 1020,
    y: 720,
    reaction: "A little balloon floats away, and a new one fills.",
  },
];

/** Golden afternoon-lamp light from the right, a warm pool on the workbench, dusty purple fill. */
export const ATELIER_LIGHTING: LightingRigConfig = {
  ambient: HUB_INK.violet,
  ambientOpacity: 0.12,
  beams: [
    {
      x: 1380,
      y: 120,
      width: 220,
      length: 720,
      angle: -38,
      color: HUB_INK.amberLight,
      opacity: 0.07,
    },
  ],
  glows: [
    { x: 700, y: 640, radius: 160, color: HUB_INK.amber, opacity: 0.16 },
    { x: 920, y: 600, radius: 110, color: HUB_INK.copper, opacity: 0.12 },
    { x: 810, y: 350, radius: 110, color: HUB_INK.glow, opacity: 0.12 },
    { x: 800, y: 240, radius: 160, color: HUB_INK.glass, opacity: 0.08 },
  ],
  rim: HUB_INK.copper,
};
