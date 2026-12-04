import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const audio = vi.hoisted(() => ({ thunderTimes: [] as number[], playSfx: vi.fn() }))
vi.mock('@/hooks/useAudio', () => ({ useAudio: () => ({ playSfx: audio.playSfx }) }))

import {
  FIRST_STRIKE_MS,
  STORM_TINT_MS,
  STRIKE_INTERVAL_MAX_MS,
  STRIKE_INTERVAL_MIN_MS,
  THUNDER_DELAY_MAX_MS,
  THUNDER_DELAY_MIN_MS,
} from './stormConfig'
import { useThunder } from './useThunder'

interface Run {
  strikes: number[]
  tintOn: number[]
  tintOff: number[]
  maxPendingTimers: number
}

/** Step through every timer up to `untilMs`, recording when each event happens. */
function runStorm(reducedMotion: boolean, untilMs: number) {
  const hook = renderHook(({ reduced }) => useThunder(true, reduced), {
    initialProps: { reduced: reducedMotion },
  })
  const run: Run = { strikes: [], tintOn: [], tintOff: [], maxPendingTimers: vi.getTimerCount() }
  let lastKey = hook.result.current.strikeKey
  let lastTint = hook.result.current.stormTint

  while (Date.now() < untilMs) {
    act(() => {
      vi.advanceTimersToNextTimer()
    })
    run.maxPendingTimers = Math.max(run.maxPendingTimers, vi.getTimerCount())
    const { strikeKey, stormTint } = hook.result.current
    if (strikeKey !== lastKey) run.strikes.push(Date.now())
    if (stormTint && !lastTint) run.tintOn.push(Date.now())
    if (!stormTint && lastTint) run.tintOff.push(Date.now())
    lastKey = strikeKey
    lastTint = stormTint
  }
  return { hook, run }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(0)
  audio.thunderTimes.length = 0
  audio.playSfx.mockReset()
  audio.playSfx.mockImplementation(() => {
    audio.thunderTimes.push(Date.now())
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useThunder', () => {
  it('does nothing while inactive', () => {
    renderHook(() => useThunder(false, false))
    expect(vi.getTimerCount()).toBe(0)
  })

  it('shows the first glow at 3.5 s', () => {
    const { run } = runStorm(false, 5000)
    expect(run.strikes[0]).toBe(FIRST_STRIKE_MS)
  })

  it('keeps strikes 9–14 s apart over two minutes', () => {
    const { run } = runStorm(false, 120_000)
    expect(run.strikes.length).toBeGreaterThanOrEqual(8)
    for (let i = 1; i < run.strikes.length; i++) {
      const gap = run.strikes[i] - run.strikes[i - 1]
      expect(gap).toBeGreaterThanOrEqual(STRIKE_INTERVAL_MIN_MS)
      expect(gap).toBeLessThanOrEqual(STRIKE_INTERVAL_MAX_MS)
    }
  })

  it('plays distant thunder 0.8–1.6 s after each glow', () => {
    const { run } = runStorm(false, 120_000)
    expect(audio.playSfx).toHaveBeenCalledWith('opening.thunder-distant')
    run.strikes.forEach((strikeAt, i) => {
      const thunderAt = audio.thunderTimes[i]
      expect(thunderAt - strikeAt).toBeGreaterThanOrEqual(THUNDER_DELAY_MIN_MS)
      expect(thunderAt - strikeAt).toBeLessThanOrEqual(THUNDER_DELAY_MAX_MS)
    })
  })

  it('never has more than one timer pending, and none after unmount', () => {
    const { hook, run } = runStorm(false, 60_000)
    expect(run.maxPendingTimers).toBeLessThanOrEqual(1)
    hook.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('repeats the same storm on every run', () => {
    const first = runStorm(false, 60_000)
    first.hook.unmount()
    const firstStrikes = [...first.run.strikes]

    vi.setSystemTime(0)
    const second = runStorm(false, 60_000)
    expect(second.run.strikes).toEqual(firstStrikes)
  })

  describe('with reduced motion', () => {
    it('still plays thunder, but never shows the animated glow', () => {
      const { hook, run } = runStorm(true, 60_000)
      expect(audio.playSfx).toHaveBeenCalled()
      expect(run.strikes).toHaveLength(0)
      expect(hook.result.current.strikeKey).toBe(0)
    })

    it('switches the static tint on with each thunder and off 1.5 s later', () => {
      const { run } = runStorm(true, 60_000)
      expect(run.tintOn.length).toBeGreaterThan(0)
      expect(run.tintOn).toEqual(audio.thunderTimes.slice(0, run.tintOn.length))
      run.tintOn.forEach((onAt, i) => {
        expect(run.tintOff[i] - onAt).toBe(STORM_TINT_MS)
      })
    })

    it('still keeps only one timer pending', () => {
      const { run } = runStorm(true, 60_000)
      expect(run.maxPendingTimers).toBeLessThanOrEqual(1)
    })
  })
})
