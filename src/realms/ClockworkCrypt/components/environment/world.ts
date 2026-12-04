import type { DetailLevel, RestorationLevel } from "@core/realm/types";

// What the valley shows for a given progress (design §5.3 restoration table).
// Pure, so every state can be tested without a DOM. The reveals depend on which
// activities are done, not only on how many (design §9.2).

export interface CryptWorld {
  /** repair-the-gears: the hub machine runs, its lamp lights, the copper pipes glow. */
  machineRuns: boolean;
  /** number-bridge: the bridge gap fills and a platform travels the valley. */
  bridgeExtended: boolean;
  /** balancing-machine: the pendulum swings and the clock face's rim lights. */
  pendulumSwings: boolean;
  /** Level 1 and above: the hub gears turn (very slowly). */
  valleyRunning: boolean;
  /** Level 2 (after the finale): the clock face is lit and its hands turn. */
  clockLit: boolean;
  /** Level 3: the waterfall flows and a ring of lights runs round the tower. */
  waterfallFlows: boolean;
  towerLights: boolean;
  /** Lamp and window brightness (0 to 1): dim at level 0. */
  lampGlow: number;
  windowGlow: number;
}

const LAMP_GLOW = [0.42, 0.72, 0.9, 1] as const;
const WINDOW_GLOW = [0.38, 0.6, 0.85, 1] as const;

export function cryptWorld(
  completed: ReadonlySet<string>,
  level: RestorationLevel,
): CryptWorld {
  return {
    machineRuns: completed.has("repair-the-gears"),
    bridgeExtended: completed.has("number-bridge"),
    pendulumSwings: completed.has("balancing-machine"),
    valleyRunning: level >= 1,
    clockLit: level >= 2,
    waterfallFlows: level >= 3,
    towerLights: level >= 3,
    lampGlow: LAMP_GLOW[level],
    windowGlow: WINDOW_GLOW[level],
  };
}

/** Which loops may run (design §5.3.7): Still runs none; lite runs gears, pendulum and a few accents. */
export interface MotionBudget {
  /** Any ambient loop at all. */
  any: boolean;
  /** Everything the full scene runs. */
  full: boolean;
  numerals: number;
  steam: number;
  windowFlicker: number;
  dust: number;
}

export function motionBudget(
  detail: DetailLevel,
  still: boolean,
): MotionBudget {
  if (still)
    return {
      any: false,
      full: false,
      numerals: 0,
      steam: 0,
      windowFlicker: 0,
      dust: 0,
    };
  if (detail === "lite")
    return {
      any: true,
      full: false,
      numerals: 3,
      steam: 2,
      windowFlicker: 3,
      dust: 0,
    };
  return {
    any: true,
    full: true,
    numerals: 8,
    steam: 3,
    windowFlicker: 9,
    dust: 10,
  };
}

/**
 * The digit the number plaque shows after `n` taps: none at rest, then 1, 2, … 9 and 1 again.
 * Review fix (task 4.1): at rest the plaque shows no digit, so no number sits on the bridge
 * where it could be read as a hint for the Number Bridge.
 */
export function plaqueDigit(n: number): number | null {
  return n > 0 ? ((n - 1) % 9) + 1 : null;
}
