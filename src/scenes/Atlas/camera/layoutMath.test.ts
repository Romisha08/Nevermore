import { describe, expect, it } from "vitest";

import { FIT_HEIGHT, FIT_WIDTH } from "../atlasLayout";

import { computeStageLayout, fitScaleFor, typeScaleFor } from "./layoutMath";

interface Row {
  name: string;
  w: number;
  h: number;
  dock: "left" | "bottom";
  dockSize: number;
  stage: [number, number];
  scale: number;
  hit: number;
  labels: boolean;
  zoom: boolean;
}

// The 15-viewport table (design §9.3). Dock and stage sizes are the approved
// values. Scale and hit circle follow the as-built fit: the archipelago box
// (FIT_WIDTH × FIT_HEIGHT) fits the stage, instead of a 2100-unit square.
const ROWS: Row[] = [
  {
    name: "Laptop 1280 × 720",
    w: 1280,
    h: 720,
    dock: "left",
    dockSize: 384,
    stage: [896, 720],
    scale: 0.375,
    hit: 127.5,
    labels: true,
    zoom: false,
  },
  {
    name: "Laptop 1280 × 800",
    w: 1280,
    h: 800,
    dock: "left",
    dockSize: 384,
    stage: [896, 800],
    scale: 0.4167,
    hit: 141.7,
    labels: true,
    zoom: false,
  },
  {
    name: "Laptop 1366 × 768",
    w: 1366,
    h: 768,
    dock: "left",
    dockSize: 410,
    stage: [956, 768],
    scale: 0.4,
    hit: 136,
    labels: true,
    zoom: false,
  },
  {
    name: "Laptop 1536 × 864",
    w: 1536,
    h: 864,
    dock: "left",
    dockSize: 420,
    stage: [1116, 864],
    scale: 0.45,
    hit: 153,
    labels: true,
    zoom: false,
  },
  {
    name: "Desktop 1600 × 900",
    w: 1600,
    h: 900,
    dock: "left",
    dockSize: 420,
    stage: [1180, 900],
    scale: 0.4688,
    hit: 159.4,
    labels: true,
    zoom: false,
  },
  {
    name: "Desktop 1920 × 1080",
    w: 1920,
    h: 1080,
    dock: "left",
    dockSize: 420,
    stage: [1500, 1080],
    scale: 0.5625,
    hit: 191.3,
    labels: true,
    zoom: false,
  },
  {
    name: "Desktop 2560 × 1440",
    w: 2560,
    h: 1440,
    dock: "left",
    dockSize: 420,
    stage: [2140, 1440],
    scale: 0.75,
    hit: 255,
    labels: true,
    zoom: false,
  },
  {
    name: "Ultrawide 3440 × 1440",
    w: 3440,
    h: 1440,
    dock: "left",
    dockSize: 420,
    stage: [3020, 1440],
    scale: 0.75,
    hit: 255,
    labels: true,
    zoom: false,
  },
  {
    name: "Phone 412 × 915",
    w: 412,
    h: 915,
    dock: "bottom",
    dockSize: 380,
    stage: [412, 535],
    scale: 0.2,
    hit: 68,
    labels: false,
    zoom: true,
  },
  {
    name: "Phone 390 × 844",
    w: 390,
    h: 844,
    dock: "bottom",
    dockSize: 354,
    stage: [390, 490],
    scale: 0.1893,
    hit: 64.4,
    labels: false,
    zoom: true,
  },
  {
    name: "Phone 375 × 667",
    w: 375,
    h: 667,
    dock: "bottom",
    dockSize: 300,
    stage: [375, 367],
    scale: 0.182,
    hit: 61.9,
    labels: false,
    zoom: true,
  },
  {
    name: "Phone 360 × 740",
    w: 360,
    h: 740,
    dock: "bottom",
    dockSize: 311,
    stage: [360, 429],
    scale: 0.1748,
    hit: 59.4,
    labels: false,
    zoom: true,
  },
  {
    name: "Phone 360 × 640",
    w: 360,
    h: 640,
    dock: "bottom",
    dockSize: 300,
    stage: [360, 340],
    scale: 0.1748,
    hit: 59.4,
    labels: false,
    zoom: true,
  },
  {
    name: "Phone landscape 844 × 390",
    w: 844,
    h: 390,
    dock: "left",
    dockSize: 253,
    stage: [591, 390],
    scale: 0.2031,
    hit: 69.1,
    labels: false,
    zoom: true,
  },
  {
    name: "Phone landscape 568 × 320",
    w: 568,
    h: 320,
    dock: "left",
    // As built: dock minimum 244 px (design 248), so this phone keeps the 5.6% map-loss limit.
    dockSize: 244,
    stage: [324, 320],
    scale: 0.1573,
    hit: 53.5,
    labels: false,
    zoom: true,
  },
];

