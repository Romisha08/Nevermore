import {
  FIT_HEIGHT,
  FIT_WIDTH,
  KINGDOM_HIT_RADIUS,
  LABELS_MIN_SCALE,
  ZOOM_UI_MAX_SCALE,
} from "../atlasLayout";

// ═══════════════════════════════════════════════════════════════════════════
// Stage and dock layout (design §9). Pure functions, so every number in the
// viewport table can be tested without a DOM.
// ═══════════════════════════════════════════════════════════════════════════

export type DockPosition = "left" | "bottom";

/** Sizes that step up on large desktop windows (design §9.7). */
export interface TypeScale {
  /** Kingdom label size in px. */
  label: number;
  /** Panel and dialogue text size in px. */
  text: number;
  /** Panel heading size in px. */
  heading: number;
  /** Morrow's idle size in px. */
  morrow: number;
}

export interface StageLayout {
  viewport: { width: number; height: number };
  dockPosition: DockPosition;
  /** Dock width when on the left, dock height when at the bottom, in px. */
  dockSize: number;
  stage: { width: number; height: number };
  /** The archipelago box on screen at the overview, in px. */
  map: { width: number; height: number };
  /** Overview scale: screen px per world unit. */
  scale: number;
  /** Diameter of a kingdom hit circle at the overview, in px. */
  hitDiameter: number;
  /** All six kingdom labels show (otherwise only the selected one). */
  showAllLabels: boolean;
  /** Pan and zoom controls are offered. */
  panZoomAvailable: boolean;
  /** How much smaller the map is than it would be with the whole screen, 0 to 1. */
  mapLoss: number;
  type: TypeScale;
}

const clamp = (n: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, n));

/** Smallest width of a dock on the left, in px. Mirrored by the CSS clamp in gridStyle.ts. */
export const DOCK_MIN_SIDE = 244;

/** The overview scale for an area: the archipelago box fits inside it. */
export function fitScaleFor(width: number, height: number): number {
  return Math.min(width / FIT_WIDTH, height / FIT_HEIGHT);
}

export function typeScaleFor(
  viewportWidth: number,
  viewportHeight: number,
): TypeScale {
  const large = viewportWidth >= 1920;
  return {
    label: large ? 18 : 16,
    text: large ? 18 : 16,
    heading: large ? 28 : 24,
    morrow: Math.round(clamp(0.17 * viewportHeight, 140, 220)),
  };
}

/** Dock position and size for a viewport (design §9.1). */
export function dockFor(
  width: number,
  height: number,
): { position: DockPosition; size: number } {
  // As built: minimum 244 px (design 248). With the archipelago fit, the smallest
  // landscape phone (568 × 320) would otherwise lose more than 5.6% of the map.
  if (width >= height)
    return {
      position: "left",
      size: Math.round(clamp(0.3 * width, DOCK_MIN_SIDE, 420)),
    };
  if (width < 600)
    return {
      position: "bottom",
      size: Math.round(clamp(0.42 * height, 300, 380)),
    };
  return {
    position: "bottom",
    size: Math.round(clamp(0.3 * height, 232, 300)),
  };
}

export function computeStageLayout(
  viewportWidth: number,
  viewportHeight: number,
): StageLayout {
  const dock = dockFor(viewportWidth, viewportHeight);
  const stage =
    dock.position === "left"
      ? { width: viewportWidth - dock.size, height: viewportHeight }
      : { width: viewportWidth, height: viewportHeight - dock.size };
  const scale = fitScaleFor(stage.width, stage.height);
  const fullScreen = fitScaleFor(viewportWidth, viewportHeight);
  return {
    viewport: { width: viewportWidth, height: viewportHeight },
    dockPosition: dock.position,
    dockSize: dock.size,
    stage,
    map: { width: FIT_WIDTH * scale, height: FIT_HEIGHT * scale },
    scale,
    hitDiameter: KINGDOM_HIT_RADIUS * 2 * scale,
    showAllLabels: scale >= LABELS_MIN_SCALE,
    panZoomAvailable: scale < ZOOM_UI_MAX_SCALE,
    mapLoss: fullScreen > 0 ? 1 - scale / fullScreen : 0,
    type: typeScaleFor(viewportWidth, viewportHeight),
  };
}
