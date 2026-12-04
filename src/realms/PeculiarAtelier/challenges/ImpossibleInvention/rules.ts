import type { Tier } from "@core/realm/types";

import { INVENTION_REACTIONS } from "../../content/lines";
import { COMPONENTS, SNAP_POINTS } from "../../content/parts";
import type { BaseId, ComponentId, SnapPoint, Verb } from "../../content/parts";

// The Impossible Invention's rules (design §6.13). Pure, so every combination is tested.
// There is no right answer: any base with enough parts may be activated, and every
// combination of parts makes a motion. Parts that "disagree" make a harmless wobble.

export interface Build {
  base: BaseId | null;
  parts: Partial<Record<SnapPoint, ComponentId>>;
}

export const EMPTY_BUILD: Build = { base: null, parts: {} };

/** How many parts a round asks for before the lever wakes the invention (design §6.13). */
export const REQUIRED_PARTS: Readonly<Record<Tier, number>> = {
  1: 2,
  2: 3,
  3: 4,
};

export function partsOf(build: Build): ComponentId[] {
  return SNAP_POINTS.flatMap((s) => (build.parts[s] ? [build.parts[s]] : []));
}

export function attach(
  build: Build,
  snap: SnapPoint,
  part: ComponentId,
): Build {
  return { ...build, parts: { ...build.parts, [snap]: part } };
}

export function detach(build: Build, snap: SnapPoint): Build {
  const parts = Object.fromEntries(
    Object.entries(build.parts).filter(([key]) => key !== snap),
  ) as Build["parts"];
  return { ...build, parts };
}

export function firstEmptySnap(build: Build): SnapPoint | null {
  return SNAP_POINTS.find((s) => !build.parts[s]) ?? null;
}

export function canActivate(build: Build, tier: Tier): boolean {
  return build.base !== null && partsOf(build).length >= REQUIRED_PARTS[tier];
}

const VERB_OF: Readonly<Record<ComponentId, Verb>> = Object.fromEntries(
  COMPONENTS.map((c) => [c.id, c.verb]),
) as Record<ComponentId, Verb>;

/** Verbs that lift an invention off the bench, and verbs that keep it on the ground. */
const SKY: readonly Verb[] = ["flutter", "spin", "float"];
const GROUND: readonly Verb[] = ["roll"];

export interface Behaviour {
  /** Each verb once, in the components' order. */
  verbs: Verb[];
  lift: number;
  wobble: boolean;
  /** Which of Barnaby's reactions fits what it did. */
  reaction: keyof typeof INVENTION_REACTIONS;
}

/** Combines the verbs of up to six parts into one behaviour. Total: every list gives one. */
export function behaviourOf(parts: readonly ComponentId[]): Behaviour {
  const present = new Set(parts.map((p) => VERB_OF[p]));
  const verbs = COMPONENTS.map((c) => c.verb).filter((v) => present.has(v));
  const lift = parts.filter((p) => SKY.includes(VERB_OF[p])).length;
  const wobble =
    verbs.some((v) => SKY.includes(v)) && verbs.some((v) => GROUND.includes(v));
  const reaction: Behaviour["reaction"] = wobble
    ? "wobble"
    : lift > 0 && present.has("bounce")
      ? "lift-bounce"
      : lift > 0
        ? "lift"
        : present.has("zoom")
          ? "zoom"
          : present.has("roll")
            ? "roll"
            : present.has("carry")
              ? "carry"
              : present.has("glow")
                ? "glow"
                : present.has("tick")
                  ? "tick"
                  : "other";
  return { verbs, lift, wobble, reaction };
}

const PHRASE: Readonly<Record<Verb, string>> = {
  flutter: "flaps its wings",
  roll: "rolls along",
  spin: "spins its propeller",
  float: "floats up",
  tick: "ticks and wiggles",
  bounce: "bounces",
  zoom: "zooms with sparkles",
  carry: "carries a tiny friend",
  glow: "glows softly",
};

