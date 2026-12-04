import { describe, expect, it } from "vitest";

import type { WebpInfo } from "@core/realm/webpHeader";

import { ALPHA_RULES, CRYPT_ART_LIMITS, FIRST_FRAME_LAYER_IDS, alphaFindings, alphaReport, cryptBudget, expectedPixels, layerFileProblems } from "./intake";
import { CRYPT_LAYERS } from "./layers";
import type { CryptLayer } from "./layers";

// Task 4.2c intake rules (design 5.3.5, 5.3.12; REQ-R13-12, R13-22, R13-23, D39).
const byId = (id: string): CryptLayer => {
  const l = CRYPT_LAYERS.find((x) => x.id === id);
  if (!l) throw new Error(id);
  return l;
};
const webp = (width: number, height: number, alpha: boolean): WebpInfo => ({ format: "VP8X", width, height, alpha });

describe("painted-layer file checks", () => {
  it("expects the manifest's exact pixel sizes (the Clockhouse at 1.5 px per unit)", () => {
    expect(expectedPixels(byId("l0-sky"))).toEqual({ width: 1600, height: 900 });
    expect(expectedPixels(byId("l1-clockhouse"))).toEqual({ width: 1350, height: 1350 });
    expect(expectedPixels(byId("l4-ledge"))).toEqual({ width: 1000, height: 500 });
  });

  it("accepts a WebP of the exact size with alpha where it is required", () => {
    for (const l of CRYPT_LAYERS.filter((x) => x.kind === "painted")) {
      const { width, height } = expectedPixels(l);
      expect(layerFileProblems(l, webp(width, height, true)), l.id).toEqual([]);
    }
    // L0 is opaque: a file without alpha is fine there.
    expect(layerFileProblems(byId("l0-sky"), webp(1600, 900, false))).toEqual([]);
  });

  it("returns a file that is not WebP, the wrong size, or missing a required alpha channel, with the reason", () => {
    expect(layerFileProblems(byId("l2-far-valley"), null)).toEqual(["l2-far-valley: not a WebP file"]);
    expect(layerFileProblems(byId("l2-far-valley"), webp(1600, 900, true))[0]).toContain("needs exactly 1600×700");
    expect(layerFileProblems(byId("l3-mid-valley"), webp(1600, 600, false))[0]).toContain("needs a transparent (alpha) channel");
    expect(layerFileProblems(byId("l6-rails"), webp(1600, 220, true))[0]).toContain("stays vector");
  });

  it("names L0, L1 and L4 as the first-frame layers, all of them painted", () => {
    expect(FIRST_FRAME_LAYER_IDS).toEqual(["l0-sky", "l1-clockhouse", "l4-ledge"]);
    for (const id of FIRST_FRAME_LAYER_IDS) expect(byId(id).kind).toBe("painted");
  });
});

describe("the Crypt art budget (REQ-R13-12, hard limits)", () => {
  const KB = 1024;
  it("adds decoded raster, total transfer and first-frame transfer, and passes inside the limits", () => {
    const b = cryptBudget([
      { layerId: "l0-sky", kind: "svg", transfer: 4 * KB, decoded: 0 },
      { layerId: "l0-sky", kind: "webp", transfer: 70 * KB, decoded: 1600 * 900 * 4 },
      { layerId: "l2-far-valley", kind: "webp", transfer: 150 * KB, decoded: 1600 * 700 * 4 },
    ]);
    expect(b.decodedRaster).toBe((1600 * 900 + 1600 * 700) * 4);
    expect(b.totalTransfer).toBe(224 * KB);
    // L2 is progressive: it does not count toward the first frame.
    expect(b.firstFrameTransfer).toBe(74 * KB);
    expect(b.problems).toEqual([]);
  });

  it("fails each limit when it is exceeded", () => {
    const over = cryptBudget([
      { layerId: "l1-clockhouse", kind: "webp", transfer: CRYPT_ART_LIMITS.firstFrameTransfer + 1, decoded: CRYPT_ART_LIMITS.decodedRaster + 1 },
      { layerId: "l3-mid-valley", kind: "webp", transfer: CRYPT_ART_LIMITS.totalTransfer, decoded: 0 },
    ]);
    expect(over.problems.join(" | ")).toMatch(/decoded raster art .* is over 36\.00 MB/);
    expect(over.problems.join(" | ")).toMatch(/total art transfer .* is over 2\.50 MB/);
    expect(over.problems.join(" | ")).toMatch(/first-frame art .* is over 450\.0 kB/);
  });
});

describe("alpha quality report (D39)", () => {
  /** A w×h image where `alphaAt(x, y)` gives each pixel's alpha, and `rgb` its colour. */
  const image = (w: number, h: number, alphaAt: (x: number, y: number) => number, rgb = [120, 90, 40]) => {
    const px = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        px.set([...rgb, alphaAt(x, y)], i);
      }
    return px;
  };

  it("a clean cut-out with a soft rim passes", () => {
    const w = 40;
    const h = 40;
    const circle = (x: number, y: number) => {
      const d = Math.hypot(x - 20, y - 20);
      return d < 12 ? 255 : d < 15 ? Math.round(255 * (15 - d) / 3) : 0;
    };
    const r = alphaReport(image(w, h, circle), w, h);
    expect(r.transparent).toBeGreaterThan(ALPHA_RULES.minTransparent);
    expect(r.edges).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    expect(r.fringe).toBe(0);
    expect(alphaFindings(byId("l4-ledge"), r)).toEqual([]);
  });

  it("flags fake alpha (an opaque rectangle) and its hard edges", () => {
    const r = alphaReport(image(20, 10, () => 255), 20, 10);
    expect(r.opaque).toBe(1);
    const found = alphaFindings(byId("l4-ledge"), r).join(" | ");
    expect(found).toContain("the alpha is not genuine");
    for (const side of ["top", "right", "bottom", "left"]) expect(found).toContain(`the ${side} edge`);
  });

  it("flags a light halo: soft edge pixels that are near white", () => {
    const r = alphaReport(image(10, 10, (x) => (x < 5 ? 0 : 128), [250, 248, 245]), 10, 10);
    expect(r.fringe).toBe(1);
    expect(alphaFindings(byId("l3-mid-valley"), r).join(" ")).toContain("a halo");
  });

  it("skips edges the layer meets the artboard on, and skips the opaque sky", () => {
    // L5's box runs the full width: a full-opacity left or right edge is by design. Its top is open.
    const r = alphaReport(image(20, 10, (_x, y) => (y < 3 ? 0 : 255)), 20, 10);
    const found = alphaFindings(byId("l5-bridge"), r).join(" ");
    expect(found).not.toContain("left edge");
    expect(found).not.toContain("right edge");
    expect(found).not.toContain("top edge");
    expect(alphaFindings(byId("l0-sky"), alphaReport(image(4, 4, () => 255), 4, 4))).toEqual([]);
  });
});
