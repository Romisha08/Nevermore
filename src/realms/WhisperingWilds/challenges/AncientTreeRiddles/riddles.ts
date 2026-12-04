import type { ContentPool } from "@core/realm/contentPicker";

// ═══════════════════════════════════════════════════════════════════════════
// The Ancient Tree's Riddles (design §6.3). Pure. Each forest object has
// attributes and a group; each clue is a predicate. Tier 1 and 2 riddles have
// exactly one object that fits; tier 3 riddles have at least one.
// Unreviewed until an educator checks it (REQ-R19).
// ═══════════════════════════════════════════════════════════════════════════

export type Attr =
  | "round"
  | "green"
  | "red"
  | "brown"
  | "grey"
  | "soft"
  | "shiny"
  | "wings"
  | "grows"
  | "ball";
export type Group = "tree" | "pond" | "sky" | "meadow" | "house";

export interface ForestObject {
  id: string;
  name: string;
  attrs: readonly Attr[];
  group: Group;
}

export type Clue =
  | { kind: "has"; attr: Attr; text?: string }
  | { kind: "not"; attr: Attr }
  | { kind: "group"; group: Group; with: readonly string[] };

export interface Riddle {
  id: string;
  clues: readonly Clue[];
  /** The six objects on the moss. */
  objects: readonly string[];
}

const o = (
  id: string,
  name: string,
  group: Group,
  ...attrs: Attr[]
): ForestObject => ({ id, name, attrs, group });

export const FOREST_OBJECTS: readonly ForestObject[] = [
  o("acorn", "acorn", "tree", "round", "brown", "grows"),
  o("apple", "apple", "tree", "round", "red", "grows"),
  o("leaf", "leaf", "tree", "green", "grows"),
  o("pine-cone", "pine cone", "tree", "brown", "grows"),
  o("stick", "stick", "tree", "brown"),
  o("pond-lily", "pond lily", "pond", "round", "green", "grows"),
  o("pebble", "pebble", "pond", "round", "grey"),
  o("snail-shell", "snail shell", "pond", "round", "brown"),
  o("feather", "feather", "sky", "soft"),
  o("butterfly", "butterfly", "sky", "wings"),
  o("ladybird", "ladybird", "meadow", "round", "red", "wings"),
  o("toadstool", "toadstool", "meadow", "red", "grows"),
  o("mushroom", "mushroom", "meadow", "brown", "grows"),
  o("berry", "berry", "meadow", "round", "red", "grows"),
  o("clover", "clover", "meadow", "green", "grows"),
  o("bell", "bell", "house", "shiny"),
  o("key", "key", "house", "shiny"),
  o("lantern", "lantern", "house", "shiny"),
  o("ball", "ball", "house", "round", "red", "ball"),
  o("moss", "moss", "tree", "green", "soft", "grows"),
];

const byId = new Map(FOREST_OBJECTS.map((x) => [x.id, x]));

export function objectById(id: string): ForestObject {
  const found = byId.get(id);
  if (!found) throw new Error(`unknown forest object ${id}`);
  return found;
}

const POSITIVE: Record<Attr, string> = {
  round: "is round",
  green: "is green",
  red: "is red",
  brown: "is brown",
  grey: "is grey",
  soft: "is soft",
  shiny: "is shiny",
  wings: "has wings",
  grows: "grows",
  ball: "is a ball",
};

const NEGATIVE: Record<Attr, string> = {
  round: "is not round",
  green: "is not green",
  red: "is not red",
  brown: "is not brown",
  grey: "is not grey",
  soft: "is not soft",
  shiny: "is not shiny",
  wings: "has no wings",
  grows: "does not grow",
  ball: "is not a ball",
};

/** The short chip word for an attribute. */
export const ATTR_WORD: Record<Attr, string> = {
  round: "round",
  green: "green",
  red: "red",
  brown: "brown",
  grey: "grey",
  soft: "soft",
  shiny: "shiny",
  wings: "wings",
  grows: "grows",
  ball: "ball",
};

export function satisfies(object: ForestObject, clue: Clue): boolean {
  switch (clue.kind) {
    case "has":
      return object.attrs.includes(clue.attr);
    case "not":
      return !object.attrs.includes(clue.attr);
    case "group":
      return object.group === clue.group && !clue.with.includes(object.id);
  }
}

export const fitsRiddle = (object: ForestObject, riddle: Riddle) =>
  riddle.clues.every((c) => satisfies(object, c));

export function answersOf(riddle: Riddle): ForestObject[] {
  return riddle.objects.map(objectById).filter((x) => fitsRiddle(x, riddle));
}

const names = (ids: readonly string[]) =>
  ids.map((id) => `the ${objectById(id).name}`).join(" and ");

export function clueText(clue: Clue): string {
  switch (clue.kind) {
    case "has":
      return clue.text ?? `It ${POSITIVE[clue.attr]}.`;
    case "not":
      return `It ${NEGATIVE[clue.attr]}.`;
    case "group":
      return `It belongs with ${names(clue.with)}.`;
  }
}

/** One chip for each clue under an examined object: what it has, and a tick or a dash. */
export function chipsFor(
  object: ForestObject,
  riddle: Riddle,
): { label: string; yes: boolean }[] {
  return riddle.clues.map((clue) => {
    if (clue.kind === "group")
      return {
        label: `with ${objectById(clue.with[0]).name}`,
        yes: object.group === clue.group,
      };
    return {
      label: ATTR_WORD[clue.attr],
      yes: object.attrs.includes(clue.attr),
    };
  });
}

