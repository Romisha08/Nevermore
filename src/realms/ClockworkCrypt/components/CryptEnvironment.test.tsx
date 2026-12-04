import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { findForbidden } from "@core/realm/feedbackCopy";
import { hotspotLayoutProblems } from "@core/realm/hotspotLayout";
import type { EnvironmentProps } from "@core/realm/types";

import { CRYPT_FOREGROUND_RECTS } from "../content/layers";
import { CHARACTER_BUTTON_OFFSET, CURIOSITIES, HOTSPOTS, HOTSPOT_HIT_DIAMETER, TICK_TOCK_AT } from "../content/layout";
import { CRYPT_INK as I } from "../content/palette";
import { CryptEnvironment } from "./CryptEnvironment";
import { NUMERAL_SPOTS, numeralSweep } from "./environment/digits";
import { ACTIVITY_STRUCTURES } from "./environment/geometry";
import { numeralConflicts } from "./environment/keepOut";
import { VIGNETTE, VIGNETTE_BACKGROUND, withAlpha } from "./environment/vignette";
import { cryptWorld, motionBudget, plaqueDigit } from "./environment/world";

afterEach(() => {
  cleanup();
});

const base: EnvironmentProps = { completed: new Set(), level: 0, focusId: null, revealing: null, poke: null, detail: "full", still: false, paused: false };
const env = (props: Partial<EnvironmentProps> = {}) => render(<CryptEnvironment {...base} {...props} />).container;
const attr = (c: HTMLElement, sel: string, name: string) => c.querySelector(sel)?.getAttribute(name);
const ALL = new Set(["repair-the-gears", "number-bridge", "balancing-machine"]);
const GEARS = ["gear-far-left", "gear-far-mid", "gear-far-right", "gear-mid", "gear-fore-left", "gear-fore-right"];

/** Every running loop: animate-* classes plus inline animations. */
function animated(c: HTMLElement): number {
  return [...c.querySelectorAll("*")].filter((el) => /(^|\s)animate-/.test(el.getAttribute("class") ?? "") || (el as HTMLElement).style.animation !== "").length;
}
const gearTurning = (c: HTMLElement, id: string) => (c.querySelector<HTMLElement>(`[data-sprite="${id}"]`)?.style.animation ?? "") !== "";

