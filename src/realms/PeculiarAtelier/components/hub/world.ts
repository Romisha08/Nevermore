import type { DetailLevel, RestorationLevel } from "@core/realm/types";
import type {
  Creation,
  SavedCreature,
  SavedInvention,
} from "@core/types/progress";

import type { ColourId } from "../../content/colours";
import type { AtelierSession } from "../../characters/atelierSession";

/** What the workshop shows, from progress (and the session) only (design §5.5 restoration table, REQ-R05-05). */
export interface AtelierWorld {
  /** `impossible-invention` done: the child's invention floats above the workshop. */
  inventionFloats: boolean;
  /** `peculiar-creature` done: the child's creature peeks from its crate and waves. */
  creaturePeeks: boolean;
  /** `colour-alchemy` done: the grey airship canvas and the mural take on the last colour mixed. */
  coloured: boolean;
  /** Level 2 and up (after the finale): the Grand Inventorium runs, airships rise, lamps glow. */
  awake: boolean;
  /** Level 3: paper shapes drift and the observatory dome opens its petals. */
  radiant: boolean;
}

export function atelierWorld(
  completed: ReadonlySet<string>,
  level: RestorationLevel,
): AtelierWorld {
  return {
    inventionFloats: completed.has("impossible-invention"),
    creaturePeeks: completed.has("peculiar-creature"),
    coloured: completed.has("colour-alchemy"),
    awake: level >= 2,
    radiant: level === 3,
  };
}

/** A friendly invention and creature for a child who has not saved one (design §5.5). */
export const DEFAULT_INVENTION: Pick<SavedInvention, "base" | "parts"> = {
  base: "basket",
  parts: ["top:balloon", "left:propeller", "right:wings"],
};
export const DEFAULT_CREATURE: Omit<SavedCreature, "kind" | "id"> = {
  body: "round",
  eyes: "two",
  ears: "bunny",
  wings: "none",
  tail: "fluffy",
  colour: "lavender",
  decoration: "scarf",
  name: "Pip",
};
export const DEFAULT_COLOUR: ColourId = "orange";

/** The last saved one of a kind, if any. */
function lastOf<K extends Creation["kind"]>(
  creations: readonly Creation[],
  kind: K,
): Extract<Creation, { kind: K }> | null {
  for (let i = creations.length - 1; i >= 0; i--) {
    const c = creations[i];
    if (c.kind === kind) return c as Extract<Creation, { kind: K }>;
  }
  return null;
}

/** Which invention floats: the last saved, else the last built this visit, else the default. */
export function shownInvention(
  creations: readonly Creation[],
  session: AtelierSession,
): Pick<SavedInvention, "base" | "parts"> {
  const saved = lastOf(creations, "invention");
  if (saved) return saved;
  if (session.lastInvention)
    return {
      base: session.lastInvention.base,
      parts: session.lastInvention.parts,
    };
  return DEFAULT_INVENTION;
}

/** Which creature peeks: the last saved, else the default. */
export function shownCreature(
  creations: readonly Creation[],
): Omit<SavedCreature, "kind" | "id"> {
  return lastOf(creations, "creature") ?? DEFAULT_CREATURE;
}

/** How much may move (design §5.5: about 30 animated; lite 1 airship and 3 motes). */
export interface MotionBudget {
  any: boolean;
  full: boolean;
  airships: number;
  motes: number;
  /** Floating islands bob (6 s). */
  islands: boolean;
}

export function motionBudget(
  detail: DetailLevel,
  still: boolean,
): MotionBudget {
  if (still)
    return { any: false, full: false, airships: 0, motes: 0, islands: false };
  if (detail === "lite")
    return { any: true, full: false, airships: 1, motes: 3, islands: false };
  return { any: true, full: true, airships: 3, motes: 8, islands: true };
}