/** "Your invention flaps its wings and bounces." Up to three things, then "and more". */
export function describeInvention(parts: readonly ComponentId[]): string {
  const b = behaviourOf(parts);
  if (b.verbs.length === 0) return "Your invention sits very still.";
  const said = b.verbs.slice(0, 3).map((v) => PHRASE[v]);
  if (b.wobble) said.push("wobbles happily");
  const list =
    said.length === 1
      ? said[0]
      : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1] ?? ""}`;
  return `Your invention ${list}${b.verbs.length > 3 ? ", and more" : ""}.`;
}

/** The one 3-second performance (design §6.13), as Framer Motion keyframes: transform only. */
export interface Motion {
  x: number[];
  y: number[];
  rotate: number[];
  scale: number[];
}

export function motionFor(parts: readonly ComponentId[]): Motion {
  const b = behaviourOf(parts);
  const has = (v: Verb) => b.verbs.includes(v);
  const up = Math.min(80, b.lift * 26);
  const hop = has("bounce") ? 26 : 0;
  const ride = has("zoom") ? 70 : has("roll") ? 46 : 0;
  const shake = b.wobble ? 9 : has("tick") ? 4 : 0;
  return {
    x: [0, ride * 0.5, ride, ride * 0.2, -ride * 0.6, 0],
    y: [0, -up - hop, -up * 0.6, -up - hop, -up * 0.4, 0],
    rotate: [0, -shake, shake, -shake * 0.6, shake * 0.4, 0],
    scale: [1, has("glow") ? 1.04 : 1, 1, has("glow") ? 1.04 : 1, 1, 1],
  };
}

// ─── The turntable ───────────────────────────────────────────────────────────

/** Where a snap point sits on the base, before turning: x to the right, y down, z toward the child. */
const SNAP_XYZ: Readonly<Record<SnapPoint, readonly [number, number, number]>> =
  {
    top: [0, -1, 0],
    bottom: [0, 1, 0],
    left: [-1, 0, 0],
    right: [1, 0, 0],
    front: [0, 0, 1],
    back: [0, 0, -1],
  };

/** Four views, a quarter turn apart. */
export const TURN_STEPS = 4;
export const VIEW_NAMES = ["front", "right side", "back", "left side"] as const;

export interface Projected {
  /** Horizontal offset, -1 to 1. */
  x: number;
  y: number;
  /** Toward the child (1) or away (-1). */
  z: number;
  /** A part on the far side is drawn behind the base. */
  behind: boolean;
  scale: number;
}

/** A snap point seen after `turn` quarter turns of the turntable. */
export function project(snap: SnapPoint, turn: number): Projected {
  const [x, y, z] = SNAP_XYZ[snap];
  const a = ((((turn % TURN_STEPS) + TURN_STEPS) % TURN_STEPS) * Math.PI) / 2;
  const px = Math.round((x * Math.cos(a) - z * Math.sin(a)) * 100) / 100;
  const pz = Math.round((x * Math.sin(a) + z * Math.cos(a)) * 100) / 100;
  return { x: px, y, z: pz, behind: pz < 0, scale: 1 + 0.16 * pz };
}

// ─── Saving (the shelf keeps `SavedInvention.parts` as short strings) ────────

/** "front:wheels" for each attached part, in snap order. */
export function encodeParts(build: Build): string[] {
  return SNAP_POINTS.flatMap((s) =>
    build.parts[s] ? [`${s}:${build.parts[s]}`] : [],
  );
}

const COMPONENT_IDS: ReadonlySet<string> = new Set(COMPONENTS.map((c) => c.id));

/** Reads saved parts back. Bare ids fill the next free snap; unknown ids are skipped. */
export function decodeParts(
  parts: readonly string[],
): Partial<Record<SnapPoint, ComponentId>> {
  const out: Partial<Record<SnapPoint, ComponentId>> = {};
  const loose: ComponentId[] = [];
  for (const raw of parts) {
    const pieces = raw.split(":");
    // split() always returns at least one piece, so pieces[0] exists.
    const a = pieces[0];
    const b = pieces.length > 1 ? pieces[1] : null;
    if (
      b !== null &&
      (SNAP_POINTS as readonly string[]).includes(a) &&
      COMPONENT_IDS.has(b)
    )
      out[a as SnapPoint] = b as ComponentId;
    else if (b === null && COMPONENT_IDS.has(a)) loose.push(a as ComponentId);
  }
  for (const part of loose) {
    const free = SNAP_POINTS.find((s) => !out[s]);
    if (free) out[free] = part;
  }
  return out;
}

export function turnBy(turn: number, step: 1 | -1): number {
  return (((turn + step) % TURN_STEPS) + TURN_STEPS) % TURN_STEPS;
}
