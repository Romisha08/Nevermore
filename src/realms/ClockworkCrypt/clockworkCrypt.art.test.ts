import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { scanHex } from "@core/realm/contrast";
import { hotspotLayoutProblems } from "@core/realm/hotspotLayout";

import {
  ARTBOARD,
  CRYPT_ART_DIR,
  CRYPT_FOREGROUND_RECTS,
  CRYPT_HOTSPOTS,
  CRYPT_LAYERS,
  CRYPT_OVERLAYS,
  decodedBytes,
} from "./content/layers";
import { CRYPT_COLOURS, CRYPT_PALETTE } from "./content/palette";

// Clockwork Crypt layer manifest and SVG placeholder art (tasks 4.2a, 4.2b; REQ-R13-12, R13-16, R13-22).

const REALM_DIR = resolve(import.meta.dirname);
const ART = `${join(REALM_DIR, "../../assets/scenes/realms", CRYPT_ART_DIR)}/`;
const read = (rel: string) => readFileSync(`${ART}${rel}`, "utf8");

const rootTag = (svg: string) => /<svg\b[^>]*>/.exec(svg)?.[0] ?? "";
const attr = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null;

describe("Clockwork Crypt layer manifest", () => {
  it("has unique ids and every box inside the 1600×900 artboard", () => {
    const ids = CRYPT_LAYERS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of CRYPT_LAYERS) {
      expect(l.box.x, l.id).toBeGreaterThanOrEqual(0);
      expect(l.box.y, l.id).toBeGreaterThanOrEqual(0);
      expect(l.box.x + l.box.width, l.id).toBeLessThanOrEqual(ARTBOARD.width);
      expect(l.box.y + l.box.height, l.id).toBeLessThanOrEqual(ARTBOARD.height);
    }
  });

  it("uses between 6 and 9 depth layers (REQ-R06-01)", () => {
    expect(CRYPT_LAYERS.length).toBeGreaterThanOrEqual(6);
    expect(CRYPT_LAYERS.length).toBeLessThanOrEqual(9);
  });

  it("keeps painted layers inside the decoded-size budget (REQ-R13-12)", () => {
    const painted = CRYPT_LAYERS.filter((l) => l.kind === "painted");
    const layers = painted.reduce((sum, l) => sum + decodedBytes(l), 0);
    // The layers alone leave room for about 5.5 MB of sprites inside the 36 MB limit.
    expect(layers / 1048576).toBeLessThanOrEqual(30.5);
  });

  it("requires alpha on every painted layer that sits over another", () => {
    for (const l of CRYPT_LAYERS.filter(
      (x) => x.kind === "painted" && x.id !== "l0-sky",
    ))
      expect(l.alpha, l.id).toBe("required");
    expect(CRYPT_LAYERS.find((l) => l.id === "l0-sky")?.alpha).toBe("none");
  });

  it("lists a placeholder and a painted file name for each painted layer", () => {
    for (const l of CRYPT_LAYERS) {
      expect(l.svg.endsWith(".svg"), l.id).toBe(true);
      if (l.kind === "painted")
        expect(l.webp.endsWith(".webp"), l.id).toBe(true);
    }
  });
});