describe("Clockwork Crypt environment (design §5.3)", () => {
  it("shows all eight layers with their art, decorative only", () => {
    const c = env();
    for (const name of ["l0-sky", "l1-clockhouse", "l2-far-valley", "l3-mid-valley", "l4-ledge", "l5-bridge", "l6-rails", "l7-vignette"]) {
      expect(c.querySelector(`[data-layer="${name}"]`), name).toHaveAttribute("aria-hidden", "true");
      expect(c.querySelector(`[data-layer-art="${name}"]`), name).not.toBeNull();
    }
    expect(c.querySelectorAll("button, a, [tabindex]")).toHaveLength(0);
    for (const img of c.querySelectorAll("img")) expect(img).toHaveAttribute("alt", "");
  });

  it("level 0 is still: gears stopped, machine dark, bridge gap open, pendulum still, clock face dark, lamps dim", () => {
    const c = env();
    for (const g of GEARS) expect(gearTurning(c, g), g).toBe(false);
    expect(attr(c, "[data-machine]", "data-machine")).toBe("stopped");
    expect(attr(c, "[data-bridge]", "data-bridge")).toBe("gap");
    expect(attr(c, "[data-pendulum]", "data-pendulum")).toBe("still");
    expect(attr(c, "[data-clock-rim]", "data-clock-lit")).toBe("false");
    expect(attr(c, "[data-waterfall]", "data-waterfall")).toBe("still");
    expect(c.querySelector("[data-tower-lights]")).toBeNull();
    expect(c.querySelector("[data-platform]")).toBeNull();
    expect(c.querySelector<HTMLElement>('[data-sprite="lamp-1"]')?.style.opacity).toBe("0.42");
    expect(attr(c, "[data-steam]", "data-steam")).toBe("2");
  });

  it.each([
    ["repair-the-gears", "[data-machine]", "data-machine", "running"],
    ["repair-the-gears", "[data-pipe-glow]", "data-pipe-glow", "true"],
    ["number-bridge", "[data-bridge]", "data-bridge", "extended"],
    ["number-bridge", "[data-platform]", "data-platform", "travelling"],
    ["balancing-machine", "[data-pendulum]", "data-pendulum", "swinging"],
    ["balancing-machine", "[data-clock-rim]", "data-clock-rim", "true"],
  ])("%s done shows its own reveal (%s), the gears start and the clock face stays dark", (id, sel, name, value) => {
    const c = env({ completed: new Set([id]), level: 1 });
    expect(attr(c, sel, name)).toBe(value);
    expect(gearTurning(c, "gear-far-left")).toBe(true);
    expect(attr(c, "[data-clock-rim]", "data-clock-lit")).toBe("false");
    for (const other of ALL) {
      if (other === id) continue;
      const done = env({ completed: new Set([other]), level: 1 });
      expect(attr(done, sel, name)).not.toBe(value);
    }
  });

  it("level 2 lights the clock face and turns its hands; level 3 adds the flowing waterfall and the tower lights", () => {
    const c2 = env({ completed: new Set(["repair-the-gears", "number-bridge"]), level: 2 });
    expect(attr(c2, "[data-clock-rim]", "data-clock-lit")).toBe("true");
    expect(c2.querySelector("[data-clock-hands]")).not.toBeNull();
    expect(c2.querySelector<HTMLElement>('[data-sprite="clock-face-lit"]')?.style.opacity).toBe("1");
    expect(attr(c2, "[data-waterfall]", "data-waterfall")).toBe("still");
    cleanup();
    const c3 = env({ completed: ALL, level: 3 });
    expect(attr(c3, "[data-waterfall]", "data-waterfall")).toBe("flowing");
    expect(c3.querySelectorAll("[data-tower-lights] circle")).toHaveLength(16);
  });

  it("keeps animated elements within 60 (full) and 20 (lite), and none under Still scene", () => {
    expect(animated(env({ completed: ALL, level: 3 }))).toBeLessThanOrEqual(60);
    cleanup();
    expect(animated(env({ completed: ALL, level: 3, detail: "lite" }))).toBeLessThanOrEqual(20);
    cleanup();
    const still = env({ completed: ALL, level: 3, still: true });
    expect(animated(still)).toBe(0);
    expect(attr(still, "[data-numerals]", "data-numerals")).toBe("3");
  });

  it("gears turn once per 80 s, and neighbouring gears turn the other way", () => {
    const c = env({ completed: ALL, level: 3 });
    const style = (id: string) => c.querySelector<HTMLElement>(`[data-sprite="${id}"]`)?.style.animation ?? "";
    expect(style("gear-far-left")).toContain("80s linear");
    expect(style("gear-far-mid")).toContain("reverse");
    expect(style("gear-far-left")).not.toContain("reverse");
  });

  it.each(["brass-bird", "steam-valve", "wind-up-key", "workshop-window"])("the %s reacts each time it is touched", (id) => {
    const { container, rerender } = render(<CryptEnvironment {...base} poke={{ id, n: 1 }} />);
    expect(container.querySelector(`[data-curiosity="${id}"]`)).toHaveAttribute("data-poked", "true");
    rerender(<CryptEnvironment {...base} poke={{ id, n: 2 }} />);
    expect(container.querySelector(`[data-curiosity="${id}"]`)).toHaveAttribute("data-poked", "true");
  });

  it("the number plaque shows no digit at rest, then turns through 1 to 9 as it is tapped, and starts again", () => {
    expect([0, 1, 2, 9, 10].map(plaqueDigit)).toEqual([null, 1, 2, 9, 1]);
    const rest = env();
    expect(attr(rest, '[data-curiosity="number-plaque"]', "data-digit")).toBe("");
    expect(rest.querySelector('[data-curiosity="number-plaque"] path')).toBeNull();
    cleanup();
    const c = env({ poke: { id: "number-plaque", n: 4 } });
    expect(attr(c, '[data-curiosity="number-plaque"]', "data-digit")).toBe("4");
  });
});

