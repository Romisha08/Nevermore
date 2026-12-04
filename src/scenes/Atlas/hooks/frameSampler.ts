// ═══════════════════════════════════════════════════════════════════════════
// Frame monitor maths (design §11.4). Pure, so it can be tested with a fake
// clock. A run is judged in blocks of 90 frames: a block whose median frame
// time is above 26 ms means the device is struggling, and the Atlas switches
// to lite for the rest of the session. A run ends once 10 s of healthy frames
// have passed, or at its time limit (15 s for the first run, 10 s after a
// resize).
// ═══════════════════════════════════════════════════════════════════════════

export const BLOCK_FRAMES = 90
export const SLOW_MEDIAN_MS = 26
export const STABLE_MS = 10_000
export const FIRST_RUN_MS = 15_000
export const LATER_RUN_MS = 10_000
/** Frames while art decodes on arrival are not representative. */
export const WARMUP_FRAMES = 10
/** A gap this long is a paused or hidden tab, not a slow frame. */
export const PAUSE_GAP_MS = 250

export type SampleResult = 'sampling' | 'slow' | 'stable' | 'timeout'

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export class FrameSampler {
  private last: number | null = null
  private startedAt: number | null = null
  private healthySince: number | null = null
  private seen = 0
  private block: number[] = []

  constructor(private readonly limitMs: number) {}

  /** Feed one requestAnimationFrame timestamp. */
  frame(now: number): SampleResult {
    this.startedAt ??= now
    const previous = this.last
    this.last = now
    this.seen++
    if (previous === null || this.seen <= WARMUP_FRAMES) return this.timeCheck(now)
    const delta = now - previous
    if (delta > PAUSE_GAP_MS) {
      // A pause breaks the block; start counting again.
      this.block = []
      return this.timeCheck(now)
    }
    this.healthySince ??= previous
    this.block.push(delta)
    if (this.block.length >= BLOCK_FRAMES) {
      const m = median(this.block)
      this.block = []
      if (m > SLOW_MEDIAN_MS) return 'slow'
    }
    if (now - this.healthySince >= STABLE_MS) return 'stable'
    return this.timeCheck(now)
  }

  private timeCheck(now: number): SampleResult {
    return this.startedAt !== null && now - this.startedAt >= this.limitMs ? 'timeout' : 'sampling'
  }
}
