import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { assertPool } from "@core/realm/contentPicker";
import type { ActivityDefinition, Tier } from "@core/realm/types";

import { bridgeNotYet } from "../../content/lines";
import { fakeCharacter, fakeRun } from "../viewKit";
import { BRIDGES } from "./content";
import NumberBridge from "./NumberBridge";
import { bridgeValues, frameLabel, numberBefore, plankFits, rackPlanks } from "./rules";

vi.mock("howler", async () => (await import("@core/realm/testKit")).howlerStub());
vi.mock("framer-motion", async () => (await import("@core/realm/testKit")).framerStub());

// Task 4.7: the Number Bridge (design §6.8, REQ-R13-03, REQ-R17-01).

const all = ([1, 2, 3] as const).flatMap((tier) => BRIDGES[tier].map((b) => [b.id, tier, b] as const));

describe("the bridges (computed and checked)", () => {
  it("has at least 6 bridges per tier with unique ids", () => {
    expect(() => {
      assertPool(BRIDGES, "number-bridge");
    }).not.toThrow();
  });
  it.each(all)("%s keeps to its tier's rules", (_id, tier, b) => {
    const values = bridgeValues(b);
    const rack = rackPlanks(b);
    expect(b.length).toBeGreaterThanOrEqual(6);
    expect(b.length).toBeLessThanOrEqual(8);
    expect(values.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
    expect(new Set(b.gaps).size).toBe(b.gaps.length);
    expect(b.gaps.every((g) => g >= 0 && g < b.length)).toBe(true);
    expect(rack.length).toBeGreaterThanOrEqual(3);
    expect(rack.length).toBeLessThanOrEqual(5);
    expect(new Set(rack).size).toBe(rack.length);
    // The extra planks are never a number on the bridge.
    for (const e of b.extra) expect(values, `${b.id} extra ${String(e)}`).not.toContain(e);
    if (tier === 1) {
      expect(Math.abs(b.step)).toBe(1);
      expect(b.gaps).toHaveLength(1);
      expect(values.every((v) => v >= 1 && v <= 10)).toBe(true);
    }
    if (tier === 2) {
      expect([2, 5, 10]).toContain(Math.abs(b.step));
      expect(b.gaps).toHaveLength(1);
    }
    if (tier === 3) {
      expect(b.gaps.length).toBeGreaterThanOrEqual(2);
      expect(b.gaps.length).toBeLessThanOrEqual(3);
      expect(b.start).not.toBe(1);
    }
  });
  it("covers forward, backward, skip counting and crossing tens", () => {
    const list = all.map(([, , b]) => b);
    expect(list.some((b) => b.step === 1)).toBe(true);
    expect(list.some((b) => b.step === -1)).toBe(true);
    for (const s of [2, 5, 10]) expect(list.some((b) => Math.abs(b.step) === s), String(s)).toBe(true);
    expect(BRIDGES[3].some((b) => b.step < -1)).toBe(true);
    expect(BRIDGES[3].some((b) => bridgeValues(b).some((v, i, a) => i > 0 && Math.floor(v / 10) !== Math.floor((a[i - 1] ?? v) / 10)))).toBe(true);
  });
});

describe("the rules", () => {
  const b = BRIDGES[1][0];
  it("a plank fits only the blank frame where it continues the sequence", () => {
    expect(plankFits(b, 2, 3)).toBe(true);
    expect(plankFits(b, 2, 4)).toBe(false);
    expect(plankFits(b, 3, 4)).toBe(false);
  });
  it("names each frame by its place and the number before it", () => {
    expect(frameLabel(b, 2)).toBe("Plank 3 of 6, after 2");
    expect(numberBefore(b, 2)).toBe(2);
    expect(bridgeNotYet(2)).toBe("Nearly! What number comes after 2?");
  });
});

const definition = { id: "number-bridge" } as ActivityDefinition;
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the Number Bridge by keyboard alone", () => {
  it.each([1, 2, 3] as const)("fills every blank frame at tier %i, then Tick-Tock walks across", async (tier: Tier) => {
    const run = fakeRun({ tier, seed: 11 });
    render(<NumberBridge definition={definition} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />);
    const id = document.querySelector("[data-bridge]")?.getAttribute("data-bridge");
    const b = BRIDGES[tier].find((x) => x.id === id);
    if (!b) throw new Error("no bridge");
    const values = bridgeValues(b);
    for (const g of b.gaps) {
      fireEvent.click(screen.getByRole("button", { name: `Plank ${String(values[g])}` }));
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^Plank ${String(g + 1)} of ${String(b.length)}.*empty$`) }));
    }
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(run.fit).toHaveBeenCalledTimes(1);
    expect(run.notYet).not.toHaveBeenCalled();
    expect(document.querySelector("[data-bridge-sections]")).toHaveAttribute("data-bridge-sections", String(b.gaps.length));
  });

  it("a plank that does not continue the sequence goes back and raises notYet", () => {
    const run = fakeRun({ tier: 1, seed: 11 });
    render(<NumberBridge definition={definition} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />);
    const b = BRIDGES[1].find((x) => x.id === document.querySelector("[data-bridge]")?.getAttribute("data-bridge"));
    if (!b) throw new Error("no bridge");
    const extra = b.extra[0] ?? 0;
    const gap = b.gaps[0] ?? 0;
    fireEvent.click(screen.getByRole("button", { name: `Plank ${String(extra)}` }));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^Plank ${String(gap + 1)} of .*empty$`) }));
    expect(run.notYet).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: `Plank ${String(extra)}` })).toBeInTheDocument();
  });

  it("hint step 2 shows the jumps and step 3 takes two planks off the rack", () => {
    const run = fakeRun({ tier: 3, seed: 2, hintStep: 3 });
    render(<NumberBridge definition={definition} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />);
    expect(document.querySelector("[data-jumps]")).not.toBeNull();
    const b = BRIDGES[3].find((x) => x.id === document.querySelector("[data-bridge]")?.getAttribute("data-bridge"));
    if (!b) throw new Error("no bridge");
    const tray = screen.getByRole("list", { name: "Planks in the rack" });
    expect(tray.querySelectorAll("li")).toHaveLength(rackPlanks(b).length - Math.min(2, b.extra.length));
  });
});
