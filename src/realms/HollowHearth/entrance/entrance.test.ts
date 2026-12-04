import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { soundCatalog } from "@core/audio/soundCatalog";

import {
  MANSION_DOOR,
  MANSION_WINDOWS,
} from "../components/art/mansionGeometry";
import { LANTERN_INK } from "../content/palette";
import { GRACE_MS, decidePress } from "./dismissal";
import {
  ARRIVAL_LUMA,
  BEATS,
  CAMERA_END_SCALE,
  CAMERA_START_S,
  DISMISS_FADE_S,
  DISSOLVE,
  DOOR,
  DOORWAY_LIGHT_AT,
  DOOR_OPEN,
  ENTRANCE_CAPTIONS,
  FULL_S,
  HEARTH_ENTRY_MAX_MS,
  LANTERNS,
  LANTERN_MAX_SCALE,
  MAX_AVERAGE_RATE,
  MAX_LUMA_RATE,
  MAX_PEAK_RATE,
  MIN_RAMP_S,
  SOUND_CUES,
  STILL_S,
  WINDOW_GROUPS,
  cameraSamples,
  cameraScale,
  decideHearthEntry,
  doorOnScreen,
  entranceLuma,
  entryLengthMs,
  handoverVeil,
  lanternCentre,
  lanternCounterScale,
  layerScale,
  lightLevel,
  stillLuma,
} from "./entranceTimeline";

const DT = 0.01;
const range = (from: number, to: number, step = DT) =>
  Array.from(
    { length: Math.round((to - from) / step) + 1 },
    (_, i) => from + i * step,
  );

describe("the shape of The Awakening Lanterns (entrance spec rev. 5)", () => {
  it("plays the full cinematic on every entry and Still only under Still scene; it never consults a seen flag", () => {
    expect(decideHearthEntry(false)).toBe("full");
    expect(decideHearthEntry(true)).toBe("still");
    expect(decideHearthEntry.length).toBe(1);
  });

  it("lasts at most 14 s (the owner asked for 12–15 s), the Still scene 1.8 s, and HH1 caps the entry 1 s later", () => {
    expect(FULL_S).toBeGreaterThanOrEqual(12);
    expect(FULL_S).toBeLessThanOrEqual(15);
    expect(entryLengthMs("full")).toBe(FULL_S * 1000);
    expect(STILL_S).toBeCloseTo(1.8);
    expect(entryLengthMs("still")).toBe(1800);
    expect(HEARTH_ENTRY_MAX_MS).toBe(FULL_S * 1000 + 1000);
  });

  it("keeps the owner’s eight beats in order, end to end, with no gap or pause between them", () => {
    expect(BEATS.map((b) => b.id)).toEqual([
      "darkness",
      "first-lantern",
      "awakening",
      "path-and-village",
      "camera-travel",
      "mansion-windows",
      "door-opens",
      "threshold",
    ]);
    expect(BEATS[0].start).toBe(0);
    expect(BEATS[BEATS.length - 1].end).toBe(FULL_S);
    for (let i = 1; i < BEATS.length; i++)
      expect(BEATS[i].start).toBe(BEATS[i - 1].end);
    for (const b of BEATS)
      expect(b.end - b.start, b.id).toBeLessThanOrEqual(2.6);
  });

  it("has eight free-floating lanterns alternating emerald and blue, low and high, starting with emerald", () => {
    expect(LANTERNS).toHaveLength(8);
    LANTERNS.forEach((l, i) => {
      expect(l.hue).toBe(i % 2 === 0 ? "emerald" : "blue");
      expect(l.kind).toBe(i % 2 === 0 ? "low" : "high");
      expect(lanternCentre(l).y).toBeLessThan(l.ground);
    });
    for (let i = 1; i < LANTERNS.length; i++)
      expect(Math.sign(LANTERNS[i].x - 800)).not.toBe(
        Math.sign(LANTERNS[i - 1].x - 800),
      );
  });

  it("wakes the first lantern in its beat and the other seven one by one in the awakening", () => {
    const [first, ...rest] = LANTERNS;
    expect(first.start).toBeGreaterThanOrEqual(0.4);
    expect(first.full).toBeLessThanOrEqual(2.4);
    for (const l of rest) {
      expect(l.start).toBeGreaterThanOrEqual(2);
      expect(l.start).toBeLessThan(4.5);
    }
    expect(new Set(rest.map((l) => l.start)).size).toBe(7);
  });

  it("never lets a light pop: every lantern and window takes at least 1.6 s, with an overshoot of 6% or less", () => {
    for (const l of LANTERNS) {
      expect(l.full - l.start).toBeGreaterThanOrEqual(MIN_RAMP_S - 1e-9);
      const levels = range(l.start, l.full);
      for (const t of levels)
        expect(lightLevel(l.start, l.full, t)).toBeLessThanOrEqual(1.06);
      for (let i = 1; i < levels.length; i++)
        expect(
          Math.abs(
            lightLevel(l.start, l.full, levels[i]) -
              lightLevel(l.start, l.full, levels[i - 1]),
          ),
        ).toBeLessThan(0.04);
    }
    expect(WINDOW_GROUPS.map((g) => g.start)).toEqual([9.0, 9.4, 9.8]);
  });

  it("opens the door in its beat, fills the frame with its light, then dissolves to the street at the end", () => {
    expect(DOOR_OPEN.start).toBeGreaterThanOrEqual(11);
    expect(DOOR_OPEN.end - DOOR_OPEN.start).toBeGreaterThanOrEqual(1.4);
    expect(DOORWAY_LIGHT_AT).toBeGreaterThanOrEqual(DOOR_OPEN.start);
    expect(DISSOLVE.end).toBe(FULL_S);
    // The door the camera aims at is the mansion drawing's own door.
    expect(DOOR).toEqual(MANSION_DOOR);
  });

  it('reads one caption at each beat or reveal, seven in all, each 12 words or fewer, never "going inside"', () => {
    expect(ENTRANCE_CAPTIONS).toHaveLength(7);
    for (let i = 1; i < ENTRANCE_CAPTIONS.length; i++)
      expect(ENTRANCE_CAPTIONS[i].at).toBeGreaterThan(
        ENTRANCE_CAPTIONS[i - 1].at,
      );
    for (const c of ENTRANCE_CAPTIONS) {
      expect(c.text.split(/\s+/).length).toBeLessThanOrEqual(12);
      expect(c.text).not.toMatch(/\binside\b|\benter|\bgo in\b/i);
    }
  });

  it('the mansion has windows in all three groups, of varied sizes (never a matching pair of "eyes")', () => {
    for (const g of WINDOW_GROUPS)
      expect(
        MANSION_WINDOWS.filter((w) => w.group === g.id).length,
        g.id,
      ).toBeGreaterThanOrEqual(2);
    const sizes = new Set(
      MANSION_WINDOWS.map((w) => `${String(w.w)}x${String(w.h)}`),
    );
    expect(sizes.size).toBe(MANSION_WINDOWS.length);
  });
});

