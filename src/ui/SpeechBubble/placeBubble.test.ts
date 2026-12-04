import { describe, expect, it } from "vitest";

import { seededRandom } from "@core/realm/performance";

import {
  AUDIO_CORNER,
  BUBBLE_MARGIN,
  audioCorner,
  dockedWidth,
  overlaps,
  placeBubble,
} from "./placeBubble";
import type { Rect, Size } from "./placeBubble";

const laptop: Size = { width: 1366, height: 768 };
const size: Size = { width: 300, height: 112 };
const at = (x: number, y: number, s = 80): Rect => ({
  x,
  y,
  width: s,
  height: s,
});
const box = (
  p: { x: number; y: number; width: number },
  h = size.height,
): Rect => ({ x: p.x, y: p.y, width: p.width, height: h });

describe("placeBubble (design §3.12, REQ-R03-12)", () => {
  it("goes above the speaker when there is room", () => {
    const p = placeBubble(at(600, 400), size, [], laptop);
    expect(p.side).toBe("top");
    expect(p.y + size.height).toBe(400 - BUBBLE_MARGIN);
  });

  it("goes to the right when the top is off screen", () => {
    expect(placeBubble(at(600, 20), size, [], laptop).side).toBe("right");
  });

  it("goes to the left when the top and right are both unavailable", () => {
    expect(placeBubble(at(1200, 20), size, [], laptop).side).toBe("left");
  });

  it("goes below when top, right and left are all blocked", () => {
    const anchor = at(600, 300);
    const avoid = [
      { x: 0, y: 0, width: laptop.width, height: 290 },
      { x: 0, y: 290, width: 590, height: 100 },
      { x: 690, y: 290, width: 676, height: 100 },
    ];
    expect(placeBubble(anchor, size, avoid, laptop).side).toBe("bottom");
  });

  it("never covers the AudioControls corner", () => {
    // Below the speaker fits on screen but lands on the corner; every other side is blocked.
    const v = { width: 800, height: 420 };
    const anchor = at(560, 200);
    const avoid = [
      { x: 0, y: 0, width: 800, height: 195 },
      { x: 0, y: 195, width: 555, height: 90 },
      { x: 645, y: 195, width: 155, height: 90 },
    ];
    const p = placeBubble(anchor, size, avoid, v);
    const below = {
      x: 560 + 40 - size.width / 2,
      y: 200 + 80 + BUBBLE_MARGIN,
      width: size.width,
      height: size.height,
    };
    expect(below.y + below.height).toBeLessThanOrEqual(v.height);
    expect(overlaps(below, audioCorner(v))).toBe(true);
    expect(p.side).toBe("docked");
    expect(audioCorner(v)).toEqual({
      x: 800 - AUDIO_CORNER,
      y: 420 - AUDIO_CORNER,
      width: AUDIO_CORNER,
      height: AUDIO_CORNER,
    });
  });

  it("keeps clear of hotspot circles (as their bounding boxes)", () => {
    const anchor = at(600, 400);
    const hotspot = { x: 560, y: 260, width: 140, height: 140 };
    const p = placeBubble(anchor, size, [hotspot], laptop);
    expect(p.side).not.toBe("top");
    expect(overlaps(box(p), hotspot)).toBe(false);
  });

  it("keeps clear of the activity frame bar, and docks under it when nothing else is free", () => {
    const bar = { x: 0, y: 0, width: laptop.width, height: 64 };
    const everything = {
      x: 0,
      y: 64,
      width: laptop.width,
      height: laptop.height - 64,
    };
    const p = placeBubble(at(600, 300), size, [bar, everything], laptop, 64);
    expect(p).toMatchObject({ side: "docked", y: 72 });
    expect(p.width).toBeLessThanOrEqual(laptop.width * 0.4);
    expect(p.x).toBeCloseTo((laptop.width - p.width) / 2);
  });

  it("docked bubbles are at most 40% of the viewport wide at every test stage", () => {
    for (const v of [
      laptop,
      { width: 568, height: 320 },
      { width: 390, height: 844 },
    ]) {
      expect(dockedWidth(v)).toBeLessThanOrEqual(v.width * 0.4 + 1e-9);
    }
  });

  it("over many random scenes, a placed bubble is on screen and overlaps nothing it must avoid", () => {
    const random = seededRandom(42);
    for (let i = 0; i < 500; i++) {
      const anchor = at(
        random() * (laptop.width - 80),
        random() * (laptop.height - 80),
      );
      const avoid = Array.from({ length: 4 }, () =>
        at(random() * laptop.width, random() * laptop.height, 124),
      );
      const p = placeBubble(anchor, size, avoid, laptop);
      if (p.side === "docked") continue;
      const b = box(p);
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(laptop.width);
      expect(b.y + b.height).toBeLessThanOrEqual(laptop.height);
      for (const a of [...avoid, audioCorner(laptop)])
        expect(overlaps(b, a)).toBe(false);
    }
  });
});
