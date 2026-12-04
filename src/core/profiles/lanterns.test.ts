import { describe, expect, it } from "vitest";

import { COLOR_NIGHT_ELEVATED, COLOR_NIGHT_SURFACE } from "@core/tokens";
import * as tokens from "@core/tokens";
import { NON_TEXT_MIN, contrastRatio } from "@core/realm/contrast";

import {
  LANTERNS,
  explorerAccessibleName,
  isLanternId,
  lanternFor,
} from "./lanterns";

describe("lanterns (Spec 05 design §7)", () => {
  it("has six lanterns with unique ids, colours, emblems and names", () => {
    expect(LANTERNS).toHaveLength(6);
    for (const key of ["id", "colour", "emblem", "label"] as const) {
      expect(new Set(LANTERNS.map((l) => l[key])).size).toBe(6);
    }
  });

  it("uses only palette token colours", () => {
    const values: unknown[] = Object.values(tokens);
    const palette = new Set(
      values.filter((v): v is string => typeof v === "string"),
    );
    for (const l of LANTERNS) expect(palette.has(l.colour), l.id).toBe(true);
  });

  it.each([COLOR_NIGHT_SURFACE, COLOR_NIGHT_ELEVATED])(
    "stands out at 3:1 or better on %s cards (WCAG 1.4.11)",
    (bg) => {
      for (const l of LANTERNS)
        expect(contrastRatio(l.colour, bg), l.id).toBeGreaterThanOrEqual(
          NON_TEXT_MIN,
        );
    },
  );

  it("names each lantern by colour and emblem, and builds explorer names", () => {
    expect(lanternFor("moon").label).toBe("Purple moon lantern");
    expect(explorerAccessibleName("Ada", "moon")).toBe(
      "Ada, purple moon lantern",
    );
    expect(isLanternId("key")).toBe(true);
    expect(isLanternId("sun")).toBe(false);
    expect(isLanternId(3)).toBe(false);
  });
});
