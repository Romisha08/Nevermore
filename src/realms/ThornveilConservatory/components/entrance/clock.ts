import type { Target } from "framer-motion";

import { beatTiming } from "../../entrance/entranceTimeline";
import type { BeatName } from "../../entrance/entranceTimeline";

/** Where the cinematic starts in the full timeline, and whether it is frozen (Still scene). */
export interface Clock {
  /** Seconds into the full timeline at which this showing starts. */
  offset: number;
  /** Still scene: every element shows its state at `offset` and nothing moves. */
  frozen: boolean;
}

const POSE_KEYS = [
  "x",
  "y",
  "scale",
  "scaleX",
  "scaleY",
  "rotate",
  "rotateY",
  "opacity",
] as const;

/**
 * The animatable values the entrance uses: transform and opacity only. Picked from Framer
 * Motion's `Target`, so `initial` and `animate` accept it. (An interface is rejected: it has no
 * implicit index signature for `Target`'s CSS-variable keys.)
 */
export type Pose = Pick<Target, (typeof POSE_KEYS)[number]>;

export type Ease =
  | "easeIn"
  | "easeOut"
  | "easeInOut"
  | [number, number, number, number];

export interface Tween {
  initial: Pose;
  animate: Pose;
  transition: { delay: number; duration: number; ease: Ease };
}

/**
 * One element's one beat. A beat that ended before the showing starts shows its end pose; a beat
 * joined part-way starts from its interpolated pose; a frozen clock never moves.
 */
export function tween(
  clock: Clock,
  beat: BeatName,
  from: Pose,
  to: Pose,
  ease: Ease = "easeInOut",
  extraDelay = 0,
): Tween {
  const t = beatTiming(beat, clock.offset);
  const still = { delay: 0, duration: 0, ease };
  if (t.done) return { initial: to, animate: to, transition: still };
  const start = t.joined ? lerpPose(from, to, t.progress) : from;
  if (clock.frozen)
    return { initial: start, animate: start, transition: still };
  return {
    initial: start,
    animate: to,
    transition: { delay: t.delay + extraDelay, duration: t.duration, ease },
  };
}

function lerpPose(from: Pose, to: Pose, p: number): Pose {
  const out: Pose = { ...from };
  for (const key of POSE_KEYS) {
    const a = from[key];
    const b = to[key];
    if (typeof a === "number" && typeof b === "number")
      out[key] = a + (b - a) * p;
  }
  return out;
}

/** True when a beat should be drawn at all in this showing (beats joined part-way are left out). */
export function beatPlays(clock: Clock, beat: BeatName): boolean {
  const t = beatTiming(beat, clock.offset);
  return !clock.frozen && !t.done && !t.joined;
}