describe("Clockwork Crypt L7 vignette as CSS (task 4.2 budget fix)", () => {
  const svg = readFileSync(resolve(import.meta.dirname, "../../../assets/scenes/realms/clockwork-crypt/l7-vignette.svg"), "utf8");
  const gradient = (id: string) => new RegExp(`<radialGradient id="${id}"([^>]*)>([\\s\\S]*?)</radialGradient>`).exec(svg);
  const num = (attrs: string, name: string) => Number(new RegExp(`\\b${name}="([\\d.]+)"`).exec(attrs)?.[1]);

  it("draws L7 as a CSS layer at the same box, with no image to decode", () => {
    const c = env();
    const l7 = c.querySelector('[data-layer-art="l7-vignette"]');
    expect(l7?.tagName).toBe("DIV");
    expect(l7).toHaveAttribute("data-layer-kind", "css");
    expect(c.querySelector('[data-layer="l7-vignette"]')).toHaveAttribute("aria-hidden", "true");
    expect(c.querySelector('img[data-layer-art="l7-vignette"]')).toBeNull();
  });

  it("uses exactly the SVG's geometry, stops, colours and opacities", () => {
    const v = gradient("v");
    const g = gradient("glow");
    if (!v || !g) throw new Error("l7-vignette.svg changed shape");
    expect([num(v[1], "cx"), num(v[1], "cy"), num(v[1], "r")]).toEqual([VIGNETTE.shade.cx, VIGNETTE.shade.cy, VIGNETTE.shade.r]);
    expect([num(g[1], "cx"), num(g[1], "cy"), num(g[1], "r")]).toEqual([VIGNETTE.glow.cx, VIGNETTE.glow.cy, VIGNETTE.glow.r]);
    expect(v[2]).toContain(`offset="${String(VIGNETTE.shade.from)}" stop-color="${I.night}" stop-opacity="0"`);
    expect(v[2]).toContain(`offset="1" stop-color="${I.night}" stop-opacity="${String(VIGNETTE.shade.opacity)}"`);
    expect(g[2]).toContain(`offset="0" stop-color="${I.amber}" stop-opacity="${String(VIGNETTE.glow.opacity)}"`);
    // The glow is drawn first in the SVG, so it is the lower (second) CSS background.
    expect(svg.indexOf('fill="url(#glow)"')).toBeLessThan(svg.indexOf('fill="url(#v)"'));
    expect(VIGNETTE_BACKGROUND).toBe(
      `radial-gradient(ellipse 78% 78% at 50% 45%, ${withAlpha(I.night, 0)} 50%, ${withAlpha(I.night, 0.78)} 100%), radial-gradient(ellipse 55% 55% at 50% 100%, ${withAlpha(I.amber, 0.26)} 0%, ${withAlpha(I.amber, 0)} 100%)`,
    );
    expect(withAlpha(I.night, 0.78)).toBe(`${I.night}c7`);
  });
});

