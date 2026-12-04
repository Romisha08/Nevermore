import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FIT_HEIGHT, MAX_ZOOM, MIN_ZOOM } from "../atlasLayout";

import { CameraController, SETTLE_START_ZOOM } from "./cameraController";
import { isVisible } from "./cameraMath";

interface FakeTween {
  onUpdate: (t: number) => void;
  onComplete: () => void;
  duration: number;
  stop: ReturnType<typeof vi.fn>;
}
const tweens: FakeTween[] = [];

vi.mock("framer-motion", () => ({
  animate: (
    _from: number,
    _to: number,
    opts: {
      onUpdate: (t: number) => void;
      onComplete: () => void;
      duration: number;
    },
  ) => {
    const t: FakeTween = {
      onUpdate: opts.onUpdate,
      onComplete: opts.onComplete,
      duration: opts.duration,
      stop: vi.fn(),
    };
    tweens.push(t);
    return { stop: t.stop };
  },
}));

const PHONE = { width: 390, height: 489 };
const DESKTOP = { width: 1500, height: 1080 };

let frames: (() => void)[] = [];
const flush = () => {
  const run = frames;
  frames = [];
  for (const f of run) f();
};

function make(reducedMotion = false) {
  const stage = document.createElement("div");
  const world = document.createElement("div");
  stage.appendChild(world);
  document.body.appendChild(stage);
  const c = new CameraController(stage, world, {
    reducedMotion,
    requestFrame: (cb) => frames.push(cb),
    cancelFrame: () => undefined,
  });
  return { stage, world, c };
}

function pointer(type: string, x: number, y: number, target: EventTarget) {
  const e = new MouseEvent(type, {
    clientX: x,
    clientY: y,
    bubbles: true,
    cancelable: true,
    button: 0,
  });
  Object.defineProperties(e, {
    pointerId: { value: 1 },
    isPrimary: { value: true },
  });
  target.dispatchEvent(e);
}

function finishTween() {
  const t = tweens[tweens.length - 1];
  t.onUpdate(1);
  t.onComplete();
}

beforeEach(() => {
  tweens.length = 0;
  frames = [];
});
afterEach(() => {
  document.body.innerHTML = "";
});

