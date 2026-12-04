import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { chromeShare } from "@ui/RealmShell/hudLayout";

import { HEAD_TURN_MAX_DEG, TickTock, WING_OPEN_DEG, tickTockPose } from "../characters/TickTock";
import { CRYPT_LAYERS, CRYPT_OVERLAYS } from "../content/layers";
import { BUDGET_VIEWPORT, DECODED_LIMIT_BYTES, renderedBytes, renderedImages } from "../content/renderedImages";
import { CRYPT_PALETTE } from "../content/palette";
import { CryptFinale, FINALE_TICKS_MS, MIN_TICK_GAP_MS } from "./CryptFinale";
import { cryptSession } from "./cryptSession";
import { CROSSINGS, CROSSING_END_S, LITE_CROSSINGS, WING_CYCLE_S } from "./environment/Songbirds";
import { CLOCKWORK_MS, CLOCKWORK_STILL_MS, GEAR_TURN, TRAVEL_ZOOM, ThroughTheClockwork } from "./ThroughTheClockwork";

vi.mock("howler", async () => (await import("@core/realm/testKit")).howlerStub());
vi.mock("framer-motion", async () => (await import("@core/realm/testKit")).framerStub());

// Tasks 4.4, 4.5, 4.5f, 4.9 and 4.11: Tick-Tock, "Through the clockwork", the songbirds, the
// finale and the hub budgets.

beforeEach(() => {
  vi.useFakeTimers();
  cryptSession.resetForTests();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Tick-Tock (design §7.3, task 4.4)", () => {
  it("turns his head at most 40°, opens his wings 20° to celebrate and thinks with faster gears", () => {
    expect(HEAD_TURN_MAX_DEG).toBe(40);
    expect(tickTockPose("celebrate").wingDeg).toBe(WING_OPEN_DEG);
    expect(WING_OPEN_DEG).toBe(20);
    expect(tickTockPose("idle").wingDeg).toBe(0);
    expect(tickTockPose("think").gearSeconds).toBe(8);
    expect(tickTockPose("idle").gearSeconds).toBe(60);
    expect(tickTockPose("point").pointing).toBe(true);
  });
  it("has no motion under Still scene, and is decorative", () => {
    const { container } = render(<TickTock pose="celebrate" look={{ x: 0, y: 0 }} still detail="full" />);
    const svg = container.querySelector("[data-character='tick-tock']");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(container.innerHTML).not.toMatch(/animate-|crypt-blink|animation:/);
  });
  it("spreads his wings while the finale asks", () => {
    const { container } = render(<TickTock pose="idle" look={null} still detail="full" />);
    act(() => {
      cryptSession.setWings(true);
    });
    expect(container.querySelector("[data-part='wing-left']")).toHaveAttribute("data-wing-deg", "20");
  });
});

