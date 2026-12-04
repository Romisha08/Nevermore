/** At most this many live cuboids at once (design §9.4). */
export const MAX_CUBOIDS = 12

let live = 0

/** For tests: how many cuboids are mounted. */
export function liveCuboids(): number {
  return live
}

/** Counts a mounted cuboid and warns in dev when the budget is passed. Returns the release function. */
export function registerCuboid(): () => void {
  live += 1
  if (import.meta.env.DEV && live > MAX_CUBOIDS) {
    console.warn(`[realm] ${String(live)} cuboids are mounted; the budget is ${String(MAX_CUBOIDS)} (design §9.4)`)
  }
  return () => {
    live -= 1
  }
}
