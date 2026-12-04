import { FACE } from "./faceParams";

// A pose is everything the entrance renderer draws, as a plain object (design 5.3.3: "timeline
// code is pure"). Task 4.5d's entranceTimeline maps time to a pose; for Checkpoint 4a the
// still harness renders the named poses below.

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface EntrancePose {
  camera: { position: Vec3; target: Vec3; fovDeg: number; rollDeg: number };
  watch: {
    /** Chain sway about the bow, degrees (a few at most). */
    swayDeg: number;
    yawDeg: number;
    /** Front lid (dial and crystal) hinge angle, 0 closed to 105 open. */
    lidDeg: number;
    hourDeg: number;
    minuteDeg: number;
    eyeOpening: number;
    /** Strength (0 to 1) of the three amber ghost copies behind the minute hand. Opacity only. Default 0. */
    trail?: number;
  };
  rings: {
    /** 0 seated in the case, 1 fully drawn apart along the view axis. */
    separation: number;
    /** 0 apart, 1 closed into one ring portal in front of the case. */
    assembly: number;
    /** Turn of each ring, outer to inner, degrees. */
    spinDeg: readonly [number, number, number, number, number];
  };
  light: { key: number; inner: number; centreGlow: number };
}

export const LID_OPEN_DEG = 105;
export const RING_SEATED_Z = -0.5;
export const PORTAL_Z = 2.2;
const RING_FAN_STEP = 0.95;

/** Z position of ring i (0 outer … 4 inner) for a pose. Inner rings travel furthest. */
export function ringZ(i: number, separation: number, assembly: number): number {
  const fanned = RING_SEATED_Z + RING_FAN_STEP * (i + 1) * separation;
  return fanned + (PORTAL_Z - fanned) * assembly;
}

const v = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
const restWatch = {
  swayDeg: 0.6,
  yawDeg: 0,
  lidDeg: 0,
  hourDeg: -1,
  minuteDeg: -12,
  eyeOpening: FACE.eyeOpening.rest,
};
const spin = [4, -9, 14, -20, 27] as const;
const restRings = { separation: 0, assembly: 0, spinDeg: spin };

export type StillId =
  | "watch-closed-front"
  | "watch-closed-three-quarter"
  | "face-closeup-035"
  | "face-closeup-048"
  | "face-closeup-060"
  | "watch-open"
  | "mechanism-open"
  | "portal-assembled"
  | "portal-flight";

const face = (opening: number): EntrancePose => ({
  camera: {
    position: v(0, 0.45, 6.4),
    target: v(0, 0.3, 0),
    fovDeg: 40,
    rollDeg: 0,
  },
  watch: { ...restWatch, swayDeg: 0, eyeOpening: opening },
  rings: restRings,
  light: { key: 1, inner: 0, centreGlow: 0 },
});

/** The Checkpoint 4a stills (design 5.3.11, items 1 to 4, plus the flight the owner asked for). */
export const STILL_POSES: Readonly<Record<StillId, EntrancePose>> = {
  "watch-closed-front": {
    camera: {
      position: v(0, 0.9, 15.5),
      target: v(0, 0.9, 0),
      fovDeg: 44,
      rollDeg: 0,
    },
    watch: restWatch,
    rings: restRings,
    light: { key: 1, inner: 0, centreGlow: 0 },
  },
  "watch-closed-three-quarter": {
    camera: {
      position: v(8.6, 2.4, 12.6),
      target: v(0, 0.7, 0),
      fovDeg: 44,
      rollDeg: 0,
    },
    watch: restWatch,
    rings: restRings,
    light: { key: 1, inner: 0, centreGlow: 0 },
  },
  "face-closeup-035": face(0.35),
  "face-closeup-048": face(0.48),
  "face-closeup-060": face(0.6),
  "watch-open": {
    camera: {
      position: v(6.4, 1.8, 14.4),
      target: v(-0.6, 0.4, 0),
      fovDeg: 44,
      rollDeg: 0,
    },
    watch: {
      ...restWatch,
      lidDeg: LID_OPEN_DEG,
      eyeOpening: FACE.eyeOpening.min,
    },
    rings: restRings,
    light: { key: 0.9, inner: 1, centreGlow: 0 },
  },
  "mechanism-open": {
    camera: {
      position: v(8.4, 3.0, 12.4),
      target: v(0, 0.3, 1.6),
      fovDeg: 44,
      rollDeg: 0,
    },
    watch: {
      ...restWatch,
      lidDeg: LID_OPEN_DEG,
      eyeOpening: FACE.eyeOpening.min,
    },
    rings: { separation: 1, assembly: 0, spinDeg: [11, -22, 33, -44, 55] },
    light: { key: 0.9, inner: 1, centreGlow: 0.15 },
  },
  "portal-assembled": {
    camera: {
      position: v(1.4, 0.7, 15.8),
      target: v(0.2, 0.2, PORTAL_Z),
      fovDeg: 44,
      rollDeg: 0,
    },
    watch: {
      ...restWatch,
      lidDeg: LID_OPEN_DEG,
      eyeOpening: FACE.eyeOpening.min,
    },
    rings: { separation: 1, assembly: 1, spinDeg: [16, -32, 48, -64, 80] },
    light: { key: 0.85, inner: 1, centreGlow: 0.55 },
  },
  "portal-flight": {
    camera: {
      position: v(0.12, 0.06, 5.2),
      target: v(0, 0, PORTAL_Z - 1),
      fovDeg: 50,
      rollDeg: 0.8,
    },
    watch: {
      ...restWatch,
      lidDeg: LID_OPEN_DEG,
      eyeOpening: FACE.eyeOpening.min,
    },
    rings: { separation: 1, assembly: 1, spinDeg: [20, -40, 60, -80, 100] },
    light: { key: 0.8, inner: 1, centreGlow: 0.85 },
  },
};
