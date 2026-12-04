import type { Tier } from "@core/realm/types";

import type { GearMachine } from "./content";

// Pure rules for Repair the Gears (design §6.7). `placed` holds rack indexes already in the gap.

export const sockets = (m: GearMachine): number => m.before + m.gap + m.after;

/** Empty sockets still open in the gap. */
export function remaining(m: GearMachine, placed: readonly number[]): number {
  return m.gap - placed.reduce((s, i) => s + (m.rack[i] ?? 0), 0);
}

/**
 * Whether rack gear `index` fits now. It fits exactly when it fills what is left; at tier 3 a
 * smaller gear also fits when another loose gear fills the rest exactly (any pair that sums to
 * the gap works, for example 7 = 4 + 3).
 */
export function fitsGear(
  m: GearMachine,
  placed: readonly number[],
  index: number,
  tier: Tier,
): boolean {
  if (placed.includes(index)) return false;
  if (index < 0 || index >= m.rack.length) return false;
  const size = m.rack[index];
  const left = remaining(m, placed);
  if (size > left) return false;
  if (size === left) return true;
  if (tier < 3 || placed.length > 0) return false;
  return m.rack.some(
    (other, j) => j !== index && !placed.includes(j) && other === left - size,
  );
}

export const isRepaired = (
  m: GearMachine,
  placed: readonly number[],
): boolean => remaining(m, placed) === 0;

/** A gear that fits now (for "Show me how" and hint step 3), or undefined. */
export function fittingGear(
  m: GearMachine,
  placed: readonly number[],
  tier: Tier,
): number | undefined {
  const i = m.rack.findIndex((_, k) => fitsGear(m, placed, k, tier));
  return i < 0 ? undefined : i;
}

/** Up to two loose gears that cannot be part of the repair (hint step 3 slides them away). */
export function strayGears(
  m: GearMachine,
  placed: readonly number[],
  tier: Tier,
): number[] {
  const useful = new Set<number>();
  const first = fittingGear(m, placed, tier);
  if (first !== undefined) {
    useful.add(first);
    const rest = remaining(m, [...placed, first]);
    const partner = m.rack.findIndex(
      (s, j) => j !== first && !placed.includes(j) && s === rest,
    );
    if (partner >= 0) useful.add(partner);
  }
  return m.rack
    .map((_, i) => i)
    .filter((i) => !placed.includes(i) && !useful.has(i))
    .slice(0, 2);
}

/** Every pair of rack gears that fills the gap exactly (used by the content tests). */
export function fillingPairs(m: GearMachine): [number, number][] {
  const out: [number, number][] = [];
  for (let a = 0; a < m.rack.length; a++)
    for (let b = a + 1; b < m.rack.length; b++)
      if ((m.rack[a] ?? 0) + (m.rack[b] ?? 0) === m.gap) out.push([a, b]);
  return out;
}