describe("Clockwork Crypt floating numerals (review fix, task 4.1)", () => {
  it("no numeral crosses a hotspot, the bridge, a banner, a curiosity, a marker, Tick-Tock or the HUD over its whole rise", () => {
    expect(numeralConflicts(NUMERAL_SPOTS)).toEqual([]);
  });

  it("the check catches the old positions (banners, curiosities) and any numeral placed on the Number Bridge", () => {
    const old = [
      { digit: 4, x: 560, y: 470, seconds: 8 },
      { digit: 9, x: 1540, y: 560, seconds: 4.5 },
      { digit: 2, x: 460, y: 360, seconds: 7 },
      { digit: 5, x: 1340, y: 450, seconds: 6 },
      { digit: 1, x: 930, y: 600, seconds: 5 },
    ];
    const found = numeralConflicts(old).join(" | ");
    expect(found).toContain("4 → banner-5");
    expect(found).toContain("9 → banner-4");
    expect(found).toContain("2 → curiosity:wind-up-key");
    expect(found).toContain("5 → curiosity:brass-bird");
    expect(found).toContain("1 → hotspot:number-bridge");
    expect(found).toContain("1 → bridge");
  });

  it("keeps all eight digits, each once, inside the artboard", () => {
    expect(NUMERAL_SPOTS.map((s) => s.digit).sort()).toEqual([1, 2, 3, 4, 5, 7, 8, 9]);
    for (const s of NUMERAL_SPOTS) {
      const b = numeralSweep(s);
      expect(b.x0, String(s.digit)).toBeGreaterThanOrEqual(0);
      expect(b.x1, String(s.digit)).toBeLessThanOrEqual(1600);
      expect(b.y0, String(s.digit)).toBeGreaterThanOrEqual(0);
    }
  });

  it("are decorative: hidden from assistive technology and never interactive", () => {
    const c = env();
    const numerals = c.querySelector("[data-numerals]");
    expect(numerals).toHaveAttribute("aria-hidden", "true");
    expect(numerals?.getAttribute("class")).toContain("pointer-events-none");
  });
});

describe("Clockwork Crypt activity structures (visual review after Phase 4)", () => {
  const IDS = ["repair-the-gears", "number-bridge", "balancing-machine"] as const;
  type R = { x0: number; y0: number; x1: number; y1: number };
  const circleHits = (r: R, x: number, y: number, rad: number) => {
    const nx = Math.max(r.x0, Math.min(x, r.x1));
    const ny = Math.max(r.y0, Math.min(y, r.y1));
    return Math.hypot(x - nx, y - ny) < rad;
  };
  const rectsHit = (a: R, b: R) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

  it("draws the Gear Furnace, the Clock Bridge and the Golden Scale, each over its own hotspot", () => {
    const c = env();
    expect(attr(c, '[data-crypt-marker="repair-the-gears"]', "data-structure")).toBe("gear-furnace");
    expect(attr(c, '[data-crypt-marker="number-bridge"]', "data-structure")).toBe("clock-bridge");
    expect(attr(c, '[data-crypt-marker="balancing-machine"]', "data-structure")).toBe("golden-scale");
    expect(c.querySelectorAll("[data-crypt-marker]")).toHaveLength(3);
    expect(c.querySelectorAll('[data-structure-part="clock-pillar"]')).toHaveLength(2);
    expect(c.querySelectorAll('[data-structure-part="scale-pan"]')).toHaveLength(2);
    expect(c.querySelectorAll('[data-structure-part="bridge-tile"]')).toHaveLength(3);
    for (const id of IDS) {
      const r = HOTSPOT_HIT_DIAMETER / 2;
      expect(ACTIVITY_STRUCTURES[id].some((rect) => circleHits(rect, HOTSPOTS[id].x, HOTSPOTS[id].y, r)), id).toBe(true);
    }
  });

  it("are substantially larger than the task 4.1 badges (36 units across)", () => {
    for (const id of IDS) {
      const rs = ACTIVITY_STRUCTURES[id];
      const w = Math.max(...rs.map((r) => r.x1)) - Math.min(...rs.map((r) => r.x0));
      const h = Math.max(...rs.map((r) => r.y1)) - Math.min(...rs.map((r) => r.y0));
      expect(Math.min(w, h), id).toBeGreaterThanOrEqual(100);
    }
  });

  it("keep clear of each other, Tick-Tock's button, the curiosities, the other hotspots and the HUD rows", () => {
    for (const id of IDS)
      for (const r of ACTIVITY_STRUCTURES[id]) {
        expect(circleHits(r, TICK_TOCK_AT.x, TICK_TOCK_AT.y - CHARACTER_BUTTON_OFFSET, 62), `${id} and Tick-Tock`).toBe(false);
        for (const c of CURIOSITIES) expect(circleHits(r, c.x, c.y, 62), `${id} and ${c.id}`).toBe(false);
        for (const other of IDS.filter((x) => x !== id)) {
          expect(circleHits(r, HOTSPOTS[other].x, HOTSPOTS[other].y, HOTSPOT_HIT_DIAMETER / 2), `${id} on ${other}'s hotspot`).toBe(false);
          for (const o of ACTIVITY_STRUCTURES[other]) expect(rectsHit(r, o), `${id} and ${other}`).toBe(false);
        }
        expect(r.y0, id).toBeGreaterThan(110);
        expect(r.y1, id).toBeLessThan(790);
      }
  });

  it("shows the gap's empty frames until the bridge is mended, and turns the furnace gear only once the machine runs", () => {
    const c = env();
    expect(c.querySelectorAll('[data-structure-part="empty-frame"]')).toHaveLength(3);
    expect(attr(c, "[data-gear-turning]", "data-gear-turning")).toBe("false");
    cleanup();
    const done = env({ completed: ALL, level: 3 });
    expect(done.querySelectorAll('[data-structure-part="empty-frame"]')).toHaveLength(0);
    expect(attr(done, "[data-gear-turning]", "data-gear-turning")).toBe("true");
  });

  it("are decorative only: hidden from assistive technology, no buttons, no pointer events", () => {
    const c = env();
    const layer = c.querySelector("[data-activity-markers]");
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer?.getAttribute("class")).toContain("pointer-events-none");
    expect(layer?.querySelectorAll("button, a, [tabindex]")).toHaveLength(0);
    expect(c.querySelector('[data-layer="activity-markers"]')).toHaveAttribute("data-depth", "0.3");
  });

  it("have a subtle idle glow, and no motion at all under Still scene", () => {
    const c = env();
    const layer = c.querySelector("[data-activity-markers]") as HTMLElement;
    expect(animated(layer)).toBeGreaterThan(0);
    expect(animated(layer)).toBeLessThanOrEqual(5);
    cleanup();
    const lite = env({ detail: "lite" });
    expect(animated(lite.querySelector("[data-activity-markers]") as HTMLElement)).toBe(0);
    cleanup();
    const still = env({ still: true, completed: ALL, level: 3 });
    expect(still.querySelectorAll("[data-crypt-marker]")).toHaveLength(3);
    expect(animated(still.querySelector("[data-activity-markers]") as HTMLElement)).toBe(0);
  });
});

