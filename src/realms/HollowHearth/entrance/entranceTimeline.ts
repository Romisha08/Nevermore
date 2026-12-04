import type { SfxEvent } from "@core/types/audio";

import type { LanternHue } from "../content/palette";

// "The Awakening Lanterns" (entrance spec revision 5: the owner's visual review shortened it to
// about 14 s). Pure: times, lanterns, camera, captions, sound cues and the brightness model, so
// every limit is tested without a browser. All times are seconds from the start of the cinematic.

export type HearthEntryMode =
  /** Every entry, first visit or not, refresh or not: the whole cinematic (owner decision A4). */
  | "full"
  /** Still scene, which includes prefers-reduced-motion: the 1.8 s static fade (decision A6). */
  | "still";

/** Still first; there is no repeat-entry version and `entranceSeen` is never consulted. */
export function decideHearthEntry(still: boolean): HearthEntryMode {
  return still ? "still" : "full";
}

/** 14 s is a maximum, never a wait: Skip, Escape or a later press end it at any moment. */
export const FULL_S = 14;
export const STILL_FADE_S = 0.4;
export const STILL_HOLD_S = 1.0;
export const STILL_S = STILL_FADE_S * 2 + STILL_HOLD_S;

/** HH1: the shell's entry cap for this realm only, the cinematic plus 1 s. */
export const HEARTH_ENTRY_MAX_MS = (FULL_S + 1) * 1000;

export function entryLengthMs(mode: HearthEntryMode): number {
  return Math.round((mode === "still" ? STILL_S : FULL_S) * 1000);
}

/** The eight beats, in the owner's order, each flowing into the next. */
export const BEATS = [
  { id: "darkness", start: 0, end: 0.4 },
  { id: "first-lantern", start: 0.4, end: 2.0 },
  { id: "awakening", start: 2.0, end: 4.5 },
  { id: "path-and-village", start: 4.5, end: 6.5 },
  { id: "camera-travel", start: 6.5, end: 9.0 },
  { id: "mansion-windows", start: 9.0, end: 11.0 },
  { id: "door-opens", start: 11.0, end: 12.8 },
  { id: "threshold", start: 12.8, end: 14.0 },
] as const;

/** No light source jumps to full brightness: every lantern and window takes at least this long. */
export const MIN_RAMP_S = 1.6;
/** The faint distant windows. */
export const MIN_FAINT_RAMP_S = 1.2;
/** The ember stage: a tiny spark before the swell (§4.1). */
export const EMBER_S = 0.35;
export const EMBER_LEVEL = 0.08;
/** The settle overshoot, at most 6% (§4.1). */
export const OVERSHOOT = 0.05;

export interface LanternSpec {
  id: string;
  hue: LanternHue;
  /** Free-floating high in the air, or hovering low over the path. Neither has any support. */
  kind: "high" | "low";
  /** Where its light falls on the path. */
  x: number;
  ground: number;
  /** How far above the path it floats. */
  lift: number;
  /** Relative size, 1 for the nearest. */
  size: number;
  /** When it begins to wake, and when it is full. */
  start: number;
  full: number;
}

const RAMP = MIN_RAMP_S;
const lantern = (
  i: number,
  x: number,
  ground: number,
  size: number,
  start: number,
): LanternSpec => {
  const kind = i % 2 === 0 ? "low" : "high";
  return {
    id: `l${String(i + 1)}`,
    hue: i % 2 === 0 ? "emerald" : "blue",
    kind,
    x,
    ground,
    lift: (kind === "high" ? 150 : 62) * size,
    size,
    start,
    full: start + (i === 0 ? 1.8 : RAMP),
  };
};

/**
 * Eight floating lanterns, alternating emerald and blue, low and high, on alternating sides of the
 * winding path (entrance spec §2.3). No posts, chains or strings: they float freely.
 */
export const LANTERNS: readonly LanternSpec[] = [
  lantern(0, 650, 800, 1, 0.4),
  lantern(1, 960, 720, 0.86, 2.0),
  lantern(2, 640, 660, 0.74, 2.35),
  lantern(3, 950, 630, 0.66, 2.7),
  lantern(4, 680, 600, 0.58, 3.05),
  lantern(5, 920, 585, 0.52, 3.4),
  lantern(6, 660, 562, 0.47, 3.75),
  lantern(7, 950, 556, 0.43, 4.1),
];

/** A lantern's centre (it floats `lift` above its light on the path). */
export function lanternCentre(l: LanternSpec): { x: number; y: number } {
  return { x: l.x, y: l.ground - l.lift };
}

