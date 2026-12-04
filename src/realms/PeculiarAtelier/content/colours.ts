import type { RealmPalette } from "@core/realm/types";

// The Colour Alchemy's colours (design §6.15): names, patterns and art values. Content colours
// live here, not in the global tokens. Every colour is always shown with its name and its
// pattern as well as its colour, so no meaning depends on colour alone (REQ-R04-08).

export type ColourId =
  | "red"
  | "yellow"
  | "blue"
  | "white"
  | "midnight"
  | "orange"
  | "green"
  | "purple"
  | "pink"
  | "light-blue"
  | "cream"
  | "peach"
  | "mint"
  | "lavender"
  | "grey"
  | "cocoa"
  | "deep-red"
  | "deep-yellow"
  | "deep-blue"
  | "deep-orange"
  | "deep-green"
  | "deep-purple";

export type PatternId =
  | "spots"
  | "stripes"
  | "stars"
  | "waves"
  | "dots"
  | "checks"
  | "zigzag"
  | "rings";

export interface ColourInfo {
  id: ColourId;
  /** Child-facing name, shown on the name plate and read aloud by screen readers. */
  name: string;
  pattern: PatternId;
  /** A darker band is drawn over the pattern for deep shades. */
  deep: boolean;
}

/** Art values (decoration only; the name and pattern carry the meaning). */
export const COLOUR_ART = {
  red: "#C8474B",
  yellow: "#F2C94C",
  blue: "#3F6FC2",
  white: "#F3EEE2",
  midnight: "#26213D",
  orange: "#E8803A",
  green: "#4FA060",
  purple: "#8A4FB0",
  pink: "#E89AB0",
  "light-blue": "#9CC4EC",
  cream: "#F2E2B0",
  peach: "#F2B48E",
  mint: "#A8DDB8",
  lavender: "#C6B2E4",
  grey: "#9A97A6",
  cocoa: "#8A5A3C",
  "deep-red": "#7E2630",
  "deep-yellow": "#A88A24",
  "deep-blue": "#22386E",
  "deep-orange": "#A44E1C",
  "deep-green": "#2A5E36",
  "deep-purple": "#4E2A68",
} as const satisfies RealmPalette & Record<ColourId, string>;

export const COLOURS: Readonly<Record<ColourId, ColourInfo>> = {
  red: { id: "red", name: "Ruby red", pattern: "spots", deep: false },
  yellow: { id: "yellow", name: "Sunbeam yellow", pattern: "stars", deep: false },
  blue: { id: "blue", name: "Sapphire blue", pattern: "waves", deep: false },
  white: { id: "white", name: "Moonmilk white", pattern: "dots", deep: false },
  midnight: { id: "midnight", name: "Midnight", pattern: "rings", deep: true },
  orange: { id: "orange", name: "Orange", pattern: "stripes", deep: false },
  green: { id: "green", name: "Green", pattern: "checks", deep: false },
  purple: { id: "purple", name: "Purple", pattern: "zigzag", deep: false },
  pink: { id: "pink", name: "Pink", pattern: "spots", deep: false },
  "light-blue": { id: "light-blue", name: "Light blue", pattern: "waves", deep: false },
  cream: { id: "cream", name: "Cream", pattern: "stars", deep: false },
  peach: { id: "peach", name: "Peach", pattern: "stripes", deep: false },
  mint: { id: "mint", name: "Mint", pattern: "checks", deep: false },
  lavender: { id: "lavender", name: "Lavender", pattern: "zigzag", deep: false },
  grey: { id: "grey", name: "Cloud grey", pattern: "dots", deep: false },
  cocoa: { id: "cocoa", name: "Cocoa brown", pattern: "rings", deep: false },
  "deep-red": { id: "deep-red", name: "Dark red", pattern: "spots", deep: true },
  "deep-yellow": { id: "deep-yellow", name: "Dark gold", pattern: "stars", deep: true },
  "deep-blue": { id: "deep-blue", name: "Dark blue", pattern: "waves", deep: true },
  "deep-orange": { id: "deep-orange", name: "Dark orange", pattern: "stripes", deep: true },
  "deep-green": { id: "deep-green", name: "Dark green", pattern: "checks", deep: true },
  "deep-purple": { id: "deep-purple", name: "Dark purple", pattern: "zigzag", deep: true },
};

export const ALL_COLOUR_IDS = Object.keys(COLOURS) as ColourId[];

/** The five bottles on the shelf (design §6.15), with the names Barnaby gives them. */
export const BOTTLES = [
  { id: "red", label: "Ruby" },
  { id: "yellow", label: "Sunbeam" },
  { id: "blue", label: "Sapphire" },
  { id: "white", label: "Moonmilk" },
  { id: "midnight", label: "Midnight" },
] as const satisfies readonly { id: ColourId; label: string }[];

export type BottleId = (typeof BOTTLES)[number]["id"];

export function isColourId(value: unknown): value is ColourId {
  return typeof value === "string" && value in COLOURS;
}
