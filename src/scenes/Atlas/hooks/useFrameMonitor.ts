import { useEffect } from 'react'

import { downgradeToLite } from '../detailLevel'

import { FIRST_RUN_MS, FrameSampler, LATER_RUN_MS } from './frameSampler'

export interface FrameMonitorOptions {
  /** Injected by tests. */
  requestFrame?: (cb: (now: number) => void) => number
  cancelFrame?: (id: number) => void
  /** What happens on sustained slow frames. One-way switch to lite by default. */
  onSlow?: () => void
}

/**
 * Watches frame times in full mode only (design §11.4). Sustained slow frames
 * switch the session to lite, never back. Sampling stops after 10 s of healthy
 * frames and starts again after a window resize.
 */
export function useFrameMonitor(active: boolean, options: FrameMonitorOptions = {}): void {
  const { requestFrame, cancelFrame, onSlow } = options

  useEffect(() => {
    if (!active) return
    const raf = requestFrame ?? ((cb: (now: number) => void) => window.requestAnimationFrame(cb))
    const caf = cancelFrame ?? ((id: number) => { window.cancelAnimationFrame(id) })
    const slow = onSlow ?? downgradeToLite
    let frame: number | null = null
    let sampler: FrameSampler | null = null
    let done = false

    const tick = (now: number) => {
      frame = null
      if (!sampler || done) return
      const result = sampler.frame(now)
      if (result === 'slow') {
        done = true
        sampler = null
        slow()
        return
      }
      if (result === 'stable' || result === 'timeout') {
        sampler = null
        return
      }
      frame = raf(tick)
    }

    const run = (limitMs: number) => {
      if (done) return
      if (frame !== null) caf(frame)
      sampler = new FrameSampler(limitMs)
      frame = raf(tick)
    }

    const onResize = () => {
      run(LATER_RUN_MS)
    }
    run(FIRST_RUN_MS)
    window.addEventListener('resize', onResize)
    return () => {
      done = true
      window.removeEventListener('resize', onResize)
      if (frame !== null) caf(frame)
    }
  }, [active, requestFrame, cancelFrame, onSlow])
}
