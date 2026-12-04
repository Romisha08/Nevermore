// ═══════════════════════════════════════════════════════════════════════════
// Where a speech bubble goes (design §3.12, REQ-R03-12). Pure, in viewport px.
// Tries above, right, left, then below the speaker, 12 px away, and takes the
// first spot inside the viewport that overlaps nothing to avoid. If none is
// free, the bubble docks under the activity title bar, at most 40% wide.
// ═══════════════════════════════════════════════════════════════════════════

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export type BubbleSide = "top" | "right" | "left" | "bottom" | "docked";

export interface BubblePlacement {
  x: number;
  y: number;
  side: BubbleSide;
  /** The bubble's width at this placement (narrower when docked). */
  width: number;
}

export const BUBBLE_MARGIN = 12;
/** The global AudioControls button lives in this bottom-right corner. */
export const AUDIO_CORNER = 68;

export function audioCorner(viewport: Size): Rect {
  return {
    x: viewport.width - AUDIO_CORNER,
    y: viewport.height - AUDIO_CORNER,
    width: AUDIO_CORNER,
    height: AUDIO_CORNER,
  };
}

export function overlaps(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

function inside(r: Rect, viewport: Size): boolean {
  return (
    r.x >= 0 &&
    r.y >= 0 &&
    r.x + r.width <= viewport.width &&
    r.y + r.height <= viewport.height
  );
}

/** Bubble width beside a speaker: 220–320 px, never wider than the viewport allows. */
export function bubbleWidth(viewport: Size): number {
  return Math.min(
    320,
    Math.max(220, viewport.width * 0.4),
    viewport.width - 2 * BUBBLE_MARGIN,
  );
}

/** A docked bubble is at most 40% of the viewport wide (REQ-R03-12). */
export function dockedWidth(viewport: Size): number {
  return Math.min(bubbleWidth(viewport), viewport.width * 0.4);
}

export function placeBubble(
  anchor: Rect,
  size: Size,
  avoid: readonly Rect[],
  viewport: Size,
  dockTop = 72,
): BubblePlacement {
  const m = BUBBLE_MARGIN;
  const w = size.width;
  const cx = anchor.x + anchor.width / 2 - w / 2;
  const cy = anchor.y + anchor.height / 2 - size.height / 2;
  const candidates: BubblePlacement[] = [
    { side: "top", x: cx, y: anchor.y - m - size.height, width: w },
    { side: "right", x: anchor.x + anchor.width + m, y: cy, width: w },
    { side: "left", x: anchor.x - m - w, y: cy, width: w },
    { side: "bottom", x: cx, y: anchor.y + anchor.height + m, width: w },
  ];
  const blockers = [...avoid, audioCorner(viewport)];
  for (const c of candidates) {
    const box = { x: c.x, y: c.y, width: w, height: size.height };
    if (inside(box, viewport) && !blockers.some((b) => overlaps(box, b)))
      return c;
  }
  const docked = dockedWidth(viewport);
  return {
    side: "docked",
    x: Math.max(0, (viewport.width - docked) / 2),
    y: dockTop + 8,
    width: docked,
  };
}
