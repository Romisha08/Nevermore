import { describe, expect, it } from "vitest";

import { FIT_HEIGHT, FIT_WIDTH, KINGDOMS, WORLD_SIZE } from "../atlasLayout";

import {
  OVERVIEW_CAMERA,
  cameraVars,
  clampCamera,
  clampZoom,
  fitScale,
  focusCamera,
  isVisible,
  panBy,
  screenToWorld,
  worldToScreen,
  zoomBy,
} from "./cameraMath";

const STAGE = { width: 360, height: 459 };

describe("cameraMath", () => {
  it("fits the archipelago box to the stage (contain)", () => {
    // A wide stage is limited by its height, a narrow one by its width.
    expect(fitScale({ width: 1500, height: 1080 })).toBeCloseTo(
      1080 / FIT_HEIGHT,
      5,
    );
    expect(fitScale(STAGE)).toBeCloseTo(360 / FIT_WIDTH, 5);
  });

  it("pins the camera to the centre at overview", () => {
    expect(clampCamera({ cx: 50, cy: 2000, f: 1 }, STAGE)).toEqual(
      OVERVIEW_CAMERA,
    );
  });

  it("clamps zoom to 1 to 2.5", () => {
    expect(clampZoom(0.2)).toBe(1);
    expect(clampZoom(9)).toBe(2.5);
    expect(zoomBy({ ...OVERVIEW_CAMERA, f: 2 }, 5, STAGE).f).toBe(2.5);
  });

  it("keeps the visible world inside the bounds when zoomed", () => {
    const cam = clampCamera({ cx: -5000, cy: 9000, f: 2.5 }, STAGE);
    const s = fitScale(STAGE) * 2.5;
    const halfW = STAGE.width / s / 2;
    const halfH = STAGE.height / s / 2;
    expect(cam.cx - halfW).toBeGreaterThanOrEqual(-100 - 1e-6);
    expect(cam.cy + halfH).toBeLessThanOrEqual(WORLD_SIZE + 100 + 1e-6);
  });

  it("round-trips world and screen", () => {
    const cam = { cx: 900, cy: 1000, f: 1.8 };
    const p = { x: 1234, y: 777 };
    const back = screenToWorld(worldToScreen(p, cam, STAGE), cam, STAGE);
    expect(back.x).toBeCloseTo(p.x, 6);
    expect(back.y).toBeCloseTo(p.y, 6);
  });

  it("puts the camera centre at the stage centre", () => {
    const cam = { cx: 900, cy: 1000, f: 1.4 };
    const p = worldToScreen({ x: 900, y: 1000 }, cam, STAGE);
    expect(p.x).toBeCloseTo(STAGE.width / 2, 6);
    expect(p.y).toBeCloseTo(STAGE.height / 2, 6);
  });

  it("derives CSS translate and scale that match worldToScreen", () => {
    const cam = { cx: 900, cy: 1000, f: 1.4 };
    const v = cameraVars(cam, STAGE);
    const p = { x: 1500, y: 600 };
    const q = worldToScreen(p, cam, STAGE);
    expect(p.x * v.s + v.x).toBeCloseTo(q.x, 6);
    expect(p.y * v.s + v.y).toBeCloseTo(q.y, 6);
  });

  it("moves the world with a drag and stays clamped", () => {
    const start = { cx: 1100, cy: 1100, f: 2 };
    const moved = panBy(start, 60, -40, STAGE);
    expect(moved.cx).toBeLessThan(start.cx);
    expect(moved.cy).toBeGreaterThan(start.cy);
    const far = panBy(start, 1e6, 1e6, STAGE);
    expect(far.cx).toBeGreaterThanOrEqual(-100);
  });

  it("brings any kingdom into view with a focus move", () => {
    for (const k of KINGDOMS) {
      const cam = focusCamera(k.hit, 1.8, STAGE);
      expect(isVisible(k.hit, cam, STAGE)).toBe(true);
    }
  });

  it("keeps the view valid after a resize", () => {
    const cam = clampCamera({ cx: 700, cy: 700, f: 2 }, STAGE);
    const resized = clampCamera(cam, { width: 700, height: 360 });
    expect(resized.f).toBe(2);
    expect(Number.isFinite(resized.cx)).toBe(true);
  });
});
