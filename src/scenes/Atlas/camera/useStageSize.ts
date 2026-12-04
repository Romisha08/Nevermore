import { useEffect, useRef, useState } from "react";

import { computeStageLayout } from "./layoutMath";
import type { StageLayout } from "./layoutMath";

/** The layout values that change the rendered structure. Continuous sizes are handled in CSS and by the camera. */
export function layoutKey(l: StageLayout): string {
  return [
    l.dockPosition,
    isPhonePortrait(l),
    l.showAllLabels,
    l.panZoomAvailable,
    l.type.label,
    l.type.text,
    l.type.heading,
  ].join("|");
}

/** Portrait narrower than 600 px uses the taller phone dock (design §9.1). */
export function isPhonePortrait(l: StageLayout): boolean {
  return l.dockPosition === "bottom" && l.viewport.width < 600;
}

function current(): StageLayout {
  return computeStageLayout(window.innerWidth, window.innerHeight);
}

/**
 * The stage and dock layout for the window (design §9). React re-renders only
 * when the dock moves, labels switch, pan and zoom switch, or the type scale
 * steps. Dragging a window edge changes only CSS (the grid uses clamp() and the
 * camera writes variables), so live resizing never re-renders per frame.
 */
export function useStageSize(): StageLayout {
  const [layout, setLayout] = useState(current);
  // The key is compared outside React, so a resize within one layout never schedules a render at all.
  const keyRef = useRef(layoutKey(layout));

  useEffect(() => {
    const onResize = () => {
      const next = current();
      const key = layoutKey(next);
      if (key === keyRef.current) return;
      keyRef.current = key;
      setLayout(next);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return layout;
}
