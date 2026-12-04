import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { assertPool } from "@core/realm/contentPicker";
import type { ActivityDefinition, Tier } from "@core/realm/types";

import { fakeCharacter, fakeRun } from "../viewKit";
import { GEAR_MACHINES } from "./content";
import type { GearMachine } from "./content";
import RepairTheGears from "./RepairTheGears";
import { fillingPairs, fitsGear, fittingGear, isRepaired, sockets, strayGears } from "./rules";

vi.mock("howler", async () => (await import("@core/realm/testKit")).howlerStub());
vi.mock("framer-motion", async () => (await import("@core/realm/testKit")).framerStub());

// Task 4.6: Repair the Gears (design §6.7, REQ-R13-02, REQ-R17-01).

const all = ([1, 2, 3] as const).flatMap((tier) => GEAR_MACHINES[tier].map((m) => [tier, m] as const));

describe("the machines (computed and checked)", () => {
  it("has at least 6 machines per tier with unique ids", () => {
    expect(() => {
      assertPool(GEAR_MACHINES, "repair-the-gears");
    }).not.toThrow();
  });
  it.each(all.map(([t, m]) => [m.id, t, m] as const))("%s keeps to its tier's numbers", (_id, tier, m) => {
    const single = m.rack.filter((g) => g === m.gap).length;
    expect(m.gap).toBeGreaterThanOrEqual(1);
    expect(m.rack.every((g) => g >= 1)).toBe(true);
    if (tier === 1) {
      expect(sockets(m)).toBeLessThanOrEqual(5);
      expect(single).toBe(1);
    }
    if (tier === 2) {
      expect(sockets(m)).toBeLessThanOrEqual(10);
      expect(single).toBe(1);
    }
    if (tier === 3) {
      expect(sockets(m)).toBeLessThanOrEqual(20);
      expect(single).toBe(0);
      expect(fillingPairs(m).length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("the rules", () => {
  const m: GearMachine = { id: "t", before: 2, gap: 7, after: 1, rack: [4, 6, 3, 5] };
  it("accepts a gear that fills the gap exactly", () => {
    expect(fitsGear({ ...m, rack: [7, 2] }, [], 0, 2)).toBe(true);
    expect(fitsGear({ ...m, rack: [7, 2] }, [], 1, 2)).toBe(false);
  });
  it("at tier 3 accepts any pair that sums to the gap, in either order", () => {
    expect(fitsGear(m, [], 0, 3)).toBe(true); // 4, then 3
    expect(fitsGear(m, [], 2, 3)).toBe(true); // 3, then 4
    expect(fitsGear(m, [], 1, 3)).toBe(false); // 6 needs a 1
    expect(fitsGear(m, [0], 2, 3)).toBe(true);
    expect(fitsGear(m, [0], 3, 3)).toBe(false);
    expect(isRepaired(m, [0, 2])).toBe(true);
  });
  it("names a gear that fits and two that slide away at hint step 3", () => {
    expect(fittingGear(m, [], 3)).toBe(0);
    expect(strayGears(m, [], 3)).toEqual([1, 3]);
  });
});

const definition = { id: "repair-the-gears" } as ActivityDefinition;
function show(tier: Tier, seed: number, overrides: Parameters<typeof fakeRun>[0] = {}) {
  const run = fakeRun({ tier, seed, ...overrides });
  const character = fakeCharacter();
  const view = render(<RepairTheGears definition={definition} run={run} character={character} announce={vi.fn()} demoRequest={0} still />);
  return { run, character, view };
}
const machineOf = (tier: Tier) => {
  const id = document.querySelector("[data-machine]")?.getAttribute("data-machine");
  const m = GEAR_MACHINES[tier].find((x) => x.id === id);
  if (!m) throw new Error("no machine");
  return m;
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Repair the Gears by keyboard alone", () => {
  it.each([1, 2, 3] as const)("repairs a tier %i machine with select-then-place, then the round fits", async (tier) => {
    const { run } = show(tier, 7);
    const m = machineOf(tier);
    const order = tier === 3 ? (fillingPairs(m)[0] ?? []) : [m.rack.indexOf(m.gap)];
    for (const i of order) {
      fireEvent.click(screen.getAllByRole("button", { name: `Gear of ${String(m.rack[i])}` })[0]);
      fireEvent.click(screen.getByRole("button", { name: /^Gap of/ }));
    }
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(run.fit).toHaveBeenCalledTimes(1);
    expect(run.notYet).not.toHaveBeenCalled();
  });

  it("a gear that does not fit floats back and raises notYet, gently", () => {
    const { run } = show(2, 3);
    const m = machineOf(2);
    const wrong = m.rack.findIndex((g) => g !== m.gap);
    fireEvent.click(screen.getByRole("button", { name: `Gear of ${String(m.rack[wrong])}` }));
    fireEvent.click(screen.getByRole("button", { name: /^Gap of/ }));
    expect(run.notYet).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: `Gear of ${String(m.rack[wrong])}` })).toBeInTheDocument();
  });

  it("hint step 2 counts the empty sockets and step 3 points and removes two gears", () => {
    const { character } = show(3, 5, { hintStep: 3 });
    const m = machineOf(3);
    expect(screen.getAllByRole("listitem")).toHaveLength(m.rack.length - 2);
    expect(character.react).toHaveBeenCalledWith("point");
    expect(document.querySelector("[data-socket='empty']")?.textContent).toBe("1");
  });
});
