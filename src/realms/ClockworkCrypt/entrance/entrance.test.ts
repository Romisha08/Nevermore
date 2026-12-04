import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { scanHex } from "@core/realm/contrast";
import { MAX_LINE_WORDS, findForbidden, wordCount } from "@core/realm/feedbackCopy";

import { CRYPT_COLOURS } from "../content/palette";
import { birdsMayCross, crossingBirdCount, decideEntry, shouldMarkSeen } from "./entranceDecision";
import type { EntryFacts } from "./entranceDecision";
import { BEATS, ENTRANCE_CAPTIONS, ENTRANCE_DURATION, REVEAL_AT, frameAt } from "./entranceTimeline";
import { FACE, clampEyeOpening } from "./faceParams";
import { SLOW_ABORT, SLOW_FRAME_MS, SLOW_WINDOW, slowStep } from "./player";
import { LID_OPEN_DEG } from "./pose";

// Task 4.5e: the entrance's pure parts (REQ-R13-08, R13-09, R13-10, R13-13, R13-15, R13-21).

const BASE: EntryFacts = { seen: false, still: false, lite: false, saveData: false, lowPower: false, hidden: false, webgl: "ok" };

describe("which entry plays (REQ-R13-08, R13-09)", () => {
  it("a first entry with full detail plays the cinematic", () => {
    expect(decideEntry(BASE)).toEqual({ mode: "cinematic", reason: "first-entry" });
  });
  it("a repeat entry plays the 2.2 s CSS transition", () => {
    expect(decideEntry({ ...BASE, seen: true })).toEqual({ mode: "css", reason: "repeat-entry" });
  });
  it.each([
    ["Still scene or reduced motion", { still: true }, "fade"],
    ["lite", { lite: true }, "css"],
    ["saveData", { saveData: true }, "css"],
    ["a low-powered device", { lowPower: true }, "css"],
    ["a hidden page", { hidden: true }, "css"],
    ["no WebGL2", { webgl: "none" }, "css"],
    ["a software renderer", { webgl: "software" }, "css"],
  ] as const)("%s never plays the cinematic", (_name, change, mode) => {
    expect(decideEntry({ ...BASE, ...change }).mode).toBe(mode);
    expect(decideEntry({ ...BASE, ...change, replay: true, seen: true }).mode).toBe(mode);
  });
  it("a replay plays the cinematic even after it was seen, and never marks it", () => {
    const d = decideEntry({ ...BASE, seen: true, replay: true });
    expect(d).toEqual({ mode: "cinematic", reason: "replay" });
    expect(shouldMarkSeen(d, true, false)).toBe(false);
  });
  it("marks entranceSeen only when a first-entry cinematic was shown and did not fail", () => {
    const first = decideEntry(BASE);
    expect(shouldMarkSeen(first, true, false)).toBe(true);
    expect(shouldMarkSeen(first, false, false)).toBe(false);
    expect(shouldMarkSeen(first, true, true)).toBe(false);
    expect(shouldMarkSeen(decideEntry({ ...BASE, lite: true }), true, false)).toBe(false);
  });
  it("lets songbirds cross only after a first entry with motion allowed", () => {
    expect(birdsMayCross(false, false, false)).toBe(true);
    expect(birdsMayCross(true, false, false)).toBe(false);
    expect(birdsMayCross(false, true, false)).toBe(false);
    expect(birdsMayCross(false, false, true)).toBe(false);
    expect(crossingBirdCount(false)).toBe(6);
    expect(crossingBirdCount(true)).toBe(3);
  });
});

const samples = Array.from({ length: Math.round(ENTRANCE_DURATION * 100) + 1 }, (_, i) => i / 100);

