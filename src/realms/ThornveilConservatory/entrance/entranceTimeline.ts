// The Thornveil entrance's timing and entry decision. Pure, so it is tested without a browser.
// All times are in seconds from the start of the full cinematic.

export type ThornveilEntryMode =
  /** First entry: the whole cinematic (void, approach, bloom, opening, reveal, travel). */
  | "full"
  /** Repeat entries: the gate is already near and the flower already open; it opens and the camera travels in. */
  | "short"
  /** Still scene (this includes prefers-reduced-motion): opacity fades only, no movement. */
  | "still";

export interface EntryFacts {
  /** `entranceSeen` for Thornveil at the moment of entry. */
  seen: boolean;
  still: boolean;
}

/** Motion preference first, then whether the child has seen it (the Crypt's order). */
export function decideThornveilEntry({
  seen,
  still,
}: EntryFacts): ThornveilEntryMode {
  if (still) return "still";
  return seen ? "short" : "full";
}

/** Only a full cinematic that was on screen writes `entranceSeen` (the Crypt rule). */
export function shouldMarkSeen(mode: ThornveilEntryMode): boolean {
  return mode === "full";
}

/** The beats of the full cinematic, in seconds: [start, duration]. */
export const BEATS = {
  /** Stage 1: absolute black, then a tiny far-away gate silhouette. */
  appear: [0.5, 0.9],
  /** Stage 2: the gate travels towards the camera. */
  approach: [0.5, 2.9],
  /** Stage 3: the petals open one after another. */
  bloom: [3.4, 2.2],
  /** Stage 3: the flower's slow turn, through to the end of the opening. */
  turn: [3.4, 4.2],
  /** Stage 3: a few floating motes around the flower. */
  motes: [4.0, 2.6],
  /** Stage 4: the thorn vines loosen and move aside. */
  loosen: [5.5, 1.0],
  /** Stage 4: the bloomed flower's single soft pulse. */
  pulse: [5.7, 1.1],
  /** Stage 4: both panels swing open. */
  open: [6.0, 1.6],
  /** Stage 5: the conservatory appears behind the opening panels. */
  reveal: [6.1, 0.9],
  /** Stage 6: the camera travels through the gate. */
  travel: [7.6, 1.8],
  /** Stage 6: the flower passes the camera and fades, so it never fills the view. */
  flowerAway: [7.6, 0.6],
  /** Stage 6: petals and motes pass the camera. */
  drift: [7.7, 1.7],
  /** Hand-off: the cinematic fades away over the realm scene. */
  handoff: [9.4, 0.5],
} as const satisfies Record<string, readonly [number, number]>;

export type BeatName = keyof typeof BEATS;

/** Where each mode starts in the full timeline. The short version begins as the vines loosen. */
export const START_AT: Record<Exclude<ThornveilEntryMode, "still">, number> = {
  full: 0,
  short: 5.5,
};

export const FULL_S = BEATS.handoff[0] + BEATS.handoff[1];
/** The Still version: fade in the open gate, hold, fade out. */
export const STILL_FADE_S = 0.4;
export const STILL_HOLD_S = 1.0;
export const STILL_S = STILL_FADE_S * 2 + STILL_HOLD_S;

/** Length of each mode in ms. */
export function entryLengthMs(mode: ThornveilEntryMode): number {
  if (mode === "still") return Math.round(STILL_S * 1000);
  return Math.round((FULL_S - START_AT[mode]) * 1000);
}

/** The shell's cap: the full cinematic plus a little margin. Shorter modes end themselves. */
export const THORNVEIL_ENTRY_MAX_MS = entryLengthMs("full") + 1000;

export interface BeatTiming {
  /** The beat finished before this mode starts: render its end state. */
  done: boolean;
  /** The beat started before this mode starts (it is joined part-way). */
  joined: boolean;
  delay: number;
  duration: number;
  /** How far through the beat the mode starts, 0 to 1. */
  progress: number;
}

/** A beat's timing for a mode starting `offset` seconds into the full timeline. */
export function beatTiming(beat: BeatName, offset: number): BeatTiming {
  const [start, length] = BEATS[beat];
  const end = start + length;
  if (end <= offset)
    return { done: true, joined: false, delay: 0, duration: 0, progress: 1 };
  if (start >= offset)
    return {
      done: false,
      joined: false,
      delay: start - offset,
      duration: length,
      progress: 0,
    };
  return {
    done: false,
    joined: true,
    delay: 0,
    duration: end - offset,
    progress: (offset - start) / length,
  };
}

/** How long one petal takes to unfurl. */
export const PETAL_OPEN_S = 0.9;

/**
 * Petal stagger inside the bloom beat, relative to its start: outer ring first, one petal after
 * another. Every petal finishes inside the beat.
 */
export function petalDelay(ring: number, index: number, count: number): number {
  const [, length] = BEATS.bloom;
  const ringStart = ring * 0.45;
  const petalWindow = length - ringStart - PETAL_OPEN_S;
  return ringStart + (index / count) * Math.max(0, petalWindow) * 0.6;
}

/** Screen-reader lines, one per stage group (shown only to assistive technology). */
export const ENTRANCE_CAPTIONS = [
  {
    at: BEATS.approach[0],
    text: "A great gate, wrapped in thorns, comes closer.",
  },
  {
    at: BEATS.bloom[0],
    text: "A magic flower opens in the middle of the gate.",
  },
  { at: BEATS.open[0], text: "The gate swings open." },
  { at: BEATS.travel[0], text: "Welcome to the Thornveil Conservatory!" },
] as const;

/** Which caption is current at `t` seconds into the full timeline, or -1. */
export function captionAt(t: number): number {
  let current = -1;
  ENTRANCE_CAPTIONS.forEach((c, i) => {
    if (t >= c.at) current = i;
  });
  return current;
}
