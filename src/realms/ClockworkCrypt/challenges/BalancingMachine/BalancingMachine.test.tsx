import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { assertPool } from "@core/realm/contentPicker";
import type { ActivityDefinition, Tier } from "@core/realm/types";

import { BALANCE_LINES } from "../../content/lines";
import { fakeCharacter, fakeRun } from "../viewKit";
import BalancingMachine from "./BalancingMachine";
import { BALANCES } from "./content";
import { MAX_TILT_DEG, balanceDelta, levelChoice, notYetStep, solvable, tiltDeg, tiltSide } from "./rules";

vi.mock("howler", async () => (await import("@core/realm/testKit")).howlerStub());
vi.mock("framer-motion", async () => (await import("@core/realm/testKit")).framerStub());

// Task 4.8: the Balancing Machine (design §6.9, REQ-R13-04, REQ-R17-01).

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const all = ([1, 2, 3] as const).flatMap((tier) => BALANCES[tier].map((s) => [s.id, tier, s] as const));

describe("the setups (computed and checked)", () => {
  it("has at least 6 setups per tier with unique ids", () => {
    expect(() => {
      assertPool(BALANCES, "balancing-machine");
    }).not.toThrow();
  });
  it.each(all)("%s can be levelled and keeps to its tier", (_id, tier, s) => {
    expect(solvable(s)).toBe(true);
    expect(balanceDelta(s.left, s.right)).not.toBe(0);
    if (tier === 1) {
      expect(s.kind).toBe("cogs");
      expect([...s.left, ...s.right, ...s.tray].every((v) => v === 1)).toBe(true);
      expect(s.left.length).toBeLessThanOrEqual(5);
    }
    if (tier === 2) {
      expect(s.left).toHaveLength(1);
      expect(s.right).toHaveLength(0);
      expect(s.tray.every((v) => [1, 2, 3, 5].includes(v))).toBe(true);
    }
    if (tier === 3) {
      expect(s.left.length).toBeGreaterThanOrEqual(2);
      expect(s.right.length).toBeGreaterThanOrEqual(1);
      expect(sum(s.left)).toBeLessThanOrEqual(20);
      expect(sum(s.right)).toBeLessThanOrEqual(20);
    }
  });
});

describe("the rules", () => {
  it("tilts in proportion and never beyond 14°", () => {
    expect(tiltDeg(0)).toBe(0);
    expect(tiltDeg(1)).toBeGreaterThan(0);
    expect(tiltDeg(2)).toBeGreaterThan(tiltDeg(1));
    expect(tiltDeg(-1)).toBeLessThan(0);
    for (let d = -40; d <= 40; d++) expect(Math.abs(tiltDeg(d))).toBeLessThanOrEqual(MAX_TILT_DEG);
  });
  it("raises notYet on every third move that does not bring the pans closer", () => {
    let count = 0;
    const raised: boolean[] = [];
    for (const [before, after] of [[3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]] as const) {
      const s = notYetStep(before, after, count);
      count = s.count;
      raised.push(s.raise);
    }
    expect(raised).toEqual([false, false, true, false, false, true]);
    expect(notYetStep(4, 2, 2)).toEqual({ count: 0, raise: false });
  });
  it("says the tilt in words", () => {
    expect(tiltSide(2)).toBe("left");
    expect(tiltSide(-1)).toBe("right");
    expect(tiltSide(0)).toBe("level");
  });
});

const definition = { id: "balancing-machine" } as ActivityDefinition;
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function show(tier: Tier, seed: number) {
  const run = fakeRun({ tier, seed });
  render(<BalancingMachine definition={definition} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />);
  const s = BALANCES[tier].find((x) => x.id === document.querySelector("[data-setup]")?.getAttribute("data-setup"));
  if (!s) throw new Error("no setup");
  return { run, s };
}

describe("the Balancing Machine by keyboard alone", () => {
  it.each([1, 2, 3] as const)("levels a tier %i setup, shows Level! with its glyph, then the round fits", async (tier) => {
    const { run, s } = show(tier, 4);
    const choice = levelChoice(s) ?? [];
    const keepRight = new Set(choice.filter((i) => i < s.right.length));
    // Take back the right-pan items the solution does not use (from the end, so indexes hold).
    for (let i = s.right.length - 1; i >= 0; i--)
      if (!keepRight.has(i)) fireEvent.click(screen.getAllByRole("button", { name: /take it back/ })[i]);
    const want = choice.filter((i) => i >= s.right.length).map((i) => s.tray[i - s.right.length] ?? 0);
    for (const v of want) {
      const name = s.kind === "cogs" ? "Cog, put on the right pan" : `Weight ${String(v)}, put on the right pan`;
      fireEvent.click(screen.getAllByRole("button", { name })[0]);
    }
    expect(screen.getByText(BALANCE_LINES.level)).toBeInTheDocument();
    expect(document.querySelector("[data-level-glyph]")).not.toBeNull();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(run.fit).toHaveBeenCalledTimes(1);
  });

  it("shows which side is heavier in words from the start", () => {
    show(2, 1);
    expect(screen.getByText(BALANCE_LINES.leftHeavier)).toBeInTheDocument();
  });
});
