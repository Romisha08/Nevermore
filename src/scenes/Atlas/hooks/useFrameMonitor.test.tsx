import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { getDetailLevel, resetDetailForTests } from '../detailLevel'
import { fakeFrames } from '../sea/fakeWebGl'

import { FrameSampler, median } from './frameSampler'
import { useFrameMonitor } from './useFrameMonitor'

afterEach(() => {
  cleanup()
  resetDetailForTests()
})

function feed(sampler: FrameSampler, frames: number, stepMs: number, start = 0) {
  let t = start
  let result = sampler.frame(t)
  for (let i = 0; i < frames && result === 'sampling'; i++) {
    t += stepMs
    result = sampler.frame(t)
  }
  return { result, t }
}

describe('frame monitor (task D3)', () => {
  it('takes the median', () => {
    expect(median([5, 1, 3])).toBe(3)
    expect(median([4, 1, 3, 2])).toBe(2.5)
  })

  it('reports slow frames (median above 26 ms over 90 frames)', () => {
    expect(feed(new FrameSampler(15_000), 400, 33).result).toBe('slow')
  })

  it('never reports a healthy 60 fps run as slow, and stops after 10 s', () => {
    const { result, t } = feed(new FrameSampler(15_000), 2000, 1000 / 60)
    expect(result).toBe('stable')
    expect(t).toBeGreaterThanOrEqual(10_000)
    expect(t).toBeLessThan(10_200)
  })

  it('ignores a few long frames while art decodes on arrival', () => {
    const s = new FrameSampler(15_000)
    let t = 0
    s.frame(t)
    for (let i = 0; i < 8; i++) s.frame((t += 120))
    expect(feed(s, 2000, 1000 / 60, t).result).toBe('stable')
  })

  it('treats a hidden-tab gap as a pause, not a slow frame', () => {
    const s = new FrameSampler(15_000)
    let { t } = feed(s, 60, 1000 / 60)
    s.frame((t += 3000))
    expect(feed(s, 2000, 1000 / 60, t).result).not.toBe('slow')
  })

  it('downgrades a throttled run to lite, one way', () => {
    const frames = fakeFrames()
    expect(getDetailLevel()).toBe('full')
    renderHook(() => {
      useFrameMonitor(true, frames)
    })
    frames.advance(5000, 34)
    expect(getDetailLevel()).toBe('lite')
    expect(frames.pending()).toBe(0)
  })

  it('never downgrades a healthy run, stops sampling, and restarts after a resize', () => {
    const frames = fakeFrames()
    const onSlow = vi.fn()
    const opts = { ...frames, onSlow }
    renderHook(() => {
      useFrameMonitor(true, opts)
    })
    frames.advance(12_000)
    expect(onSlow).not.toHaveBeenCalled()
    expect(frames.pending()).toBe(0)
    window.dispatchEvent(new Event('resize'))
    expect(frames.pending()).toBe(1)
    frames.advance(4000, 40)
    expect(onSlow).toHaveBeenCalledTimes(1)
  })

  it('does nothing when inactive (lite or reduced motion), and cleans up on unmount', () => {
    const frames = fakeFrames()
    const inactive = renderHook(() => {
      useFrameMonitor(false, frames)
    })
    expect(frames.pending()).toBe(0)
    inactive.unmount()
    const active = renderHook(() => {
      useFrameMonitor(true, frames)
    })
    expect(frames.pending()).toBe(1)
    active.unmount()
    expect(frames.pending()).toBe(0)
    window.dispatchEvent(new Event('resize'))
    expect(frames.pending()).toBe(0)
  })
})