describe("Clockwork Crypt SVG placeholders", () => {
  it("has an SVG at the same box for every layer (REQ-R06-08)", () => {
    for (const l of CRYPT_LAYERS) {
      expect(existsSync(`${ART}${l.svg}`), l.svg).toBe(true);
      const root = rootTag(read(l.svg));
      expect(attr(root, "viewBox"), l.svg).toBe(
        `0 0 ${String(l.box.width)} ${String(l.box.height)}`,
      );
      expect(attr(root, "aria-hidden"), l.svg).toBe("true");
    }
  });

  it("has a sprite file for every overlay, inside the artboard", () => {
    for (const o of CRYPT_OVERLAYS) {
      expect(existsSync(`${ART}${o.sprite}`), o.sprite).toBe(true);
      expect(o.x - o.width / 2, o.id).toBeGreaterThanOrEqual(-60);
      expect(o.x + o.width / 2, o.id).toBeLessThanOrEqual(ARTBOARD.width + 60);
      expect(o.y - o.height / 2, o.id).toBeGreaterThanOrEqual(-60);
      expect(o.y + o.height / 2, o.id).toBeLessThanOrEqual(
        ARTBOARD.height + 60,
      );
      expect(
        CRYPT_LAYERS.some((l) => l.id === o.above),
        o.id,
      ).toBe(true);
    }
  });

  it("has no filters, scripts, raster images or external references (REQ-R06-06)", () => {
    const files = [
      ...CRYPT_LAYERS.map((l) => l.svg),
      ...readdirSync(`${ART}sprites`).map((f) => `sprites/${f}`),
    ];
    for (const f of files) {
      const svg = read(f);
      expect(/<filter\b/i.test(svg), `${f} filter`).toBe(false);
      expect(/<foreignObject\b/i.test(svg), `${f} foreignObject`).toBe(false);
      expect(/<script\b/i.test(svg), `${f} script`).toBe(false);
      expect(/<image\b/i.test(svg), `${f} image`).toBe(false);
      expect(/\bhref=/i.test(svg), `${f} href`).toBe(false);
      expect(/mix-blend-mode|backdrop-filter/i.test(svg), `${f} blend`).toBe(
        false,
      );
      expect(
        /https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(svg),
        `${f} link`,
      ).toBe(false);
    }
  });

  it("uses only Crypt, shared and token colours", () => {
    const files = [
      ...CRYPT_LAYERS.map((l) => l.svg),
      ...readdirSync(`${ART}sprites`).map((f) => `sprites/${f}`),
    ];
    for (const f of files) {
      const stray = (read(f).match(/#[0-9a-fA-F]{6}\b/g) ?? [])
        .map((c) => c.toUpperCase())
        .filter((c) => !CRYPT_COLOURS.has(c));
      expect(stray, f).toEqual([]);
    }
  });

  it("uses wine-red only for decoration (banners, glass, the mechanic's cap) (REQ-R13-16)", () => {
    const wine = CRYPT_PALETTE["wine-red"].toUpperCase();
    const files = [
      ...CRYPT_LAYERS.map((l) => l.svg),
      ...readdirSync(`${ART}sprites`).map((f) => `sprites/${f}`),
    ];
    const using = files
      .filter((f) => read(f).toUpperCase().includes(wine))
      .sort();
    expect(using).toEqual([
      "sprites/banner.svg",
      "sprites/stained-glass.svg",
      "sprites/workshop-window.svg",
    ]);
  });

  it("keeps the vector placeholders small (first-frame budget)", () => {
    let total = 0;
    for (const l of CRYPT_LAYERS) total += statSync(`${ART}${l.svg}`).size;
    for (const f of readdirSync(`${ART}sprites`))
      total += statSync(`${ART}sprites/${f}`).size;
    expect(total / 1024).toBeLessThan(400);
  });
});

describe("Clockwork Crypt hotspots (REQ-R02-03)", () => {
  it("pass the hotspot layout checks, clear of the L6 foreground", () => {
    const circles = Object.entries(CRYPT_HOTSPOTS).map(([id, p]) => ({
      id,
      x: p.x,
      y: p.y,
    }));
    expect(hotspotLayoutProblems(circles, CRYPT_FOREGROUND_RECTS)).toEqual([]);
  });

  it("match the approved positions", () => {
    expect(CRYPT_HOTSPOTS["repair-the-gears"]).toEqual({ x: 690, y: 600 });
    expect(CRYPT_HOTSPOTS["number-bridge"]).toEqual({ x: 930, y: 620 });
    expect(CRYPT_HOTSPOTS["balancing-machine"]).toEqual({ x: 800, y: 360 });
  });
});

describe("Clockwork Crypt code colours (REQ-R06-11)", () => {
  it("uses only token and Crypt palette colours in content code", () => {
    const code = ["palette.ts", "layers.ts"].map((f) => ({
      path: f,
      text: readFileSync(join(REALM_DIR, "content", f), "utf8"),
    }));
    expect(scanHex(code, CRYPT_COLOURS).strict).toEqual([]);
  });
});