/** Why an offered object does not fit, positive first (design §6.3). */
export function reasonFor(object: ForestObject, riddle: Riddle): string {
  const failing = riddle.clues.find((c) => !satisfies(object, c));
  if (!failing) return "";
  const kept = riddle.clues.find(
    (c) => satisfies(object, c) && c.kind !== "group",
  );
  const good =
    kept && kept.kind !== "group"
      ? `The ${object.name} ${kept.kind === "has" ? POSITIVE[kept.attr] : NEGATIVE[kept.attr]}. `
      : "";
  // Name the object first, unless the sentence before already did.
  const it = good ? "It" : `The ${object.name}`;
  switch (failing.kind) {
    case "has":
      return `${good}${it} ${NEGATIVE[failing.attr]}, and the tree wants one that ${POSITIVE[failing.attr]}.`;
    case "not":
      return `${good}${it} ${POSITIVE[failing.attr]}. The clue says it ${NEGATIVE[failing.attr]}.`;
    case "group":
      return `${good}${it} belongs somewhere else in the forest.`;
  }
}

/** The clue an object fails first, for the hint (step 2). */
export function failingClue(object: ForestObject, riddle: Riddle): number {
  return Math.max(
    0,
    riddle.clues.findIndex((c) => !satisfies(object, c)),
  );
}

const has = (attr: Attr, text?: string): Clue => ({ kind: "has", attr, text });
const not = (attr: Attr): Clue => ({ kind: "not", attr });
const group = (g: Group, ...ids: string[]): Clue => ({
  kind: "group",
  group: g,
  with: ids,
});
const riddle = (id: string, clues: Clue[], objects: string[]): Riddle => ({
  id,
  clues,
  objects,
});

/** At least 6 riddles per tier (design §6.3). */
export const RIDDLES: ContentPool<Riddle> = {
  1: [
    riddle(
      "r1-wings",
      [has("wings")],
      ["butterfly", "acorn", "pebble", "apple", "leaf", "bell"],
    ),
    riddle(
      "r1-red",
      [has("red")],
      ["apple", "leaf", "pebble", "stick", "feather", "bell"],
    ),
    riddle(
      "r1-round",
      [has("round")],
      ["pebble", "leaf", "stick", "feather", "key", "clover"],
    ),
    riddle(
      "r1-shiny",
      [has("shiny")],
      ["key", "leaf", "acorn", "feather", "pebble", "clover"],
    ),
    riddle(
      "r1-soft",
      [has("soft")],
      ["feather", "pebble", "stick", "acorn", "key", "bell"],
    ),
    riddle(
      "r1-green",
      [has("green")],
      ["clover", "apple", "stick", "pebble", "bell", "feather"],
    ),
    riddle(
      "r1-brown",
      [has("brown")],
      ["stick", "apple", "leaf", "pebble", "bell", "feather"],
    ),
  ],
  2: [
    riddle(
      "r2-round-green",
      [has("round"), has("green")],
      ["pond-lily", "apple", "leaf", "pebble", "clover", "ball"],
    ),
    riddle(
      "r2-round-red",
      [has("round"), has("red")],
      ["apple", "toadstool", "pebble", "leaf", "acorn", "key"],
    ),
    riddle(
      "r2-red-wings",
      [has("red"), has("wings")],
      ["ladybird", "apple", "butterfly", "toadstool", "feather", "berry"],
    ),
    riddle(
      "r2-brown-round",
      [has("brown"), has("round")],
      ["acorn", "stick", "pebble", "apple", "pine-cone", "clover"],
    ),
    riddle(
      "r2-grows-red",
      [has("grows"), has("red")],
      ["toadstool", "key", "ball", "leaf", "pebble", "feather"],
    ),
    riddle(
      "r2-green-grows",
      [has("green"), has("grows")],
      ["leaf", "ball", "apple", "pebble", "key", "feather"],
    ),
    riddle(
      "r2-grey-round",
      [has("grey"), has("round")],
      ["pebble", "ball", "key", "acorn", "feather", "stick"],
    ),
  ],
  3: [
    riddle(
      "r3-round-not-ball",
      [has("round"), not("ball")],
      ["ball", "apple", "leaf", "stick", "feather", "key"],
    ),
    riddle(
      "r3-with-acorn",
      [group("tree", "acorn")],
      ["leaf", "pebble", "ball", "bell", "feather", "key"],
    ),
    riddle(
      "r3-pond-set",
      [group("pond", "pebble", "snail-shell")],
      ["pond-lily", "acorn", "ball", "key", "feather", "apple"],
    ),
    riddle(
      "r3-what-next",
      [has("round", "What comes next? Round, square, round, square…")],
      ["berry", "key", "stick", "leaf", "feather", "bell"],
    ),
    riddle(
      "r3-red-not-round",
      [has("red"), not("round")],
      ["toadstool", "apple", "berry", "leaf", "key", "stick"],
    ),
    riddle(
      "r3-grows-not-green",
      [has("grows"), not("green")],
      ["acorn", "leaf", "clover", "pebble", "key", "bell"],
    ),
    riddle(
      "r3-wings-not-red",
      [has("wings"), not("red")],
      ["butterfly", "ladybird", "feather", "apple", "stick", "pebble"],
    ),
  ],
};
