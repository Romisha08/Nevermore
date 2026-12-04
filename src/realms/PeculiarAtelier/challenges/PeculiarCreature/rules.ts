import type { Tier } from "@core/realm/types";

import { COLOURS } from "../../content/colours";
import type { ColourId } from "../../content/colours";
import { CREATURE_REACTIONS } from "../../content/lines";
import {
  BODIES,
  CREATURE_COLOURS,
  CREATURE_NAMES,
  DECORATIONS,
  EARS,
  EYES,
  NONE,
  TAILS,
  WINGS,
  known,
  nameOf,
} from "../../content/parts";
import type { Option } from "../../content/parts";

// Design a Peculiar Creature (design §6.14). Pure: one creature over four rounds, and any
// combination is valid. Tiers change only how many features each carousel offers.

export type Feature =
  | "body"
  | "eyes"
  | "ears"
  | "wings"
  | "tail"
  | "colour"
  | "decoration"
  | "name";

export type CreatureDraft = Record<Feature, string | null>;

export const EMPTY_DRAFT: CreatureDraft = {
  body: null,
  eyes: null,
  ears: null,
  wings: null,
  tail: null,
  colour: null,
  decoration: null,
  name: null,
};

/** Which carousels each round shows (design §6.14). */
export const ROUND_FEATURES: readonly (readonly Feature[])[] = [
  ["body", "eyes"],
  ["ears", "wings", "tail"],
  ["colour", "decoration"],
  ["name"],
];

/** Ears, wings and tail may be left out: their carousels offer "none". */
export const OPTIONAL: ReadonlySet<Feature> = new Set([
  "ears",
  "wings",
  "tail",
]);

export const FEATURE_NAMES: Readonly<Record<Feature, string>> = {
  body: "Body",
  eyes: "Eyes",
  ears: "Ears",
  wings: "Wings",
  tail: "Tail",
  colour: "Colour",
  decoration: "Something to wear",
  name: "Name",
};

const NONE_NAMES: Partial<Record<Feature, string>> = {
  ears: "No ears",
  wings: "No wings",
  tail: "No tail",
};

const colourOptions: readonly Option[] = CREATURE_COLOURS.map((id) => ({
  id,
  name: COLOURS[id].name,
}));
const nameOptions: readonly Option[] = CREATURE_NAMES.map((n) => ({
  id: n,
  name: n,
}));

export const FEATURE_OPTIONS: Readonly<Record<Feature, readonly Option[]>> = {
  body: BODIES,
  eyes: EYES,
  ears: EARS,
  wings: WINGS,
  tail: TAILS,
  colour: colourOptions,
  decoration: DECORATIONS,
  name: nameOptions,
};

/** How many choices a carousel shows at each tier (design §6.14: 3, 4, then all). */
export function optionCount(tier: Tier, total: number): number {
  return tier === 1
    ? Math.min(3, total)
    : tier === 2
      ? Math.min(4, total)
      : total;
}

/** The choices a carousel offers this round: a seeded slice of the list, plus "none" where allowed. */
export function offered(feature: Feature, tier: Tier, seed: number): Option[] {
  const list = FEATURE_OPTIONS[feature];
  const start = list.length === 0 ? 0 : seed % list.length;
  const rotated = [...list.slice(start), ...list.slice(0, start)];
  const shown = rotated.slice(0, optionCount(tier, list.length));
  return OPTIONAL.has(feature)
    ? [...shown, { id: NONE, name: NONE_NAMES[feature] ?? "None" }]
    : shown;
}

export function optionName(feature: Feature, id: string): string {
  if (id === NONE) return NONE_NAMES[feature] ?? "None";
  return nameOf(FEATURE_OPTIONS[feature], id);
}

/** The carousels of a round that are still blank. */
export function blanks(draft: CreatureDraft, round: number): Feature[] {
  return (ROUND_FEATURES[round] ?? []).filter((f) => draft[f] === null);
}

/** Whistle's suggestion for a blank carousel: the first choice on offer. */
export function suggestion(feature: Feature, tier: Tier, seed: number): string {
  return offered(feature, tier, seed)[0]?.id ?? NONE;
}

/** Barnaby's reaction to an unusual choice, if it has one (design §6.14). */
export function reactionFor(feature: Feature, id: string): string | null {
  return CREATURE_REACTIONS[`${feature}:${id}`] ?? null;
}

/** A recipe made safe to draw: unknown ids (old or damaged saves) fall back to defaults. */
export interface CreatureLook {
  body: string;
  eyes: string;
  ears: string;
  wings: string;
  tail: string;
  colour: ColourId;
  decoration: string;
  name: string;
}

export function lookOf(
  recipe: Partial<Record<Feature, string | null>>,
): CreatureLook {
  const colour = known(colourOptions, recipe.colour ?? "") as ColourId;
  return {
    body: known(BODIES, recipe.body ?? ""),
    eyes: known(EYES, recipe.eyes ?? ""),
    ears: known(EARS, recipe.ears ?? NONE, true),
    wings: known(WINGS, recipe.wings ?? NONE, true),
    tail: known(TAILS, recipe.tail ?? NONE, true),
    colour,
    decoration: known(DECORATIONS, recipe.decoration ?? ""),
    name:
      recipe.name &&
      CREATURE_NAMES.includes(recipe.name as (typeof CREATURE_NAMES)[number])
        ? recipe.name
        : CREATURE_NAMES[0],
  };
}

/** "A tall lavender creature with three eyes, butterfly wings and a fluffy tail." Live, as it grows. */
export function describeCreature(draft: CreatureDraft): string {
  const body = draft.body ? optionName("body", draft.body).toLowerCase() : "";
  const colour = draft.colour
    ? COLOURS[draft.colour as ColourId].name.toLowerCase()
    : "";
  const lead = [body, colour].filter(Boolean).join(" ");
  const parts: string[] = [];
  if (draft.eyes) parts.push(optionName("eyes", draft.eyes).toLowerCase());
  for (const f of ["ears", "wings", "tail"] as const) {
    const v = draft[f];
    if (v && v !== NONE)
      parts.push(
        `${f === "tail" ? "a " : ""}${optionName(f, v).toLowerCase()}`,
      );
  }
  if (draft.decoration)
    parts.push(`a ${optionName("decoration", draft.decoration).toLowerCase()}`);
  const named = draft.name ? `${draft.name}, a` : "A";
  const start = `${named} ${lead ? `${lead} ` : ""}creature`;
  if (parts.length === 0) return `${start}.`;
  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1] ?? ""}`;
  return `${start} with ${list}.`;
}
