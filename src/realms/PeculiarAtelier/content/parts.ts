import type { ColourId } from "./colours";

// The Peculiar Atelier's building pieces (design §6.13 and §6.14). Every piece is a friendly
// shape: no fangs, claws, spikes or scary eyes. Saved recipes store only these ids; an id that
// is not in a list (an old or damaged save) is drawn as that list's default (task 6.11).

// ─── The Impossible Invention ────────────────────────────────────────────────

export const BASES = [
  { id: "basket", name: "Basket" },
  { id: "barrel", name: "Barrel" },
  { id: "body", name: "Robot body" },
] as const;
export type BaseId = (typeof BASES)[number]["id"];

/** The nine components, each with the verb it gives the invention. */
export const COMPONENTS = [
  { id: "wings", name: "Wings", verb: "flutter" },
  { id: "wheels", name: "Wheels", verb: "roll" },
  { id: "propeller", name: "Propeller", verb: "spin" },
  { id: "balloon", name: "Balloon", verb: "float" },
  { id: "gears", name: "Gears", verb: "tick" },
  { id: "spring", name: "Spring", verb: "bounce" },
  { id: "rocket", name: "Rocket", verb: "zoom" },
  { id: "carrier", name: "Little basket", verb: "carry" },
  { id: "crystal", name: "Magic crystal", verb: "glow" },
] as const;
export type ComponentId = (typeof COMPONENTS)[number]["id"];
export type Verb = (typeof COMPONENTS)[number]["verb"];

/** The six snap points on a base (design §6.13). */
export const SNAP_POINTS = ["top", "bottom", "left", "right", "front", "back"] as const;
export type SnapPoint = (typeof SNAP_POINTS)[number];

export const SNAP_NAMES: Readonly<Record<SnapPoint, string>> = {
  top: "Top",
  bottom: "Bottom",
  left: "Left side",
  right: "Right side",
  front: "Front",
  back: "Back",
};

/** Up to six parts at once (one per snap point). */
export const MAX_PARTS = SNAP_POINTS.length;

/** Friendly names for a saved invention (no free text, D5). */
export const INVENTION_NAMES = [
  "The Whizzbang",
  "The Sky Pickle",
  "The Bumblebot",
  "The Twirly Wonder",
  "The Puffing Marvel",
  "The Moon Hopper",
  "The Giggle Engine",
  "The Starry Rover",
  "The Wobble Wagon",
  "The Dream Machine",
  "The Clever Kettle",
  "The Teacup Flyer",
] as const;

// ─── Design a Peculiar Creature ──────────────────────────────────────────────

export const BODIES = [
  { id: "round", name: "Round" },
  { id: "tall", name: "Tall" },
  { id: "pear", name: "Pear-shaped" },
  { id: "cloud", name: "Cloud" },
  { id: "bean", name: "Bean" },
  { id: "box", name: "Square" },
] as const;

export const EYES = [
  { id: "two", name: "Two eyes" },
  { id: "one", name: "One big eye" },
  { id: "three", name: "Three eyes" },
  { id: "sleepy", name: "Sleepy eyes" },
  { id: "sparkly", name: "Sparkly eyes" },
  { id: "tiny", name: "Tiny eyes" },
] as const;

/** "none" is always offered for ears, wings and tail: any of them may be left out. */
export const EARS = [
  { id: "pointy", name: "Pointy ears" },
  { id: "round", name: "Round ears" },
  { id: "floppy", name: "Floppy ears" },
  { id: "antennae", name: "Antennae" },
  { id: "bunny", name: "Bunny ears" },
] as const;

export const WINGS = [
  { id: "butterfly", name: "Butterfly wings" },
  { id: "feather", name: "Feather wings" },
  { id: "bee", name: "Bee wings" },
  { id: "leaf", name: "Leaf wings" },
  { id: "paper", name: "Paper wings" },
] as const;

export const TAILS = [
  { id: "fluffy", name: "Fluffy tail" },
  { id: "curly", name: "Curly tail" },
  { id: "fishy", name: "Fish tail" },
  { id: "spring", name: "Springy tail" },
  { id: "leafy", name: "Leafy tail" },
] as const;

/** The eight creature colours, each a named Atelier colour with its own pattern. */
export const CREATURE_COLOURS = [
  "lavender",
  "pink",
  "mint",
  "light-blue",
  "peach",
  "cream",
  "orange",
  "green",
] as const satisfies readonly ColourId[];

export const DECORATIONS = [
  { id: "hat", name: "Top hat" },
  { id: "bow-tie", name: "Bow tie" },
  { id: "crown", name: "Flower crown" },
  { id: "scarf", name: "Scarf" },
  { id: "lantern", name: "Little lantern" },
] as const;

/** Twelve friendly names (no free text, D5). */
export const CREATURE_NAMES = [
  "Pip",
  "Mossy",
  "Bramble",
  "Tumble",
  "Wiggles",
  "Puddle",
  "Sprocket",
  "Biscuit",
  "Twinkle",
  "Noodle",
  "Clover",
  "Fizz",
] as const;

export const NONE = "none";

export interface Option {
  id: string;
  name: string;
}

/** The id itself if it is in the list (or "none" where allowed), otherwise the list's first entry. */
export function known(list: readonly Option[], id: string, allowNone = false): string {
  if (allowNone && id === NONE) return NONE;
  return list.some((o) => o.id === id) ? id : (list[0]?.id ?? NONE);
}

export function nameOf(list: readonly Option[], id: string): string {
  return list.find((o) => o.id === id)?.name ?? "";
}