describe("CameraController (task C1)", () => {
  it("writes the camera variables for the overview on a large stage", () => {
    const { stage, c } = make();
    c.setStageSize(DESKTOP.width, DESKTOP.height);
    expect(c.isAvailable()).toBe(false);
    const fit = 1080 / FIT_HEIGHT;
    expect(Number(stage.style.getPropertyValue("--cam-s"))).toBeCloseTo(fit, 5);
    // World centre (1100) lands on the stage centre.
    const x = parseFloat(stage.style.getPropertyValue("--cam-x"));
    expect(x + 1100 * fit).toBeCloseTo(DESKTOP.width / 2, 3);
  });

  it("locks the camera on large stages: drag, wheel, keys and zoom buttons do nothing", () => {
    const { stage, c } = make();
    c.setStageSize(DESKTOP.width, DESKTOP.height);
    pointer("pointerdown", 100, 100, stage);
    pointer("pointermove", 300, 300, stage);
    pointer("pointerup", 300, 300, stage);
    flush();
    c.zoomIn();
    stage.dispatchEvent(
      new WheelEvent("wheel", { deltaY: -100, cancelable: true }),
    );
    stage.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    );
    expect(c.getCamera()).toEqual({ cx: 1100, cy: 1100, f: 1 });
    expect(tweens).toHaveLength(0);
  });

  it("offers pan and zoom on a phone-sized stage", () => {
    const { c } = make();
    const seen: boolean[] = [];
    c.subscribe(() => seen.push(c.isAvailable()));
    c.setStageSize(PHONE.width, PHONE.height);
    expect(c.isAvailable()).toBe(true);
    expect(seen).toEqual([true]);
  });

  it("treats a small press as a tap, not a drag, and lets its click through", () => {
    const { stage, c } = make();
    c.setStageSize(PHONE.width, PHONE.height);
    c.zoomIn();
    finishTween();
    const before = c.getCamera();
    const button = document.createElement("button");
    stage.appendChild(button);
    const clicked = vi.fn();
    button.addEventListener("click", clicked);
    pointer("pointerdown", 100, 100, button);
    pointer("pointermove", 105, 104, button);
    pointer("pointerup", 105, 104, button);
    button.click();
    flush();
    expect(c.getCamera()).toEqual(before);
    expect(clicked).toHaveBeenCalledTimes(1);
  });

  it("drags the map past 8 px, sets will-change only while dragging, and swallows the click after", () => {
    const { stage, world, c } = make();
    c.setStageSize(PHONE.width, PHONE.height);
    c.zoomIn();
    finishTween();
    const before = c.getCamera();
    const button = document.createElement("button");
    stage.appendChild(button);
    const clicked = vi.fn();
    button.addEventListener("click", clicked);
    pointer("pointerdown", 100, 100, button);
    pointer("pointermove", 140, 100, button);
    expect(world.style.willChange).toBe("transform");
    flush();
    expect(c.getCamera().cx).toBeLessThan(before.cx);
    pointer("pointerup", 140, 100, button);
    expect(world.style.willChange).toBe("");
    button.click();
    expect(clicked).not.toHaveBeenCalled();
  });

  it("keeps zoom between 1 and 2.5", () => {
    const { c } = make(true);
    c.setStageSize(PHONE.width, PHONE.height);
    for (let i = 0; i < 10; i++) c.zoomIn();
    expect(c.getCamera().f).toBe(MAX_ZOOM);
    for (let i = 0; i < 10; i++) c.zoomOut();
    expect(c.getCamera().f).toBe(MIN_ZOOM);
  });

  it("returns to the whole map in one reset", () => {
    const { c } = make();
    c.setStageSize(PHONE.width, PHONE.height);
    c.focusOn({ x: 400, y: 1100 });
    finishTween();
    c.reset();
    finishTween();
    expect(c.getCamera()).toEqual({ cx: 1100, cy: 1100, f: 1 });
  });

  it("focusOn brings a landmark into view", () => {
    const { c } = make();
    c.setStageSize(PHONE.width, PHONE.height);
    c.focusOn({ x: 1800, y: 1080 });
    finishTween();
    expect(c.getCamera().f).toBeCloseTo(1.8, 5);
    expect(isVisible({ x: 1800, y: 1080 }, c.getCamera(), PHONE)).toBe(true);
  });

  it("keeps the view through a resize or rotation", () => {
    const { c } = make(true);
    c.setStageSize(PHONE.width, PHONE.height);
    c.focusOn({ x: 750, y: 494 });
    const before = c.getCamera();
    c.setStageSize(PHONE.height, PHONE.width);
    expect(c.getCamera().f).toBeCloseTo(before.f, 5);
    expect(
      isVisible({ x: 750, y: 494 }, c.getCamera(), {
        width: PHONE.height,
        height: PHONE.width,
      }),
    ).toBe(true);
  });

  it("makes every move instant under reduced motion and never plays the settle", () => {
    const { c } = make(true);
    c.setStageSize(PHONE.width, PHONE.height);
    c.zoomIn();
    c.settle();
    expect(tweens).toHaveLength(0);
    expect(c.getCamera().f).toBeCloseTo(1.4, 5);
  });

  it("settles from 8% closer over 1.8 s, and the first press cancels it", () => {
    const { c } = make();
    c.setStageSize(DESKTOP.width, DESKTOP.height);
    c.settle();
    expect(c.getCamera().f).toBeCloseTo(SETTLE_START_ZOOM, 5);
    expect(tweens[0].duration).toBe(1.8);
    window.dispatchEvent(new MouseEvent("pointerdown"));
    expect(tweens[0].stop).toHaveBeenCalled();
    expect(c.getCamera()).toEqual({ cx: 1100, cy: 1100, f: 1 });
  });

  it("travels toward a kingdom even where the camera is locked", () => {
    const { c } = make();
    c.setStageSize(DESKTOP.width, DESKTOP.height);
    c.travelTo({ x: 400, y: 1080 });
    expect(tweens).toHaveLength(1);
    finishTween();
    expect(c.getCamera().f).toBeGreaterThan(1);
  });

  it("removes every listener on dispose", () => {
    const { stage, c } = make();
    c.setStageSize(PHONE.width, PHONE.height);
    c.zoomIn();
    finishTween();
    const before = c.getCamera();
    c.dispose();
    pointer("pointerdown", 100, 100, stage);
    pointer("pointermove", 200, 100, stage);
    flush();
    stage.dispatchEvent(new KeyboardEvent("keydown", { key: "0" }));
    expect(c.getCamera()).toEqual(before);
  });
});
