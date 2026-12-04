import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { downgradeToLite, resetDetailForTests } from '../performance'
import { setPageHidden, setReducedMotion } from '../testKit'

import { lookDirection } from './useLookAt'
import { resetStillSceneForTests, useRealmMotion } from './useRealmMotion'

vi.mock('framer-motion', async () => (await import('../testKit')).framerStub())

beforeEach(() => {
  resetStillSceneForTests()
  resetDetailForTests()
  setReducedMotion(false)
  setPageHidden(false)
})

afterEach(() => {
  setReducedMotion(false)
})

describe('useRealmMotion (A5, REQ-R02-09)', () => {
  it('starts moving, and the child can turn the Still scene on and off', () => {
    const { result } = renderHook(() => useRealmMotion())
    expect(result.current.still).toBe(false)
    act(() => {
      result.current.toggleStill()
    })
    expect(result.current.still).toBe(true)
    act(() => {
      result.current.toggleStill()
    })
    expect(result.current.still).toBe(false)
  })

  it('defaults to Still under prefers-reduced-motion, and still lets the child choose', () => {
    setReducedMotion(true)
    const { result } = renderHook(() => useRealmMotion())
    expect(result.current).toMatchObject({ still: true, reduced: true })
    act(() => {
      result.current.toggleStill()
    })
    expect(result.current.still).toBe(false)
    expect(result.current.reduced).toBe(true)
  })

  it('keeps the choice for the session, across remounts', () => {
    const first = renderHook(() => useRealmMotion())
    act(() => {
      first.result.current.toggleStill()
    })
    first.unmount()
    expect(renderHook(() => useRealmMotion()).result.current.still).toBe(true)
  })

  it('follows the shared detail level, one way to lite', () => {
    const { result } = renderHook(() => useRealmMotion())
    expect(result.current.lite).toBe(false)
    act(() => {
      downgradeToLite()
    })
    expect(result.current).toMatchObject({ lite: true, detail: 'lite' })
  })

  it('reports paused while the page is hidden', () => {
    const { result } = renderHook(() => useRealmMotion())
    act(() => {
      setPageHidden(true)
    })
    expect(result.current.paused).toBe(true)
    act(() => {
      setPageHidden(false)
    })
    expect(result.current.paused).toBe(false)
  })
})

describe('lookDirection', () => {
  it('points from the character toward the target', () => {
    expect(lookDirection({ x: 0, y: 0 }, { x: 10, y: 0 })).toEqual({ x: 1, y: 0 })
    expect(lookDirection({ x: 0, y: 0 }, null)).toEqual({ x: 0, y: 0 })
    expect(lookDirection({ x: 5, y: 5 }, { x: 5, y: 5 })).toEqual({ x: 0, y: 0 })
  })
})
