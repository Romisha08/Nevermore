import type { SfxEvent } from "@core/types/audio";

// The Peculiar Atelier entrance "The Living Brushes" (Spec 04 PA1, design §5.5.1): timing,
// entry decision, captions and sound cues. Pure, so it is tested without a browser.
// All times are in seconds from the start of the full cinematic.

export type AtelierEntryMode =
  /** Every entry: the Living Brushes cinematic, from the beginning. */
  | "full"
  /** Still scene (this includes prefers-reduced-motion): a 0.4 s opacity cross-fade only. */
  | "still";

export interface EntryFacts {
  still: boolean;
}

/**
 * Owner decision: the full cinematic plays on every entry (first visit, return, refresh). Only
 * the motion preference changes it. `entranceSeen` is neither read nor written for the Atelier.
 */
export function decideAtelierEntry({ still }: EntryFacts): AtelierEntryMode {
  return still ? "still" : "full";
}

/** The cinematic's beats, in seconds: [start, duration]. */
export const BEATS = {
  /** Completely black; a faint smoky-violet haze breathes in. */
  haze: [0, 0.8],
  /** Brushes arrive one at a time, scurry, pause, turn, vanish and return. */
  brushes: [0.8, 1.8],
  /** The brushes fling paint; splashes, strokes and drips gather into a doorway. */
  paint: [2.6, 1.7],
  /** The doorway is complete and its centre warms to lantern-amber. */
  glow: [4.3, 0.9],
  /** The painted panel dissolves and the black veil behind it lifts: the workshop shows through. */
  open: [5.2, 0.35],
  /** The camera travels through the doorway. */
  travel: [5.2, 1.3],
  /** The cinematic fades over the kingdom. */
  handoff: [6.2, 0.3],
} as const satisfies Record<string, readonly [number, number]>;

export type BeatName = keyof typeof BEATS;

export const FULL_S = BEATS.handoff[0] + BEATS.handoff[1];
/** Still scene and reduced motion: an opacity cross-fade only. */
export const STILL_S = 0.4;

/** When the black veil that hides the kingdom starts to lift. Nothing of the kingdom shows before. */
export const DOORWAY_OPENS_AT = BEATS.open[0];

/** The veil's opacity keyframes over the full cinematic: fully opaque until the doorway opens. */
export const VEIL_KEYFRAMES = {
  times: [0, DOORWAY_OPENS_AT, DOORWAY_OPENS_AT + BEATS.open[1]],
  opacity: [1, 1, 0],
} as const;

/** Length of each mode in ms. */
export function entryLengthMs(mode: AtelierEntryMode): number {
  if (mode === "still") return Math.round(STILL_S * 1000);
  return Math.round(FULL_S * 1000);
}

/** The shell's cap for this realm: the cinematic plus 1 s (design §5.5.1). The child never waits. */
export const ATELIER_ENTRY_MAX_MS = entryLengthMs("full") + 1000;

/** A beat as Framer Motion timing: delay and duration in seconds. */
export function beatTransition(beat: BeatName): {
  delay: number;
  duration: number;
} {
  const [delay, duration] = BEATS[beat];
  return { delay, duration };
}

/** Screen-reader lines, one per beat, in order (design §5.5.1). */
export const ENTRANCE_CAPTIONS = [
  { at: 0, text: "Something is moving in the dark…" },
  { at: BEATS.brushes[0], text: "Paintbrushes! They are scurrying about." },
  { at: BEATS.paint[0], text: "They are painting something…" },
  { at: BEATS.glow[0], text: "A magic painted door!" },
  { at: BEATS.open[0], text: "Welcome to the Peculiar Atelier." },
] as const;

/** The one line used by the Still version. */
export const WELCOME_LINE =
  ENTRANCE_CAPTIONS[ENTRANCE_CAPTIONS.length - 1].text;

/** Which caption is current at `t` seconds into the full cinematic, or -1. */
export function captionAt(t: number): number {
  let current = -1;
  ENTRANCE_CAPTIONS.forEach((c, i) => {
    if (t >= c.at) current = i;
  });
  return current;
}

export interface SoundCue {
  at: number;
  event: SfxEvent;
}

/**
 * The entrance cues, all on the SFX channel. Each one has a visual counterpart: bristle
 * scratches while brushes scurry, a splash as each splatter lands, a drip as a bead forms, the
 * chuckle with the last brush's shiver, and the reveal swell as the doorway glow brightens. The
 * first cue is the bristle swish, whose file fades in over 300 ms.
 */
export const SOUND_CUES: readonly SoundCue[] = [
  { at: 0.15, event: "realm.atelier.bristle" },
  { at: 1.05, event: "realm.atelier.bristle" },
  { at: 1.95, event: "realm.atelier.bristle" },
  { at: 2.65, event: "realm.atelier.splash" },
  { at: 3.05, event: "realm.atelier.splash" },
  { at: 3.55, event: "realm.atelier.splash" },
  { at: 3.9, event: "realm.atelier.drip" },
  { at: 4.3, event: "realm.atelier.chuckle" },
  { at: 4.7, event: "realm.reveal" },
];

/**
 * The length of each cue's file in seconds (tests compare these with the WAV headers). The
 * reveal swell is the existing 1.8 s file, so it starts at 4.7 s and ends exactly at 6.5 s.
 */
export const CUE_SECONDS: Readonly<Partial<Record<SfxEvent, number>>> = {
  "realm.atelier.bristle": 0.9,
  "realm.atelier.splash": 0.7,
  "realm.atelier.drip": 0.5,
  "realm.atelier.chuckle": 1.7,
  "realm.reveal": 1.8,
};

/** The most cues sounding at the same moment (design §5.5.1 allows two). */
export function maxOverlappingCues(
  cues: readonly SoundCue[] = SOUND_CUES,
): number {
  const edges = cues.flatMap((c) => {
    const length = CUE_SECONDS[c.event] ?? 0;
    return [
      { t: c.at, d: 1 },
      { t: c.at + length, d: -1 },
    ];
  });
  // Ends before starts at the same instant: back-to-back cues do not overlap.
  edges.sort((a, b) => a.t - b.t || a.d - b.d);
  let now = 0;
  let most = 0;
  for (const e of edges) {
    now += e.d;
    most = Math.max(most, now);
  }
  return most;
}