describe("Clockwork Crypt layout (REQ-R02-02, R02-03, R04-06)", () => {
  it("has three hotspots that pass the layout checks, with hit areas above 124 units", () => {
    const circles = Object.entries(HOTSPOTS).map(([id, p]) => ({ id, ...p, diameter: HOTSPOT_HIT_DIAMETER }));
    expect(hotspotLayoutProblems(circles, CRYPT_FOREGROUND_RECTS)).toEqual([]);
    expect(HOTSPOT_HIT_DIAMETER).toBeGreaterThanOrEqual(124);
  });

  it("has five curiosities with short, kind names and reactions", () => {
    expect(CURIOSITIES.map((c) => c.id)).toEqual(["brass-bird", "steam-valve", "number-plaque", "wind-up-key", "workshop-window"]);
    for (const c of CURIOSITIES) {
      expect(findForbidden(`${c.label} ${c.reaction}`), c.id).toEqual([]);
      expect(c.reaction.split(/\s+/).length, c.id).toBeLessThanOrEqual(12);
    }
  });

  it("maps progress to the world by set, not only by count (design §9.2)", () => {
    expect(cryptWorld(new Set(), 0)).toMatchObject({ machineRuns: false, bridgeExtended: false, pendulumSwings: false, valleyRunning: false, clockLit: false });
    expect(cryptWorld(new Set(["number-bridge"]), 1)).toMatchObject({ bridgeExtended: true, machineRuns: false, valleyRunning: true });
    expect(cryptWorld(ALL, 3)).toMatchObject({ clockLit: true, waterfallFlows: true, towerLights: true, lampGlow: 1 });
    expect(motionBudget("full", true).any).toBe(false);
    expect(motionBudget("lite", false)).toMatchObject({ full: false, numerals: 3, steam: 2 });
  });
});