/** A light's level at time t, 0 to 1 (plus the small settle overshoot): ember, swell, settle (§4.1). */
export function lightLevel(start: number, full: number, t: number): number {
  if (t <= start) return 0;
  if (t >= full) return 1;
  const ramp = full - start;
  const u = t - start;
  if (u < EMBER_S) return (u / EMBER_S) * EMBER_LEVEL;
  const peakAt = ramp * 0.8;
  if (u < peakAt) {
    const p = (u - EMBER_S) / (peakAt - EMBER_S);
    const eased = p * p * (3 - 2 * p);
    return EMBER_LEVEL + eased * (1 + OVERSHOOT - EMBER_LEVEL);
  }
  const p = (u - peakAt) / (ramp - peakAt);
  return 1 + OVERSHOOT * (1 - p);
}

// ─── Camera (visible, continuous progress toward the mansion) ────────────────

export const CAMERA_START_S = 1.0;
/** End scale 2.5 on the larger door, which keeps the approved framing: about 30% × 83% of the frame. */
export const CAMERA_END_SCALE = 2.5;
const EASE_IN_S = 1.0;
const EASE_OUT_S = 0.8;
/** The camera zooms about the door centre, so the door stays put while it grows. */
export const CAMERA_ORIGIN = { x: 800, y: 350 } as const;
/** The approved 8% peak is kept; the per-beat average may now reach it (the shorter cinematic). */
export const MAX_AVERAGE_RATE = 0.08;
export const MAX_PEAK_RATE = 0.08;

const SPAN = FULL_S - CAMERA_START_S;
/** Progress speed in the steady part, so the eased progress reaches exactly 1 at the end. */
const V = 1 / (SPAN - EASE_IN_S / 2 - EASE_OUT_S / 2);

/** Eased progress 0 → 1: speed rises over 1 s, holds, and falls over the last 0.8 s. */
function cameraProgress(t: number): number {
  const u = Math.min(Math.max(t - CAMERA_START_S, 0), SPAN);
  if (u <= EASE_IN_S) return (V * u * u) / (2 * EASE_IN_S);
  const afterIn = (V * EASE_IN_S) / 2;
  const steadyEnd = SPAN - EASE_OUT_S;
  if (u <= steadyEnd) return afterIn + V * (u - EASE_IN_S);
  const w = u - steadyEnd;
  return (
    afterIn +
    V * (steadyEnd - EASE_IN_S) +
    V * w -
    (V * w * w) / (2 * EASE_OUT_S)
  );
}

/** The world layer's scale: an exponential push, so the relative rate is steady. */
export function cameraScale(t: number): number {
  return CAMERA_END_SCALE ** cameraProgress(t);
}

/** A depth layer's scale: nearer layers push a little more (never above 1.25× the camera). */
export function layerScale(t: number, depth: number): number {
  return 1 + (cameraScale(t) - 1) * depth;
}

/** The approved cap: a lantern is never drawn larger than 1.5× its starting size (B7). */
export const LANTERN_MAX_SCALE = 1.5;

/** The counter-scale on a lantern's own drawing, so its on-screen size stops at 1.5×. */
export function lanternCounterScale(t: number): number {
  return Math.min(1, LANTERN_MAX_SCALE / cameraScale(t));
}

/** The great front door, in artboard units: 190 wide, 300 tall, base at y 500. */
export const DOOR = { x: 705, y: 200, width: 190, height: 300 } as const;

/** The door's share of the 1600×900 frame at time t. */
export function doorOnScreen(t: number): { width: number; height: number } {
  const s = cameraScale(t);
  return { width: (DOOR.width * s) / 1600, height: (DOOR.height * s) / 900 };
}

/** Keyframes for Framer Motion: one sample every 0.2 s, the same for every layer. */
export const CAMERA_STEP_S = 0.2;
export function cameraSamples(): { times: number[]; at: number[] } {
  const at: number[] = [];
  for (let t = 0; t <= FULL_S + 1e-9; t += CAMERA_STEP_S)
    at.push(Math.round(t * 100) / 100);
  if (at[at.length - 1] !== FULL_S) at.push(FULL_S);
  return { at, times: at.map((t) => t / FULL_S) };
}

// ─── Village, fog, mansion and door ──────────────────────────────────────────

export const FOG_LAYERS = [
  { id: "far", start: 4.6, opacity: 0.7, shift: -80 },
  { id: "mid", start: 5.0, opacity: 0.55, shift: 70 },
  { id: "near", start: 5.4, opacity: 0.42, shift: -60 },
] as const;
export const FOG_PART_S = 1.8;
/** Each layer thins by a third at most, so fog always stays around the houses. */
export const FOG_THIN = 0.35;

export const ROOF_TIERS = [4.8, 5.3, 5.8] as const;
export const REVEAL_S = 1.4;
export const GATES_AT = 6.2;
export const WALLS_AT = 6.5;
/** Up to 12 small distant windows, from 6.8 to 8.4 s. */
export const DISTANT_WINDOWS: readonly {
  id: string;
  hue: LanternHue;
  start: number;
}[] = Array.from({ length: 12 }, (_, i) => ({
  id: `dw-${String(i + 1)}`,
  hue: i % 2 === 0 ? "blue" : "emerald",
  start: 6.8 + (i * 1.6) / 11,
}));
export const MOTES_AT = 3.0;
export const MOTE_COUNT = 12;