describe("the camera", () => {
  it("stays still on the first lantern, then makes visible progress to 2.5 by the end", () => {
    expect(cameraScale(0)).toBe(1);
    expect(cameraScale(CAMERA_START_S)).toBe(1);
    expect(cameraScale(FULL_S)).toBeCloseTo(CAMERA_END_SCALE, 6);
    // Visible progress: at least 3% a second through the middle of the journey.
    for (const t of range(3, 12, 0.5))
      expect(
        Math.log(cameraScale(t + 0.5) / cameraScale(t)) / 0.5,
      ).toBeGreaterThan(0.03);
  });

  it("never goes over the 8% peak or average, and never reverses", () => {
    const rate = (t: number) =>
      (Math.log(cameraScale(t + DT)) - Math.log(cameraScale(t))) / DT;
    for (const t of range(0, FULL_S - DT)) {
      expect(rate(t)).toBeLessThanOrEqual(MAX_PEAK_RATE);
      expect(rate(t)).toBeGreaterThanOrEqual(-1e-9);
    }
    for (const b of BEATS) {
      const average =
        Math.log(cameraScale(b.end) / cameraScale(b.start)) / (b.end - b.start);
      expect(average, b.id).toBeLessThanOrEqual(MAX_AVERAGE_RATE);
    }
  });

  it("keeps the door readable: 20% wide as its windows light, 23% as it opens, about 30% × 83% at the end", () => {
    expect(doorOnScreen(9).width).toBeGreaterThanOrEqual(0.2);
    expect(doorOnScreen(11).width).toBeGreaterThanOrEqual(0.23);
    expect(doorOnScreen(FULL_S).width).toBeCloseTo(0.3, 1);
    expect(doorOnScreen(FULL_S).height).toBeCloseTo(0.83, 2);
  });

  it("pushes the near fog no faster than 1.25× the camera, and the keyframes follow the pure camera", () => {
    for (const t of range(0, FULL_S, 0.25))
      expect(layerScale(t, 1.2) - 1).toBeLessThanOrEqual(
        (cameraScale(t) - 1) * 1.25 + 1e-9,
      );
    const { at, times } = cameraSamples();
    expect(at[0]).toBe(0);
    expect(at[at.length - 1]).toBe(FULL_S);
    expect(times[times.length - 1]).toBe(1);
  });
});

describe("the 1.5× lantern cap (decision B7), independent of the camera zoom", () => {
  it("a lantern’s drawing on screen is never more than 1.5× its starting size, at any moment", () => {
    for (const t of range(0, FULL_S)) {
      expect(cameraScale(t) * lanternCounterScale(t)).toBeLessThanOrEqual(
        LANTERN_MAX_SCALE + 1e-9,
      );
      expect(lanternCounterScale(t)).toBeLessThanOrEqual(1);
    }
  });

  it("the cap holds for any zoom: the counter-scale only depends on the camera", () => {
    expect(cameraScale(FULL_S) * lanternCounterScale(FULL_S)).toBeCloseTo(
      LANTERN_MAX_SCALE,
      9,
    );
    expect(lanternCounterScale(0)).toBe(1);
  });
});

