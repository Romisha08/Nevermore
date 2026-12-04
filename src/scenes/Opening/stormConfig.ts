// ═══════════════════════════════════════════════════════════════════════════
// Storm scene configuration (design §6). Data only: components read these
// values, so pacing and look can be tuned without touching component logic.
// ═══════════════════════════════════════════════════════════════════════════

/** The single accessible description of the storm artwork (design §6.8). */
export const STORM_SCENE_LABEL =
  "A friendly castle on a hill on a stormy night, with glowing windows.";

// ─── Layers and the approach (design §6.1, §6.2) ─────────────────────────────

/** Back-to-front layer names (design §6.1, layers 1–10). */
export const STORM_LAYERS = [
  "sky",
  "moon",
  "lightning",
  "cloudsBack",
  "hill",
  "castle",
  "windows",
  "doorGlow",
  // Wisps and fireflies around the castle, trees and grounds (behind the front clouds and fog)
  "magicBack",
  "cloudsFront",
  "fog",
  // Foreground wisps and near fireflies (in front of the fog)
  "magicFront",
] as const;

export type StormLayer = (typeof STORM_LAYERS)[number];

/** How much each layer grows during the approach. Near layers grow more (parallax). */
export const APPROACH_SCALE: Readonly<Record<StormLayer, number>> = {
  sky: 1.03,
  moon: 1.05,
  lightning: 1.05,
  cloudsBack: 1.08,
  hill: 1.18,
  castle: 1.25,
  windows: 1.25,
  doorGlow: 1.25,
  // Moves with the castle, so the wisps and fireflies stay with the towers and trees.
  magicBack: 1.25,
  cloudsFront: 1.12,
  fog: 1.35,
  // Moves with the fog, the nearest layer.
  magicFront: 1.35,
};

export const APPROACH_DURATION_S = 4;
/** The approach scales toward the castle doors. */
export const APPROACH_ORIGIN = "50% 62%";
export const DOOR_GLOW_DURATION_S = 1.5;
/** Reduced motion: the scene brightens from 85% to 100% instead of moving. */
export const REDUCED_MOTION_DIM_OPACITY = 0.15;

/** Cloud and fog layers are oversized by this much on each side, so their drift never shows an edge. */
export const DRIFT_OVERSIZE = "-6%";

export const MOON_GLOW_DURATION_S = 6;
export const WINDOW_FLICKER_DURATION_S = 3.5;
export const CLOUDS_BACK_DRIFT_S = 70;
export const CLOUDS_FRONT_DRIFT_S = 50;

// ─── Portrait framing ────────────────────────────────────────────────────────
// A tall phone (390×844) shows only about x 592–1008 of the 1600-wide artboard.

/**
 * In portrait, the moon and both cloud layers are cropped slightly further
 * right (object-position 56% instead of 50%). The moon, and the clouds that
 * cover its lower half, move about 66 artboard units toward the centre
 * together, so the moon sits fully on screen. Tailwind class, so it applies
 * only under (orientation: portrait).
 */
export const PORTRAIT_SKY_POSITION_CLASS = "portrait:object-[56%_50%]";

/**
 * In portrait, each layer grows only this fraction as much during the
 * approach (castle 1.25 → 1.125), so both side turrets stay on screen.
 */
export const PORTRAIT_APPROACH_DAMPING = 0.5;

/** The approach scale for a layer; gentler in portrait so the side turrets stay on screen. */
export function approachScale(name: StormLayer, portrait: boolean): number {
  const full = APPROACH_SCALE[name];
  return portrait ? 1 + (full - 1) * PORTRAIT_APPROACH_DAMPING : full;
}

// ─── Rain (design §6.3) ──────────────────────────────────────────────────────

export const RAIN_MAX_STREAKS = 60;
export const RAIN_DEFAULT_STREAKS = 48;
export const RAIN_SEED = 0x5eed;
/** Rain falls at this angle; the whole rain layer is rotated. */
export const RAIN_TILT_DEG = 12;

// ─── Fog (design §6.4) ───────────────────────────────────────────────────────

export interface FogBand {
  /** Vertical offset of the band, as a CSS translate value */
  shift: string;
  opacity: number;
  /** Drift duration in seconds */
  duration: number;
}

export const FOG_BANDS: readonly FogBand[] = [
  // Small shifts keep every band below the castle base (artboard y 632).
  { shift: "0%", opacity: 0.4, duration: 35 },
  { shift: "-1.5%", opacity: 0.32, duration: 45 },
  { shift: "-3%", opacity: 0.25, duration: 60 },
];

// ─── Lightning and thunder (design §6.5) ─────────────────────────────────────

/** The glow's opacity keyframes over LIGHTNING_GLOW_MS. Never above 0.35. */
export const LIGHTNING_GLOW_OPACITY: readonly number[] = [0, 0.35, 0.12, 0];
export const LIGHTNING_GLOW_TIMES: readonly number[] = [0, 0.2, 0.5, 1];
export const LIGHTNING_GLOW_MS = 700;
/** mist-blue-light (#A8C8E8). The glow brightens the sky; it is never white. */
export const LIGHTNING_RGB = "168, 200, 232";

/** Reduced motion: a fixed storm-glow tint replaces the animated glow. */
export const STORM_TINT_OPACITY = 0.15;
export const STORM_TINT_MS = 1500;

export const FIRST_STRIKE_MS = 3500;
export const STRIKE_INTERVAL_MIN_MS = 9000;
export const STRIKE_INTERVAL_MAX_MS = 14000;
export const THUNDER_DELAY_MIN_MS = 800;
export const THUNDER_DELAY_MAX_MS = 1600;
export const THUNDER_SEED = 0x7a11;

// ─── Entry lantern (design §6.6) ─────────────────────────────────────────────

/** The lantern flares and fades for this long before the opening starts. */
export const ENTRY_FLARE_MS = 600;
export const ENTRY_FLARE_SCALE = 1.15;

// ─── Title reveal (design §6.7) ──────────────────────────────────────────────

export const TITLE_RISE_PX = 12;
export const TITLE_FADE_S = 1.2;
/** The subtitle starts fading in this long after the heading. */
export const SUBTITLE_DELAY_S = 0.6;
/**
 * night-deep (#0D0A1A) at 75% behind the text, never below 60% anywhere the
 * text sits, so parchment-light text keeps ≥ 4.5:1 even during a lightning glow.
 */
export const TITLE_VIGNETTE =
  "radial-gradient(ellipse 90% 100% at 50% 0%, rgba(13, 10, 26, 0.8) 0%, rgba(13, 10, 26, 0.7) 55%, rgba(13, 10, 26, 0) 100%)";

// ─── Ready (design §2.1) ─────────────────────────────────────────────────────

export const READY_FADE_S = 0.6;
