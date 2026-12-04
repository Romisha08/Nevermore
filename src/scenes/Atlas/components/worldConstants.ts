import { WORLD_SIZE } from "../atlasLayout";
import type { ArtBox } from "../atlasLayout";

/** The full 2200 × 2200 world box, for world-sized layers (roads, bridges, islets). */
export const WORLD_BOX: ArtBox = { x: 0, y: 0, w: WORLD_SIZE, h: WORLD_SIZE };

/** Kingdom layer strengths for each state (design §6). */
export const KINGDOM_STATE = {
  unvisited: { glow: 1, lights: 0.5, mist: 1 },
  visited: { glow: 0.55, lights: 1, mist: 0.35 },
} as const;

/** Lite mode keeps one still fog band (design §8.5). */
export const LITE_FOG_BAND = "fog-upper";

/**
 * The lifted island's outline and floating shadow. drop-shadow follows the
 * land art's own edge, so the gold traces the island's real coastline, and
 * the offset dark shadow falls on the sea below it. Applied only to the one
 * island whose details are showing (palette colours: lantern-amber-light,
 * lantern-amber, night-deep).
 */
// Performance (Spec 03 F2): three shadows, not four, and the filter is switched
// on at once rather than transitioned. A transitioned filter repaints the
// whole island every frame for 300 ms, which caused 80–170 ms frames on first hover.
export const LIFTED_LAND_FILTER =
  "drop-shadow(0 0 3px #FFCF7A) drop-shadow(0 0 10px #F4A832) drop-shadow(0 30px 16px rgb(13 10 26 / 0.8))";
