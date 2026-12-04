// Every child-facing line of the Clockwork Crypt hub (design §5.3, §7.3).
// 12 words or fewer, positive first, none of the forbidden words, and never a
// hint of how many activities wake the finale (REQ-R02-11). The tests scan
// this file. Content is unreviewed until an educator checks it (REQ-R19).

export const TICK_TOCK = "Tick-Tock";

export const GREETING = "Hello, little engineer! Let's mend the Clockhouse.";

export const ACTIVITY_TEXT = {
  "repair-the-gears": {
    title: "Repair the Gears",
    hook: "Find the gears that fit, so the machine can run.",
    instruction: "Pick a gear that fits the empty socket.",
    hotspot: "Repair the Gears: the stopped machine",
    reveal: "The machine is running again!",
  },
  "number-bridge": {
    title: "The Number Bridge",
    hook: "Find the missing numbers to mend the bridge.",
    instruction: "Count along the planks. Which number comes next?",
    hotspot: "The Number Bridge: the gap in the bridge",
    reveal: "The bridge reaches all the way across!",
  },
  "balancing-machine": {
    title: "The Balancing Machine",
    hook: "Make both sides of the brass scale the same.",
    instruction: "Add weights until the scale is level.",
    hotspot: "The Balancing Machine: the brass scale",
    reveal: "The great pendulum is swinging!",
  },
} as const;

/** Repair the Gears (design §6.7). */
export const GEAR_LINES = {
  notYet: "Close! Count the empty sockets.",
  rack: "Loose gears",
  machine: "The machine",
  second: "Lovely! Now find a gear for the rest of the gap.",
  running: "The machine hums and its gears turn!",
} as const;

/** The Number Bridge (design §6.8). */
export const BRIDGE_LINES = {
  rack: "Planks in the rack",
  across: "Tick-Tock walks across the bridge!",
} as const;
/** "Nearly! What number comes after 3?" (design §6.8), for the number before the open frame. */
export function bridgeNotYet(before: number | null): string {
  return before === null
    ? "Nearly! Count along the planks again."
    : `Nearly! What number comes after ${String(before)}?`;
}

/** The Balancing Machine (design §6.9). The tilt is always shown as text too. */
export const BALANCE_LINES = {
  leftHeavier: "The left side is heavier.",
  rightHeavier: "The right side is heavier.",
  level: "Level! Both sides are the same.",
  tray: "Things in the tray",
  pan: "On the right pan",
  notYet: "Let's look at both sides again.",
} as const;

export const FINALE_CAPTIONS = [
  { atMs: 1000, text: "The Clockhouse is waking." },
  { atMs: 6500, text: "Thank you, little engineer!" },
] as const;

/** Every line above, for the language scan (bridgeNotYet with a sample number). */
export const ALL_CRYPT_LINES: readonly string[] = [
  GREETING,
  ...Object.values(ACTIVITY_TEXT).flatMap((a) => Object.values(a)),
  ...Object.values(GEAR_LINES),
  ...Object.values(BRIDGE_LINES),
  bridgeNotYet(null),
  bridgeNotYet(18),
  ...Object.values(BALANCE_LINES),
  ...FINALE_CAPTIONS.map((c) => c.text),
];
