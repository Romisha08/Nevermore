// The watch face (design 5.3.3, D25): sleepy and curious, never eerie. These numbers are the
// only knobs for the face, so the child-safety review (Checkpoint 4a) and the face-parameter
// test (task 4.5e) check one place.

export const FACE = {
  /** Visible fraction of each eye (0 closed, 1 wide open). Bounded to look sleepy, never staring. */
  eyeOpening: { min: 0.35, max: 0.6, rest: 0.48 },
  /** Sub-dial eyes: centre offset from the arbor, and radius, in watch units (dial radius 3.54). */
  eyeOffset: { x: 1.22, y: 0.58 },
  eyeRadius: 0.55,
  /** Iris and catch-light colours are palette names (warm amber only, never red). */
  irisInk: "amber",
  glintInk: "amberLight",
  irisGlow: 0.5,
  /** The engraved smile: a shallow arc under the arbor. Depth is the sag of the arc. */
  smile: { centreY: 0.6, radius: 2.0, arcDeg: 50, depth: 0.19, groove: 0.035 },
  /** Things the face never has. */
  never: [
    "pupil slits",
    "teeth",
    "red",
    "frown",
    "eyebrows",
    "moving toward the camera",
  ],
} as const;

/** Clamp an eye opening into the approved sleepy range. */
export function clampEyeOpening(value: number): number {
  return Math.min(FACE.eyeOpening.max, Math.max(FACE.eyeOpening.min, value));
}

/**
 * Rotation (radians, about the eye's X axis) of the hemispherical eyelid that leaves
 * `opening` of the eye's height visible. 0.5 leaves the lid at the equator.
 */
export function eyelidAngle(opening: number): number {
  return Math.acos(2 * clampEyeOpening(opening) - 1) - Math.PI / 2;
}
