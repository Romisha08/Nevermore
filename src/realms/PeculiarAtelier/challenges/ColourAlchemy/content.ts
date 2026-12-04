import type { ContentPool } from "@core/realm/contentPicker";

import type { ColourId } from "../../content/colours";

// The Colour Alchemy's requests (design §6.15). Tier 1: primaries to secondaries. Tier 2: tints.
// Tier 3: tints and shades, plus an open round where any colour on any part is lovely.
// At least 6 per tier.

/** The four grey parts of the machine that can be painted. */
export const PAINT_PARTS = [
  { id: "balloon", name: "Balloon" },
  { id: "wing", name: "Wing" },
  { id: "wheel", name: "Wheel" },
  { id: "wall", name: "Mural wall" },
] as const;
export type PaintPart = (typeof PAINT_PARTS)[number]["id"];

export interface AlchemyRequest {
  id: string;
  /** null: an open round, any colour on any part. */
  colour: ColourId | null;
  part: PaintPart | null;
}

export const ALCHEMY_REQUESTS: ContentPool<AlchemyRequest> = {
  1: [
    { id: "green-balloon", colour: "green", part: "balloon" },
    { id: "orange-wheel", colour: "orange", part: "wheel" },
    { id: "purple-wing", colour: "purple", part: "wing" },
    { id: "green-wall", colour: "green", part: "wall" },
    { id: "orange-balloon", colour: "orange", part: "balloon" },
    { id: "purple-wheel", colour: "purple", part: "wheel" },
  ],
  2: [
    { id: "pink-balloon", colour: "pink", part: "balloon" },
    { id: "light-blue-wing", colour: "light-blue", part: "wing" },
    { id: "cream-wall", colour: "cream", part: "wall" },
    { id: "pink-wheel", colour: "pink", part: "wheel" },
    { id: "light-blue-balloon", colour: "light-blue", part: "balloon" },
    { id: "cream-wing", colour: "cream", part: "wing" },
  ],
  3: [
    { id: "deep-orange-balloon", colour: "deep-orange", part: "balloon" },
    { id: "deep-green-wing", colour: "deep-green", part: "wing" },
    { id: "deep-purple-wall", colour: "deep-purple", part: "wall" },
    { id: "mint-wheel", colour: "mint", part: "wheel" },
    { id: "peach-balloon", colour: "peach", part: "balloon" },
    { id: "open", colour: null, part: null },
  ],
};
