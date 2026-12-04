import type { CSSProperties } from "react";

import { DOCK_MIN_SIDE } from "./layoutMath";
import type { StageLayout } from "./layoutMath";
import { isPhonePortrait } from "./useStageSize";

/**
 * The stage and dock grid (design §9.1, §9.2). They never overlap and the dock
 * keeps a fixed size. Sizes are CSS clamp() values matching `dockFor`, so a
 * live window resize changes only CSS; React re-renders only when the dock moves.
 *
 * Landscape: the left column holds the title cartouche above the dock, and the
 * stage spans the full height beside both (as built: the title belongs to the
 * dock column, so the map keeps the whole window height).
 */
export function gridStyle(layout: StageLayout): CSSProperties {
  if (layout.dockPosition === "left") {
    return {
      gridTemplateAreas: '"title stage" "dock stage"',
      gridTemplateColumns: `clamp(${DOCK_MIN_SIDE}px, 30vw, 420px) minmax(0, 1fr)`,
      gridTemplateRows: "auto minmax(0, 1fr)",
    };
  }
  const dock = isPhonePortrait(layout)
    ? "clamp(300px, 42dvh, 380px)"
    : "clamp(232px, 30dvh, 300px)";
  return {
    gridTemplateAreas: '"stage" "dock"',
    gridTemplateRows: `minmax(0, 1fr) ${dock}`,
    gridTemplateColumns: "minmax(0, 1fr)",
  };
}
