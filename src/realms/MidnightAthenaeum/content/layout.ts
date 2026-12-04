import type { ArtRect } from "@core/realm/hotspotLayout";
import type {
  Discoverable,
  LightingRigConfig,
  StagePoint,
} from "@core/realm/types";

import { ATH_INK } from "./palette";

// Where things sit on the Midnight Athenaeum artboard (design §5.2, §4.2,
// visual direction update): a circular library whose central dais holds the
// three activity books, each floating over its own stone pedestal.

/** Each book's hit area, larger than the 124-unit minimum (the column allows 140 for three). */
export const BOOK_HIT_DIAMETER = 140;

export const HOTSPOTS = {
  // The ivory and gold book on the left pedestal.
  "letter-hunt": { x: 665, y: 620 },
  // The teal book high on the slender centre pedestal, above the doorway.
  "words-come-alive": { x: 800, y: 360 },
  // The plum book on the right pedestal.
  "broken-storybook": { x: 935, y: 620 },
} as const satisfies Record<string, StagePoint>;

/** Where each book's name plaque sits (always visible, never on hover), clear of every other book. */
export const PLAQUES = {
  "letter-hunt": { x: 665, y: 762 },
  "words-come-alive": { x: 800, y: 474 },
  "broken-storybook": { x: 935, y: 762 },
} as const satisfies Record<string, StagePoint>;

/** Each close-up is its own room of the library, seen straight on (design §4.3). */
export const LOCATION_FOCUS = { x: 800, y: 470, zoom: 1.06 } as const;

/** Professor Quill perches on a brass wall bracket beside the centre book; his button is 70 units above his feet. */
export const QUILL_AT: StagePoint = { x: 945, y: 470 };
export const CHARACTER_BUTTON_OFFSET = 70;

/** The opaque parts of the L6 foreground (a few manuscripts in the bottom corners). */
export const FOREGROUND_RECTS: readonly ArtRect[] = [
  { id: "pages-left", x: 0, y: 800, width: 260, height: 100 },
  { id: "pages-right", x: 1360, y: 790, width: 240, height: 110 },
];

export const CURIOSITIES: readonly Discoverable[] = [
  {
    id: "candle",
    label: "Candle on the shelf",
    x: 1180,
    y: 600,
    reaction: "The flame stretches tall and glows warm.",
  },
  {
    id: "hidden-door",
    label: "Little door in the bookshelf",
    x: 380,
    y: 470,
    reaction: "A tiny room with a lamp! The door swings shut.",
  },
  {
    id: "globe",
    label: "Brass globe",
    x: 1230,
    y: 670,
    reaction: "The globe spins, and little lights travel round it.",
  },
  {
    id: "floating-book",
    label: "Book flying near the dome",
    x: 470,
    y: 230,
    reaction: "It flips open, and letters sparkle out!",
  },
  {
    id: "statue",
    label: "Stone scholar statue",
    x: 500,
    y: 640,
    reaction: "The statue turns a stone page and smiles.",
  },
];

export const ATH_LIGHTING: LightingRigConfig = {
  ambient: ATH_INK.tealDeep,
  ambientOpacity: 0.14,
  // Turquoise light falls from the sigil onto the dais.
  beams: [
    {
      x: 760,
      y: 200,
      width: 120,
      length: 560,
      angle: 10,
      color: ATH_INK.sigil,
      opacity: 0.07,
    },
    {
      x: 840,
      y: 200,
      width: 120,
      length: 560,
      angle: -10,
      color: ATH_INK.sigil,
      opacity: 0.07,
    },
  ],
  // Warm candlelight on the shelves either side.
  glows: [
    { x: 330, y: 560, radius: 80, color: ATH_INK.glow, opacity: 0.28 },
    { x: 1270, y: 560, radius: 80, color: ATH_INK.glow, opacity: 0.28 },
    { x: 1180, y: 600, radius: 60, color: ATH_INK.glow, opacity: 0.3 },
  ],
  rim: ATH_INK.gold,
};
