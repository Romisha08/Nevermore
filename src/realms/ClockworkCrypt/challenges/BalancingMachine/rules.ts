import type { BalanceSetup } from "./content";

// Pure rules for the Balancing Machine (design §6.9).

/** The beam never tilts further than this (REQ-R13-04, Phase 4 acceptance). */
export const MAX_TILT_DEG = 14;
/** Degrees per unit of difference, before the cap. */
export const TILT_PER_UNIT = 3.5;
/** `notYet` is raised on every third move that does not bring the pans closer. */
export const NOT_YET_EVERY = 3;

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Left total minus right total: positive when the left pan is heavier. */
export function balanceDelta(left: readonly number[], right: readonly number[]): number {
  return sum(left) - sum(right);
}

/** The beam angle in degrees, positive when the left side is down; in proportion, at most 14°. */
export function tiltDeg(delta: number): number {
  const deg = delta * TILT_PER_UNIT;
  return Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, deg));
}

/**
 * The gentle "not yet" counter. A move that brings the totals closer resets it; any other move
 * counts, and every third such move raises `notYet` once (then the count starts again).
 */
export function notYetStep(before: number, after: number, count: number): { count: number; raise: boolean } {
  if (Math.abs(after) < Math.abs(before) || after === 0) return { count: 0, raise: false };
  const next = count + 1;
  return next >= NOT_YET_EVERY ? { count: 0, raise: true } : { count: next, raise: false };
}

/** Whether the pans can be levelled by choosing which tray and right-pan items sit on the right. */
export function solvable(s: BalanceSetup): boolean {
  return levelChoice(s) !== null;
}

/** One set of indexes into [...right, ...tray] whose total equals the left pan, or null. */
export function levelChoice(s: BalanceSetup): number[] | null {
  const items = [...s.right, ...s.tray];
  const target = sum(s.left);
  for (let mask = 0; mask < 1 << items.length; mask++) {
    let total = 0;
    const chosen: number[] = [];
    items.forEach((v, i) => {
      if (mask & (1 << i)) {
        total += v;
        chosen.push(i);
      }
    });
    if (total === target) return chosen;
  }
  return null;
}

/** A tray item that brings the totals closer if added now, for "Show me how". */
export function helpfulTrayItem(left: readonly number[], right: readonly number[], tray: readonly number[]): number | undefined {
  const d = balanceDelta(left, right);
  if (d <= 0) return undefined;
  let best: number | undefined;
  tray.forEach((v, i) => {
    if (v <= d && (best === undefined || v > (tray[best] ?? 0))) best = i;
  });
  return best;
}

/** One tray item that is not needed to level the pans (hint step 3 takes it away), if any. */
export function spareTrayItem(left: readonly number[], right: readonly number[], tray: readonly number[]): number | undefined {
  for (let i = 0; i < tray.length; i++) {
    const without = tray.filter((_, k) => k !== i);
    if (solvable({ id: "", kind: "weights", left, right, tray: without })) return i;
  }
  return undefined;
}

/** What the tilt says in words (the tilt is never shown by angle alone). */
export function tiltSide(delta: number): "left" | "right" | "level" {
  return delta > 0 ? "left" : delta < 0 ? "right" : "level";
}