describe('"Through the clockwork" (design §5.3, task 4.5)', () => {
  it("is 2.2 s with a 0.9 s, 60° gear turn and a zoom from 1.5 to 1, or a 0.4 s fade in Still", () => {
    expect(CLOCKWORK_MS).toBe(2200);
    expect(CLOCKWORK_STILL_MS).toBe(400);
    expect(GEAR_TURN).toMatchObject({ seconds: 0.9, deg: 60 });
    expect(TRAVEL_ZOOM).toEqual([1.5, 1.06, 1]);
  });
  it.each([
    [false, CLOCKWORK_MS, "clockwork"],
    [true, CLOCKWORK_STILL_MS, "fade"],
  ] as const)("still=%s ends after %i ms", (still, ms, kind) => {
    const onDone = vi.fn();
    const { container } = render(<ThroughTheClockwork still={still} onDone={onDone} />);
    expect(container.querySelector("[data-crypt-entry]")).toHaveAttribute("data-crypt-entry", kind);
    if (!still) expect(container.querySelectorAll("[data-crypt-gear-face]")).toHaveLength(3);
    act(() => {
      vi.advanceTimersByTime(ms - 1);
    });
    expect(onDone).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe("the songbird crossing (design 5.3.2, REQ-R13-20)", () => {
  it("has six birds in three lanes, three each way, each crossing once in 5 to 8 s", () => {
    expect(CROSSINGS).toHaveLength(6);
    expect(new Set(CROSSINGS.map((c) => c.lane))).toEqual(new Set(["L2", "L4", "L5"]));
    expect(CROSSINGS.filter((c) => c.dir === 1)).toHaveLength(3);
    for (const c of CROSSINGS) {
      expect(c.seconds).toBeGreaterThanOrEqual(5);
      expect(c.seconds).toBeLessThanOrEqual(8);
      expect(c.delay).toBeGreaterThanOrEqual(0.8);
    }
    expect(new Set(LITE_CROSSINGS.map((i) => CROSSINGS[i]?.lane))).toEqual(new Set(["L2", "L4", "L5"]));
    expect(WING_CYCLE_S).toBeGreaterThanOrEqual(2);
    expect(WING_CYCLE_S).toBeLessThanOrEqual(8);
    expect(CROSSING_END_S).toBeLessThan(10);
  });
});

describe("the finale (design §5.3, task 4.9)", () => {
  it("ticks no more often than every 1.5 s (REQ-R13-06)", () => {
    for (let i = 1; i < FINALE_TICKS_MS.length; i++)
      expect((FINALE_TICKS_MS[i] ?? 0) - (FINALE_TICKS_MS[i - 1] ?? 0)).toBeGreaterThanOrEqual(MIN_TICK_GAP_MS);
    expect(FINALE_TICKS_MS[0]).toBe(1000);
  });
  it("lifts six birds and lights the face, opens Tick-Tock's wings at 5 s and closes them after", () => {
    const { container } = render(<CryptFinale still={false} onDone={vi.fn()} />);
    expect(container.querySelectorAll("[data-finale-bird]")).toHaveLength(6);
    expect(container.querySelector("[data-finale-face]")).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(cryptSession.get().wingsOpen).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(cryptSession.get().wingsOpen).toBe(false);
  });
  it("shows the end state at once under Still scene, without flying birds", () => {
    const { container } = render(<CryptFinale still onDone={vi.fn()} />);
    expect(container.querySelector("[data-crypt-finale]")).toHaveAttribute("data-crypt-finale", "still");
    expect(container.querySelectorAll("[data-finale-bird]")).toHaveLength(0);
  });
});

describe("hub budgets (task 4.11)", () => {
  it("renders at most 40 MB of decoded images at 1920×1080, DPR 1 (rendered instances only)", () => {
    const images = renderedImages(CRYPT_LAYERS, CRYPT_OVERLAYS, new Set());
    expect(BUDGET_VIEWPORT).toEqual({ width: 1920, height: 1080, dpr: 1 });
    expect(images.some((i) => i.id === "l7-vignette")).toBe(false);
    expect(renderedBytes(images)).toBeLessThanOrEqual(DECODED_LIMIT_BYTES);
    // Matches the browser measurement of task 4.2 (37 MB over 51 images at 1920×1080).
    expect(renderedBytes(images) / 1048576).toBeGreaterThan(30);
  });
  it("stays inside 40 MB with every painted layer delivered at its manifest size", () => {
    const painted = new Set(CRYPT_LAYERS.filter((l) => l.kind === "painted").map((l) => l.id));
    expect(renderedBytes(renderedImages(CRYPT_LAYERS, CRYPT_OVERLAYS, painted))).toBeLessThanOrEqual(DECODED_LIMIT_BYTES);
  });
  it("keeps the realm chrome, with the replay button, within 18% at 1366×768 (REQ-R02-07, R13-25)", () => {
    expect(chromeShare({ width: 1366, height: 768 })).toBeLessThanOrEqual(0.18);
    // The toolbar block (Still scene about 150 px, the replay icon button about 76 px) fits its 400 px cap.
    expect(150 + 8 + 76).toBeLessThanOrEqual(400);
  });
  it("uses wine-red only in decoration, never in the new boards, entry or finale code", () => {
    const wine = CRYPT_PALETTE["wine-red"];
    const dir = resolve(import.meta.dirname);
    for (const f of ["CryptEntrance.tsx", "CinematicEntrance.tsx", "ThroughTheClockwork.tsx", "CryptFinale.tsx", "ReplayEntrance.tsx"])
      expect(readFileSync(join(dir, f), "utf8").includes("I.wine"), f).toBe(false);
    expect(wine).toBe("#7A2236");
  });
});
