import { describe, expect, it } from "vitest";

import { REALM_IDS } from "@core/types/realm";

import {
  BRIDGE_RADIUS,
  CASTLE_HIT_RADIUS,
  CASTLE_PLACEMENT,
  FIT_HEIGHT,
  FIT_WIDTH,
  FOG_BANDS,
  ISLETS,
  KINGDOMS,
  KINGDOM_HIT_RADIUS,
  RING_BRIDGES,
  SHIP_TRACKS,
  WORLD_CENTER,
  WORLD_SIZE,
  unitVector,
} from "./atlasLayout";

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

describe("atlasLayout", () => {
  it("places every realm exactly once, in clockwise reading order from the Whispering Wilds", () => {
    expect(KINGDOMS.map((k) => k.id)).toEqual(REALM_IDS);
    expect(KINGDOMS.map((k) => k.angle)).toEqual([330, 30, 90, 150, 210, 270]);
    expect(KINGDOMS[0].id).toBe("whispering-wilds");
  });

  it("matches the approved positions", () => {
    const expected: Record<string, [number, number]> = {
      "whispering-wilds": [750, 494],
      "midnight-athenaeum": [1450, 494],
      "clockwork-crypt": [1800, 1100],
      "thornveil-conservatory": [1450, 1706],
      "peculiar-atelier": [750, 1706],
      "hollow-hearth": [400, 1100],
    };
    for (const k of KINGDOMS) {
      expect(k.center.x).toBeCloseTo(expected[k.id][0], 0);
      expect(k.center.y).toBeCloseTo(expected[k.id][1], 0);
    }
    expect(WORLD_CENTER).toEqual({ x: 1100, y: 1100 });
  });

  it("keeps neighbouring kingdoms exactly 700 units apart", () => {
    KINGDOMS.forEach((k, i) => {
      const next = KINGDOMS[(i + 1) % KINGDOMS.length];
      expect(dist(k.center, next.center)).toBeCloseTo(700, 0);
    });
  });

  it("never overlaps hit circles and keeps them inside the world", () => {
    const circles = [
      ...KINGDOMS.map((k) => ({ x: k.hit.x, y: k.hit.y, r: k.hit.r })),
      CASTLE_PLACEMENT.hit,
    ];
    for (const [i, a] of circles.entries()) {
      expect(a.x - a.r).toBeGreaterThan(0);
      expect(a.y - a.r).toBeGreaterThan(0);
      expect(a.x + a.r).toBeLessThan(WORLD_SIZE);
      expect(a.y + a.r).toBeLessThan(WORLD_SIZE);
      for (const b of circles.slice(i + 1))
        expect(dist(a, b)).toBeGreaterThan(a.r + b.r);
    }
    expect(KINGDOM_HIT_RADIUS).toBe(170);
    expect(CASTLE_HIT_RADIUS).toBe(190);
  });

  it("gives every hit circle at least 44 px at the smallest (320 px) stage scale", () => {
    const scale = Math.min(320 / FIT_WIDTH, 320 / FIT_HEIGHT);
    for (const k of KINGDOMS)
      expect(k.hit.r * 2 * scale).toBeGreaterThanOrEqual(44);
    expect(CASTLE_PLACEMENT.hit.r * 2 * scale).toBeGreaterThanOrEqual(44);
  });

  it("starts each road 120 units from the castle and ends it 50 units short of the kingdom centre", () => {
    for (const k of KINGDOMS) {
      const u = unitVector(k.angle);
      expect(
        dist(k.roadStart, { x: 1100 + u.x * 120, y: 1100 + u.y * 120 }),
      ).toBeLessThan(1);
      expect(
        dist(k.roadEnd, { x: k.center.x - u.x * 50, y: k.center.y - u.y * 50 }),
      ).toBeLessThan(1);
      expect(k.roadPath.startsWith("M ")).toBe(true);
    }
  });

  it("puts each bridge in the water gap at the bridge radius", () => {
    for (const k of KINGDOMS) {
      expect(
        Math.abs(dist(k.bridgeCenter, WORLD_CENTER) - BRIDGE_RADIUS),
      ).toBeLessThan(2);
      const u = unitVector(k.angle);
      const formula = {
        x: 1100 + u.x * BRIDGE_RADIUS,
        y: 1100 + u.y * BRIDGE_RADIUS,
      };
      expect(dist(k.bridgeCenter, formula)).toBeLessThan(40);
    }
  });

  it("forms a closed loop of six ring bridges", () => {
    expect(RING_BRIDGES).toHaveLength(6);
    expect(new Set(RING_BRIDGES.map((b) => b.id)).size).toBe(6);
  });

  it("keeps every art box inside the world and every sprite near its kingdom", () => {
    for (const k of KINGDOMS) {
      expect(k.box.x).toBeGreaterThanOrEqual(0);
      expect(k.box.y).toBeGreaterThanOrEqual(0);
      expect(k.box.x + k.box.w).toBeLessThanOrEqual(WORLD_SIZE);
      expect(k.box.y + k.box.h).toBeLessThanOrEqual(WORLD_SIZE);
      for (const s of k.sprites)
        expect(
          dist(
            { x: s.box.x + s.box.w / 2, y: s.box.y + s.box.h / 2 },
            k.center,
          ),
        ).toBeLessThan(320);
    }
  });

  it("keeps every fog band off every hit circle", () => {
    const circles = [...KINGDOMS.map((k) => k.hit), CASTLE_PLACEMENT.hit];
    for (const band of FOG_BANDS) {
      for (const c of circles) {
        const clear =
          band.y + band.height / 2 <= c.y - c.r ||
          band.y - band.height / 2 >= c.y + c.r;
        expect(clear, `${band.id} vs circle at ${c.x},${c.y}`).toBe(true);
      }
    }
  });

  it("keeps ship tracks away from the islets", () => {
    for (const ship of SHIP_TRACKS) {
      for (const islet of ISLETS) {
        for (let t = 0; t <= 1; t += 0.05) {
          const p = {
            x: ship.from.x + (ship.to.x - ship.from.x) * t,
            y: ship.from.y + (ship.to.y - ship.from.y) * t,
          };
          expect(
            dist(p, islet.center),
            `${ship.id} vs ${islet.id}`,
          ).toBeGreaterThan(ship.size / 2 + 50);
        }
      }
    }
  });

  it("has no realm character names anywhere in the layout", () => {
    const text = JSON.stringify(KINGDOMS);
    for (const name of ["Salem", "Quill", "Tick-Tock"])
      expect(text).not.toContain(name);
  });
});