describe("the timeline (design 5.3.3)", () => {
  it("lasts about 7 s (6.5 to 7.5) and hands off at 6.4 s", () => {
    expect(ENTRANCE_DURATION).toBeGreaterThanOrEqual(6.5);
    expect(ENTRANCE_DURATION).toBeLessThanOrEqual(7.5);
    expect(frameAt(REVEAL_AT - 0.01).reveal).toBe(false);
    expect(frameAt(REVEAL_AT).reveal).toBe(true);
    expect(frameAt(ENTRANCE_DURATION).done).toBe(true);
    expect(BEATS.hands).toBeLessThan(BEATS.open);
  });
  it("turns the hands at most one revolution per second (REQ-R13-15)", () => {
    for (let i = 1; i < samples.length; i++) {
      const a = frameAt(samples[i - 1] ?? 0).pose.watch;
      const b = frameAt(samples[i] ?? 0).pose.watch;
      expect(Math.abs(b.minuteDeg - a.minuteDeg) / 0.01).toBeLessThanOrEqual(360);
      expect(Math.abs(b.hourDeg - a.hourDeg) / 0.01).toBeLessThanOrEqual(360);
    }
  });
  it("never rolls the camera beyond 1.2° and the watch sways only a few degrees", () => {
    for (const t of samples) {
      const p = frameAt(t).pose;
      expect(Math.abs(p.camera.rollDeg)).toBeLessThanOrEqual(1.2);
      expect(Math.abs(p.watch.swayDeg)).toBeLessThanOrEqual(3);
      expect(p.watch.lidDeg).toBeLessThanOrEqual(LID_OPEN_DEG);
      expect(p.camera.fovDeg).toBeGreaterThanOrEqual(38);
      expect(p.camera.fovDeg).toBeLessThanOrEqual(52);
    }
  });
  it("brightens the amber centre as one slow monotonic ramp and fades the canvas monotonically (no flash)", () => {
    for (let i = 1; i < samples.length; i++) {
      const a = frameAt(samples[i - 1] ?? 0);
      const b = frameAt(samples[i] ?? 0);
      expect(b.pose.light.centreGlow).toBeGreaterThanOrEqual(a.pose.light.centreGlow - 1e-9);
      expect(b.canvasOpacity).toBeLessThanOrEqual(a.canvasOpacity + 1e-9);
      // No step bigger than 5% of full brightness in 10 ms.
      expect(Math.abs(b.pose.light.centreGlow - a.pose.light.centreGlow)).toBeLessThanOrEqual(0.05);
      expect(Math.abs(b.pose.light.key - a.pose.light.key)).toBeLessThanOrEqual(0.05);
    }
  });
  it("keeps the sleepy eyes inside the approved 0.35 to 0.6 at every moment", () => {
    for (const t of samples) {
      const e = frameAt(t).pose.watch.eyeOpening;
      expect(e).toBeGreaterThanOrEqual(FACE.eyeOpening.min - 1e-9);
      expect(e).toBeLessThanOrEqual(FACE.eyeOpening.max + 1e-9);
    }
  });
  it("captions each beat in one short, kind line (REQ-R13-14)", () => {
    for (const c of ENTRANCE_CAPTIONS) {
      expect(findForbidden(c.text)).toEqual([]);
      expect(wordCount(c.text)).toBeLessThanOrEqual(MAX_LINE_WORDS);
    }
    expect(ENTRANCE_CAPTIONS.map((c) => c.text)).toContain("A golden watch opens into the Clockwork Crypt.");
  });
});

describe("the face (D25, REQ-R13-10)", () => {
  it("is bounded to a sleepy, warm look", () => {
    expect(FACE.eyeOpening.min).toBe(0.35);
    expect(FACE.eyeOpening.max).toBe(0.6);
    expect(clampEyeOpening(0)).toBe(0.35);
    expect(clampEyeOpening(1)).toBe(0.6);
    expect(FACE.irisInk).toBe("amber");
    expect(FACE.never).toEqual(expect.arrayContaining(["pupil slits", "teeth", "red", "frown"]));
  });
});

describe("slow frames (REQ-R13-13)", () => {
  it("lowers the resolution on the first slow window and aborts on the third", () => {
    let state = { frames: [] as number[], slow: 0 };
    const actions: string[] = [];
    for (let w = 0; w < SLOW_ABORT; w++)
      for (let f = 0; f < SLOW_WINDOW; f++) {
        const step = slowStep(state, SLOW_FRAME_MS * 2);
        state = { frames: step.frames, slow: step.slow };
        if (step.action !== "none") actions.push(step.action);
      }
    expect(actions).toEqual(["downscale", "abort"]);
  });
  it("does not count a smooth window", () => {
    let state = { frames: [] as number[], slow: 0 };
    for (let f = 0; f < SLOW_WINDOW * 3; f++) {
      const step = slowStep(state, 16);
      state = { frames: step.frames, slow: step.slow };
      expect(step.action).toBe("none");
    }
  });
});

describe("entrance colours (design 5.3.3)", () => {
  it("has no colour literal outside the Crypt palette in the entrance folder", () => {
    const dir = resolve(import.meta.dirname);
    const files = readdirSync(dir)
      .filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."))
      .map((f) => ({ path: f, text: readFileSync(join(dir, f), "utf8") }));
    expect(scanHex(files, CRYPT_COLOURS).strict).toEqual([]);
    for (const f of files) expect(f.text.match(/0x[0-9a-fA-F]{6}\b/g) ?? [], f.path).toEqual([]);
  });
});