describe("computeStageLayout (design §9.3, as-built fit)", () => {
  it.each(ROWS)("matches the table for $name", (row) => {
    const l = computeStageLayout(row.w, row.h);
    expect(l.dockPosition).toBe(row.dock);
    expect(Math.abs(l.dockSize - row.dockSize)).toBeLessThanOrEqual(1);
    expect(Math.abs(l.stage.width - row.stage[0])).toBeLessThanOrEqual(1);
    expect(Math.abs(l.stage.height - row.stage[1])).toBeLessThanOrEqual(1);
    expect(Math.abs(l.scale - row.scale)).toBeLessThan(0.002);
    expect(Math.abs(l.hitDiameter - row.hit)).toBeLessThanOrEqual(1);
    expect(l.showAllLabels).toBe(row.labels);
    expect(l.panZoomAvailable).toBe(row.zoom);
  });

  it("fits the whole archipelago box inside the stage at every row", () => {
    for (const row of ROWS) {
      const l = computeStageLayout(row.w, row.h);
      expect(l.map.width).toBeLessThanOrEqual(l.stage.width + 1e-6);
      expect(l.map.height).toBeLessThanOrEqual(l.stage.height + 1e-6);
      expect(l.map.width).toBeCloseTo(FIT_WIDTH * l.scale, 6);
      expect(l.map.height).toBeCloseTo(FIT_HEIGHT * l.scale, 6);
    }
  });

  it("is at least 9% larger on desktop than the previous 2100-unit square fit", () => {
    for (const row of ROWS.slice(0, 8)) {
      const l = computeStageLayout(row.w, row.h);
      const square = Math.min(l.stage.width, l.stage.height) / 2100;
      expect(l.scale / square).toBeGreaterThan(1.09);
    }
  });

  it("loses no map to the dock on any desktop or laptop row, and at most 5.6% on phones", () => {
    for (const row of ROWS.slice(0, 8))
      expect(computeStageLayout(row.w, row.h).mapLoss).toBeLessThan(0.001);
    for (const row of ROWS.slice(8))
      expect(computeStageLayout(row.w, row.h).mapLoss).toBeLessThan(0.057);
  });

  it("keeps every hit circle at least 44 px and the map uncropped across the supported range", () => {
    for (let w = 360; w <= 3840; w += 40) {
      for (let h = 320; h <= 2160; h += 40) {
        // Supported range: portrait windows at least 640 px tall, landscape windows at least 568 px wide.
        if (w < h ? h < 640 : w < 568) continue;
        const l = computeStageLayout(w, h);
        expect(l.hitDiameter, `${w}x${h}`).toBeGreaterThanOrEqual(44);
        expect(l.map.width).toBeLessThanOrEqual(l.stage.width + 1e-6);
        expect(l.map.height).toBeLessThanOrEqual(l.stage.height + 1e-6);
        expect(l.stage.width).toBeGreaterThan(0);
        expect(l.stage.height).toBeGreaterThan(0);
      }
    }
  });

  it("uses the same fit as the camera", () => {
    expect(fitScaleFor(1500, 1080)).toBeCloseTo(1080 / FIT_HEIGHT, 6);
    expect(fitScaleFor(390, 490)).toBeCloseTo(390 / FIT_WIDTH, 6);
  });

  it("steps the type scale up at 1920 px wide", () => {
    expect(typeScaleFor(1919, 1080)).toMatchObject({
      label: 16,
      text: 16,
      heading: 24,
    });
    expect(typeScaleFor(1920, 1080)).toMatchObject({
      label: 18,
      text: 18,
      heading: 28,
    });
    expect(typeScaleFor(1280, 720).morrow).toBe(140);
    expect(typeScaleFor(2560, 1440).morrow).toBe(220);
  });

  it("shows labels and no pan or zoom on a desktop, and the opposite on a phone", () => {
    const desktop = computeStageLayout(1920, 1080);
    expect(desktop.showAllLabels).toBe(true);
    expect(desktop.panZoomAvailable).toBe(false);
    const phone = computeStageLayout(390, 844);
    expect(phone.showAllLabels).toBe(false);
    expect(phone.panZoomAvailable).toBe(true);
  });
});
