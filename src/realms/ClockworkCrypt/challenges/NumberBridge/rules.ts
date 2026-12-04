import type { BridgeSequence } from "./content";

// Pure rules for the Number Bridge (design §6.8).

/** Every number on the bridge, computed from the start and the step. */
export function bridgeValues(b: BridgeSequence): number[] {
  return Array.from({ length: b.length }, (_, i) => b.start + i * b.step);
}

/** The planks in the rack: the missing numbers and the extra planks, in a stable mixed order. */
export function rackPlanks(b: BridgeSequence): number[] {
  const values = bridgeValues(b);
  const missing = b.gaps.map((g) => values[g] ?? 0);
  // One extra plank first, so the first plank in the rack is never simply the answer.
  return [...b.extra.slice(0, 1), ...missing, ...b.extra.slice(1)];
}

/** A plank fits a blank frame when it continues the sequence there. */
export function plankFits(
  b: BridgeSequence,
  frame: number,
  value: number,
): boolean {
  return b.gaps.includes(frame) && bridgeValues(b)[frame] === value;
}

/** The step as the child sees it: "+2", "-5". */
export function stepLabel(b: BridgeSequence): string {
  return b.step > 0 ? `+${String(b.step)}` : String(b.step);
}

/** "Plank 3 of 7, after 2" (the board adds "empty" or what it holds). */
export function frameLabel(b: BridgeSequence, frame: number): string {
  const values = bridgeValues(b);
  const prev = frame > 0 ? values[frame - 1] : undefined;
  const after =
    prev !== undefined && !b.gaps.includes(frame - 1)
      ? `, after ${String(prev)}`
      : "";
  return `Plank ${String(frame + 1)} of ${String(b.length)}${after}`;
}

/** The number just before the first open frame, if it is on the bridge (for "What comes after 3?"). */
export function numberBefore(
  b: BridgeSequence,
  open: number | undefined,
): number | null {
  if (open === undefined || open === 0 || b.gaps.includes(open - 1))
    return null;
  return bridgeValues(b)[open - 1] ?? null;
}
