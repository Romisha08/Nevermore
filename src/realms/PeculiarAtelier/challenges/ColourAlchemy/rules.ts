import { COLOURS } from "../../content/colours";
import type { BottleId, ColourId } from "../../content/colours";

// The Colour Alchemy's mixing model (design §6.15). Pure, symmetric and total: any two colours
// give exactly one named colour, whichever order they are poured in.
//
// Red + Yellow = orange, Yellow + Blue = green, Red + Blue = purple; a colour + Moonmilk white =
// its tint; a colour + Midnight = a deeper shade; a colour with itself = itself. A primary with
// a secondary it is part of keeps the secondary; any other pair of hues makes cocoa brown.

const PRIMARY_PAIRS: Readonly<Partial<Record<string, ColourId>>> = {
  "red+yellow": "orange",
  "blue+yellow": "green",
  "blue+red": "purple",
};

const CONTAINS: Readonly<Partial<Record<string, ColourId>>> = {
  "orange+red": "orange",
  "orange+yellow": "orange",
  "green+yellow": "green",
  "blue+green": "green",
  "purple+red": "purple",
  "blue+purple": "purple",
};

const TINT: Partial<Record<ColourId, ColourId>> = {
  red: "pink",
  blue: "light-blue",
  yellow: "cream",
  orange: "peach",
  green: "mint",
  purple: "lavender",
  "deep-red": "red",
  "deep-yellow": "yellow",
  "deep-blue": "blue",
  "deep-orange": "orange",
  "deep-green": "green",
  "deep-purple": "purple",
  grey: "white",
  cocoa: "peach",
  midnight: "grey",
};

const DEEPEN: Partial<Record<ColourId, ColourId>> = {
  red: "deep-red",
  yellow: "deep-yellow",
  blue: "deep-blue",
  orange: "deep-orange",
  green: "deep-green",
  purple: "deep-purple",
  white: "grey",
  pink: "red",
  "light-blue": "blue",
  cream: "yellow",
  peach: "orange",
  mint: "green",
  lavender: "purple",
  grey: "midnight",
};

/** Mixes two colours. Symmetric (the order never matters) and total. */
export function mix(a: ColourId, b: ColourId): ColourId {
  if (a === b) return a;
  const [x, y] = [a, b].sort() as [ColourId, ColourId];
  if (x === "midnight" || y === "midnight") {
    const other = x === "midnight" ? y : x;
    return DEEPEN[other] ?? other;
  }
  if (x === "white" || y === "white") {
    const other = x === "white" ? y : x;
    return TINT[other] ?? other;
  }
  const key = `${x}+${y}`;
  return PRIMARY_PAIRS[key] ?? CONTAINS[key] ?? "cocoa";
}

/** The bottles to pour, in order, to make a colour (for hints and Whistle's pour). */
export const RECIPES: Partial<Record<ColourId, readonly BottleId[]>> = {
  orange: ["red", "yellow"],
  green: ["yellow", "blue"],
  purple: ["red", "blue"],
  pink: ["red", "white"],
  "light-blue": ["blue", "white"],
  cream: ["yellow", "white"],
  peach: ["red", "yellow", "white"],
  mint: ["yellow", "blue", "white"],
  lavender: ["red", "blue", "white"],
  "deep-orange": ["red", "yellow", "midnight"],
  "deep-green": ["yellow", "blue", "midnight"],
  "deep-purple": ["red", "blue", "midnight"],
  "deep-blue": ["blue", "midnight"],
  "deep-red": ["red", "midnight"],
};

/** Pours a list of bottles into the glass, one after another. */
export function pour(bottles: readonly ColourId[]): ColourId | null {
  if (bottles.length === 0) return null;
  const [first, ...rest] = bottles as readonly [ColourId, ...ColourId[]];
  return rest.reduce<ColourId>((glass, b) => mix(glass, b), first);
}

/** "Orange: Ruby and Sunbeam". */
export function plateFor(colour: ColourId, poured: readonly string[]): string {
  const name = COLOURS[colour].name;
  return poured.length >= 2 ? `${name}: ${poured.join(" and ")}` : name;
}