describe("brightness (entrance spec §4.4)", () => {
  it("the frame brightens smoothly: never more than 0.05 mean luminance per second", () => {
    for (const t of range(0, FULL_S - DT))
      expect(
        Math.abs(entranceLuma(t + DT) - entranceLuma(t)) / DT,
      ).toBeLessThanOrEqual(MAX_LUMA_RATE + 1e-9);
    expect(entranceLuma(FULL_S)).toBe(ARRIVAL_LUMA);
  });

  it("an early Skip hands over in 0.4 s through a dim veil that lifts at that rate too", () => {
    for (const t of [0, 1, 3, 6, 10, 13]) {
      const luma = entranceLuma(t);
      const veil = handoverVeil(luma);
      expect(veil.opacity).toBeCloseTo(1 - luma / ARRIVAL_LUMA, 6);
      expect(veil.liftS).toBeGreaterThanOrEqual(DISMISS_FADE_S);
      expect((ARRIVAL_LUMA - luma) / veil.liftS).toBeLessThanOrEqual(
        MAX_LUMA_RATE + 1e-9,
      );
    }
    expect(handoverVeil(ARRIVAL_LUMA).opacity).toBe(0);
    expect(stillLuma(STILL_S)).toBe(ARRIVAL_LUMA);
  });
});

describe("dismissal (owner conditions B5 and B6)", () => {
  const press = (over: Partial<Parameters<typeof decidePress>[0]>) =>
    decidePress({
      kind: "pointer",
      onSkip: false,
      elapsedMs: 5000,
      audioLocked: false,
      ...over,
    });

  it("Skip and Escape end it at once, even in the first moment", () => {
    expect(press({ onSkip: true, elapsedMs: 0 })).toBe("skip-control");
    expect(press({ kind: "key", key: "Escape", elapsedMs: 0 })).toBe("dismiss");
    expect(press({ kind: "key", key: "Escape", audioLocked: true })).toBe(
      "dismiss",
    );
  });

  it("Tab and modifier keys never end it", () => {
    for (const key of ["Tab", "Shift", "Control", "Alt", "Meta"]) {
      expect(press({ kind: "key", key })).toBe("ignore");
      expect(press({ kind: "key", key, audioLocked: true })).toBe("unlock");
    }
  });

  it("the press that unlocks audio does not end it", () => {
    expect(press({ audioLocked: true })).toBe("unlock");
    expect(press({ kind: "key", key: "Enter", audioLocked: true })).toBe(
      "unlock",
    );
  });

  it("stray presses in the first 0.8 s are ignored, and later presses still end it", () => {
    expect(press({ elapsedMs: 0 })).toBe("ignore");
    expect(press({ elapsedMs: GRACE_MS - 1 })).toBe("ignore");
    expect(press({ elapsedMs: GRACE_MS })).toBe("dismiss");
    expect(press({ kind: "key", key: "Enter", elapsedMs: 12_000 })).toBe(
      "dismiss",
    );
  });
});

describe("sound and colour", () => {
  it("uses only approved cue types from existing catalog entries, each with a visible beat", () => {
    expect(SOUND_CUES).toHaveLength(LANTERNS.length + 1);
    for (const cue of SOUND_CUES) {
      expect(Object.keys(soundCatalog)).toContain(cue.event);
      expect(cue.at).toBeLessThan(FULL_S);
    }
    LANTERNS.forEach((l, i) => {
      expect(SOUND_CUES[i].at).toBe(l.start);
    });
  });

  it("the entrance code holds no colour of its own: only the four approved tokens and their named same-hue tints", () => {
    const dir = resolve(import.meta.dirname, "../components/entrance");
    const files = [
      ...readdirSync(dir).map((n) => join(dir, n)),
      resolve(import.meta.dirname, "../components/HearthEntrance.tsx"),
    ].filter((f) => statSync(f).isFile() && !f.endsWith(".test.tsx"));
    const hex = files.flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(/#[0-9A-Fa-f]{3,8}\b/g)].map(
        (m) => m[0],
      ),
    );
    expect(hex).toEqual([]);
    const allowed = new Set(Object.values(LANTERN_INK));
    expect(allowed.size).toBe(10);
    // No purple, yellow, gold or amber: every entrance colour's hue sits between green and blue.
    for (const c of allowed) {
      const [r, g, b] = [1, 3, 5].map(
        (i) => parseInt(c.slice(i, i + 2), 16) / 255,
      );
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const d = max - min;
      const hue =
        max === g
          ? 60 * ((b - r) / d) + 120
          : max === b
            ? 60 * ((r - g) / d) + 240
            : 60 * (((g - b) / d) % 6);
      expect(hue, c).toBeGreaterThanOrEqual(155);
      expect(hue, c).toBeLessThanOrEqual(220);
    }
  });
});
