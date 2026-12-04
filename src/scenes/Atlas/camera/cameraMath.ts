import {
  FIT_HEIGHT,
  FIT_WIDTH,
  MAX_ZOOM,
  MIN_ZOOM,
  WORLD_CENTER,
  WORLD_MARGIN,
  WORLD_SIZE,
} from "../atlasLayout";
import type { Point } from "../atlasLayout";

// ═══════════════════════════════════════════════════════════════════════════
// Camera maths (design §9.4). The camera is { cx, cy, f }: the world point at
// the stage centre and a zoom factor. All pure functions.
// ═══════════════════════════════════════════════════════════════════════════

export interface Camera {
  cx: number;
  cy: number;
  /** Zoom factor, MIN_ZOOM to MAX_ZOOM. 1 is the whole-map overview. */
  f: number;
}

export interface Size {
  width: number;
  height: number;
}

export const OVERVIEW_CAMERA: Camera = {
  cx: WORLD_CENTER.x,
  cy: WORLD_CENTER.y,
  f: MIN_ZOOM,
};

/** Overview scale: the archipelago box fits the stage (contain), centred. */
export function fitScale(stage: Size): number {
  return Math.min(stage.width / FIT_WIDTH, stage.height / FIT_HEIGHT);
}

export function clampZoom(f: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, f));
}

/** Screen px per world unit at a camera. */
export function screenScale(stage: Size, cam: Camera): number {
  return fitScale(stage) * cam.f;
}

/** Keep the visible world inside the world bounds extended by WORLD_MARGIN. At overview the camera is pinned to the centre. */
export function clampCamera(cam: Camera, stage: Size): Camera {
  const f = clampZoom(cam.f);
  if (f <= MIN_ZOOM + 1e-6) return { ...OVERVIEW_CAMERA };
  const s = fitScale(stage) * f;
  const halfW = stage.width / s / 2;
  const halfH = stage.height / s / 2;
  const lo = -WORLD_MARGIN;
  const hi = WORLD_SIZE + WORLD_MARGIN;
  const axis = (value: number, half: number): number => {
    const min = lo + half;
    const max = hi - half;
    if (min > max) return WORLD_SIZE / 2;
    return Math.min(max, Math.max(min, value));
  };
  return { cx: axis(cam.cx, halfW), cy: axis(cam.cy, halfH), f };
}

/** Screen position of a world point, in px from the stage's top-left corner. */
export function worldToScreen(p: Point, cam: Camera, stage: Size): Point {
  const s = screenScale(stage, cam);
  return {
    x: stage.width / 2 + (p.x - cam.cx) * s,
    y: stage.height / 2 + (p.y - cam.cy) * s,
  };
}

export function screenToWorld(p: Point, cam: Camera, stage: Size): Point {
  const s = screenScale(stage, cam);
  return {
    x: cam.cx + (p.x - stage.width / 2) / s,
    y: cam.cy + (p.y - stage.height / 2) / s,
  };
}

/** The CSS values for the world container: translate then scale, origin at its top-left. */
export function cameraVars(
  cam: Camera,
  stage: Size,
): { x: number; y: number; s: number } {
  const s = screenScale(stage, cam);
  return {
    x: stage.width / 2 - cam.cx * s,
    y: stage.height / 2 - cam.cy * s,
    s,
  };
}

/** A camera centred on a world point, clamped. */
export function focusCamera(target: Point, f: number, stage: Size): Camera {
  return clampCamera({ cx: target.x, cy: target.y, f }, stage);
}

/** Zoom by a factor around the stage centre, clamped. */
export function zoomBy(cam: Camera, factor: number, stage: Size): Camera {
  return clampCamera({ ...cam, f: cam.f * factor }, stage);
}

/** Pan by a screen-pixel delta (a drag moves the world with the pointer), clamped. */
export function panBy(
  cam: Camera,
  dxPx: number,
  dyPx: number,
  stage: Size,
): Camera {
  const s = screenScale(stage, cam);
  return clampCamera(
    { ...cam, cx: cam.cx - dxPx / s, cy: cam.cy - dyPx / s },
    stage,
  );
}

/** Whether a world point is fully inside the visible stage, with a margin in px. */
export function isVisible(
  p: Point,
  cam: Camera,
  stage: Size,
  marginPx = 40,
): boolean {
  const q = worldToScreen(p, cam, stage);
  return (
    q.x >= marginPx &&
    q.y >= marginPx &&
    q.x <= stage.width - marginPx &&
    q.y <= stage.height - marginPx
  );
}
