import { describe, expect, it } from "vitest";

import * as tokens from "@core/tokens";

import { SEA_LIMITS, SEA_PALETTE, toRgb, withAlpha } from "./seaPalette";
import { SEA_DRIFT, seaFragment } from "./seaShader";

const TOKEN_COLOURS = new Set<string>(
  (Object.values(tokens) as unknown[]).filter(
    (v): v is string => typeof v === "string" && v.startsWith("#"),
  ),
);

describe("sea palette and shader limits (tasks D1, D2)", () => {
  it("uses only design-token colours", () => {
    for (const c of Object.values(SEA_PALETTE))
      expect(TOKEN_COLOURS.has(c), c).toBe(true);
  });

  it("converts tokens for the shader and for CSS", () => {
    expect(toRgb("#FF8000")).toEqual([1, 128 / 255, 0]);
    expect(withAlpha("#0D0A1A", 0.5)).toBe("rgb(13 10 26 / 0.5)");
  });

  it("keeps the shader free of hard-coded colours: every colour arrives as a palette uniform", () => {
    const src = seaFragment("highp");
    expect(src).not.toMatch(/#[0-9a-f]{6}/i);
    for (const u of ["uDeep", "uMid", "uPurple", "uPurpleLight", "uMistLight"])
      expect(src).toContain(`uniform vec3 ${u}`);
  });

  it("never moves faster than about 11 world units per second", () => {
    for (const [x, y] of Object.values(SEA_DRIFT))
      expect(Math.hypot(x, y)).toBeLessThanOrEqual(SEA_LIMITS.maxSpeed);
  });

  it("never changes faster than about 0.3 Hz (speed divided by the feature size)", () => {
    const sizes = { swell: 420, fine: 170, ripple: 38 };
    for (const [layer, [x, y]] of Object.entries(SEA_DRIFT)) {
      expect(
        Math.hypot(x, y) / sizes[layer as keyof typeof sizes],
      ).toBeLessThan(0.3);
    }
  });

  it("keeps the tint and glint within the design caps", () => {
    const src = seaFragment("highp");
    expect(SEA_LIMITS.purpleTint).toBeLessThanOrEqual(0.1);
    expect(SEA_LIMITS.glintPurpleLight).toBeLessThanOrEqual(0.18);
    expect(SEA_LIMITS.glintMistLight).toBeLessThanOrEqual(0.1);
    expect(src).toContain("* 0.1000)");
    expect(src).toContain("* 0.1800)");
  });

  it("has a dither that never changes over time (no flicker)", () => {
    expect(seaFragment("highp")).toMatch(
      /col \+= \(hash\(gl_FragCoord\.xy\) - 0\.5\) \/ 255\.0;/,
    );
  });
});
