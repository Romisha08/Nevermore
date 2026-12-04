import { FACE } from "./faceParams";
import { LID_OPEN_DEG, PORTAL_Z } from "./pose";
import type { EntrancePose } from "./pose";

// The cinematic as a pure function of time (design 5.3.3, "Timeline code is pure"). The
// renderer reads `frameAt(t)`; nothing here touches Three.js, so every beat, speed limit and
// the brightness ramp is tested without a GPU.

/** Total length of the cinematic in seconds (REQ-R13-08: about 7 s, 6.5 to 7.5). */
export const ENTRANCE_DURATION = 7.0;
/** The DOM world reveal starts here, and the canvas fades out until ENTRANCE_DURATION. */
export const REVEAL_AT = 6.4;

/** Beat start times in seconds (design 5.3.3 table). */
export const BEATS = {
  hands: 1.0,
  handsEnd: 2.4,
  open: 2.4,
  openEnd: 3.6,
  rings: 3.6,
  ringsEnd: 5.0,
  dolly: 5.0,
  dollyEnd: 6.2,
  handoff: 6.2,
} as const;

/** Minute hand: about 0.75 revolution per second (REQ-R13-15 allows at most 1). */
export const MINUTE_SPEED_DEG = 270;
const RAMP = 0.3;
/** Ring turn rates in degrees per second, outer to inner (6 to 24, alternating direction). */
export const RING_RATES_DEG = [6, -10, 14, -19, 24] as const;
const RING_START_DEG = [4, -9, 14, -20, 27] as const;

/** The one-line captions, shown and announced in order (REQ-R13-14). */
export const ENTRANCE_CAPTIONS = [
  { at: 0, text: "A golden watch hangs in the dark." },
  { at: BEATS.hands, text: "Its hands turn backwards." },
  { at: BEATS.open, text: "A golden watch opens into the Clockwork Crypt." },
  { at: BEATS.rings, text: "The gears turn and join into a round door." },
  { at: BEATS.dolly, text: "Through the clockwork we go!" },
] as const;