export const MANSION_AT = 8.2;
export const WINDOW_GROUPS = [
  { id: "lower", hue: "emerald" as LanternHue, start: 9.0 },
  { id: "middle", hue: "blue" as LanternHue, start: 9.4 },
  { id: "upper", hue: "emerald" as LanternHue, start: 9.8 },
] as const;
/** Mansion windows stay below a lantern's core (§3.2); distant ones lower still. */
export const WINDOW_LEVEL = 0.8;
export const DISTANT_WINDOW_LEVEL = 0.5;

export const DOOR_OPEN = { start: 11.0, end: 12.6 } as const;
export const SPILL = { start: 11.1, end: 12.7 } as const;
/** The doorway light fills the frame, then the view dissolves into the outdoor street (B1). */
export const DOORWAY_LIGHT_AT = 12.3;
export const DISSOLVE = { start: 12.8, end: 14.0 } as const;

// ─── Captions (proposed lines, unreviewed) ───────────────────────────────────

export const ENTRANCE_CAPTIONS = [
  { at: 0.4, text: "A little green lantern wakes up." },
  { at: 2.0, text: "More lanterns wake up, one by one." },
  { at: 4.5, text: "The lanterns show a winding path." },
  { at: 5.6, text: "The fog drifts away and a sleepy village appears." },
  { at: 6.5, text: "We follow the path through the village." },
  { at: 9.0, text: "A big old house lights up its windows." },
  {
    at: 11.0,
    text: "The front door opens, and soft light shines over the village.",
  },
] as const;

export const SCENE_LABEL =
  "Little lanterns glow one by one along a winding path through a quiet village. A big old house opens its front door, and soft light shines out over the village.";

// ─── Sound (approved cue types only, existing files only) ────────────────────

export interface SoundCue {
  at: number;
  event: SfxEvent;
}

/**
 * The soft lantern chimes use the five shared realm notes, rising along the path, and the light
 * pouring from the door uses the Hollow Hearth glow. No new sound file is needed (decision B8).
 */
const NOTES: readonly SfxEvent[] = [
  "realm.note-1",
  "realm.note-2",
  "realm.note-3",
  "realm.note-4",
  "realm.note-5",
];
export const SOUND_CUES: readonly SoundCue[] = [
  // Notes 1 to 5 along the first five lanterns, then 3, 4 and 5 again for the last three.
  ...LANTERNS.map((l, i) => ({ at: l.start, event: NOTES[i < 5 ? i : i - 3] })),
  { at: SPILL.start, event: "realm.hearth.glow" },
];

// ─── Brightness (§4.4) ───────────────────────────────────────────────────────

/** The hub's first frame under the arrival wash: a green-blue mid-tone (relative luminance). */
export const ARRIVAL_LUMA = 0.13;
/** The mean relative luminance may change by at most this per second. */
export const MAX_LUMA_RATE = 0.05;

const LUMA_POINTS: readonly (readonly [number, number])[] = [
  [0, 0.01],
  [2.2, 0.035],
  [5.7, 0.07],
  [9, 0.085],
  [12.3, 0.1],
  [13.1, ARRIVAL_LUMA],
  [14, ARRIVAL_LUMA],
];

/** A model of the frame's mean relative luminance through the full cinematic. */
export function entranceLuma(t: number): number {
  if (t <= 0) return LUMA_POINTS[0][1];
  for (let i = 1; i < LUMA_POINTS.length; i++) {
    const [t1, l1] = LUMA_POINTS[i];
    const [t0, l0] = LUMA_POINTS[i - 1];
    if (t <= t1) return l0 + ((t - t0) / (t1 - t0)) * (l1 - l0);
  }
  return ARRIVAL_LUMA;
}

/** The Still version: navy, then the composed frame fades up in 0.4 s and holds. */
export function stillLuma(t: number): number {
  if (t >= STILL_FADE_S) return ARRIVAL_LUMA;
  return 0.01 + (Math.max(t, 0) / STILL_FADE_S) * (ARRIVAL_LUMA - 0.01);
}

/** The fade of the entrance itself when it is dismissed early (B6, approved 0.4 s). */
export const DISMISS_FADE_S = 0.4;

/**
 * The navy dim veil over the hub after an early dismissal: it starts at the entrance's brightness
 * and lifts no faster than MAX_LUMA_RATE allows, and never in less than the 0.4 s hand-over.
 */
export function handoverVeil(luma: number): { opacity: number; liftS: number } {
  const l = Math.min(Math.max(luma, 0), ARRIVAL_LUMA);
  const opacity = 1 - l / ARRIVAL_LUMA;
  return {
    opacity,
    liftS: Math.max(DISMISS_FADE_S, (ARRIVAL_LUMA - l) / MAX_LUMA_RATE),
  };
}