export interface EntranceFrame {
  pose: EntrancePose;
  /** Canvas opacity, 1 until the hand-off, then one slow monotonic fade to 0. */
  canvasOpacity: number;
  /** Index into ENTRANCE_CAPTIONS. */
  caption: number;
  /** The world reveal may start (t at or after REVEAL_AT). */
  reveal: boolean;
  done: boolean;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Smooth start and end (ease-in-out). */
const smooth = (a: number, b: number, t: number) => {
  const k = clamp01((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const linear = (a: number, b: number, t: number) => clamp01((t - a) / (b - a));

/** Distance covered by a trapezoid speed profile: ramp up, hold, ramp down. */
function trapezoid(elapsed: number, length: number, ramp: number, speed: number): number {
  const t = Math.min(Math.max(elapsed, 0), length);
  const up = Math.min(t, ramp);
  let d = (speed * up * up) / (2 * ramp);
  const hold = Math.min(Math.max(t - ramp, 0), length - 2 * ramp);
  d += speed * hold;
  const down = Math.max(t - (length - ramp), 0);
  d += speed * down - (speed * down * down) / (2 * ramp);
  return d;
}

const v = (x: number, y: number, z: number) => ({ x, y, z });

/** Camera path (design 5.3.3: about 16 units of dolly, roll at most 1.2 degrees, no shake). */
function cameraAt(t: number): EntrancePose["camera"] {
  // A very slow settle from the closed front view to the portal view, 0 to the dolly start.
  const settle = smooth(0, BEATS.dolly, t);
  const startPos = v(0, 0.9, 15.5);
  const portalPos = v(1.4, 0.7, 15.8);
  const startAim = v(0, 0.9, 0);
  const portalAim = v(0.2, 0.2, PORTAL_Z);
  const through = smooth(BEATS.dolly, BEATS.dollyEnd, t);
  const pos = {
    x: lerp(lerp(startPos.x, portalPos.x, settle), 0, through),
    y: lerp(lerp(startPos.y, portalPos.y, settle), 0, through),
    z: lerp(lerp(startPos.z, portalPos.z, settle), -0.2, through),
  };
  const aim = {
    x: lerp(lerp(startAim.x, portalAim.x, settle), 0, through),
    y: lerp(lerp(startAim.y, portalAim.y, settle), 0, through),
    z: lerp(lerp(startAim.z, portalAim.z, settle), -8, through),
  };
  return {
    position: pos,
    target: aim,
    fovDeg: lerp(44, 50, through),
    // A gentle lean while flying through, never beyond 1.2 degrees.
    rollDeg: 0.8 * Math.sin(Math.PI * through),
  };
}

/** The pose and the overlay state at `t` seconds. Total: t is clamped into 0 to the duration. */
export function frameAt(timeSeconds: number): EntranceFrame {
  const t = Math.min(Math.max(timeSeconds, 0), ENTRANCE_DURATION);

  // Light: the key fades up over the first second; the inner light rises as the lid opens.
  const keyUp = smooth(0, 1.0, t);
  const innerUp = smooth(BEATS.open, BEATS.openEnd, t);

  // Hands turn backwards between 1.0 and 2.4 s. The hour hand moves at one twelfth.
  const handsLength = BEATS.handsEnd - BEATS.hands;
  const minuteTravel = trapezoid(t - BEATS.hands, handsLength, RAMP, MINUTE_SPEED_DEG);
  const minuteDeg = -12 - minuteTravel;
  const hourDeg = -1 - minuteTravel / 12;
  const speedNow = Math.min(
    smooth(BEATS.hands, BEATS.hands + RAMP, t),
    1 - smooth(BEATS.handsEnd - RAMP, BEATS.handsEnd, t),
  );

  // The sleepy eyes blink once slowly while the hands turn (down to the minimum and back),
  // then close to the minimum as the lid lifts. Always inside the approved 0.35 to 0.6 range.
  const rest = FACE.eyeOpening.rest;
  const blink = Math.sin(Math.PI * linear(1.5, 2.1, t));
  const lidClose = smooth(BEATS.open, BEATS.open + 0.6, t);
  const eyeOpening = lerp(rest - (rest - FACE.eyeOpening.min) * blink, FACE.eyeOpening.min, lidClose);

  const separation = smooth(BEATS.rings, BEATS.rings + 0.9, t);
  const assembly = smooth(BEATS.rings + 0.7, BEATS.ringsEnd, t);
  const spinSince = Math.max(0, t - BEATS.open);
  const spinDeg = RING_RATES_DEG.map((rate, i) => (RING_START_DEG[i] ?? 0) + rate * spinSince) as unknown as EntrancePose["rings"]["spinDeg"];

  // The amber centre brightens as one slow monotonic ramp (no flash, REQ-R13-15).
  const centreGlow = clamp01(
    0.15 * smooth(BEATS.rings, BEATS.rings + 0.9, t) +
      0.4 * smooth(BEATS.rings + 0.7, BEATS.ringsEnd, t) +
      0.45 * smooth(BEATS.dolly, BEATS.dollyEnd, t),
  );

  const pose: EntrancePose = {
    camera: cameraAt(t),
    watch: {
      // The chain sways a few degrees, never more than 3.
      swayDeg: 2.4 * Math.sin((2 * Math.PI * t) / 4.2),
      yawDeg: 0,
      lidDeg: LID_OPEN_DEG * smooth(BEATS.open, BEATS.openEnd, t),
      hourDeg,
      minuteDeg,
      eyeOpening,
      trail: speedNow,
    },
    rings: { separation, assembly, spinDeg },
    light: { key: lerp(0, 1, keyUp) * lerp(1, 0.8, smooth(BEATS.rings, BEATS.dollyEnd, t)), inner: innerUp, centreGlow },
  };

  const caption = ENTRANCE_CAPTIONS.reduce((index, c, i) => (t >= c.at ? i : index), 0);
  return {
    pose,
    canvasOpacity: 1 - smooth(REVEAL_AT, ENTRANCE_DURATION, t),
    caption,
    reveal: t >= REVEAL_AT,
    done: t >= ENTRANCE_DURATION,
  };
}
