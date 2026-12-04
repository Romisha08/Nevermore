import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { downgradeToLite, resetDetailForTests } from '../detailLevel'

import { useAtlasMotion } from './useAtlasMotion'

let reduced = false
vi.mock('framer-motion', () => ({ useReducedMotion: () => reduced }))

afterEach(() => {
  cleanup()
  reduced = false
  resetDetailForTests()
})

describe('useAtlasMotion (task C2)', () => {
  it('is full on a capable device with normal motion', () => {
    expect(renderHook(() => useAtlasMotion()).result.current).toBe('full')
  })

  it('is static under reduced motion', () => {
    reduced = true
    expect(renderHook(() => useAtlasMotion()).result.current).toBe('static')
  })

  it('switches to lite when the device is downgraded, without a remount', () => {
    const { result } = renderHook(() => useAtlasMotion())
    act(() => {
      downgradeToLite()
    })
    expect(result.current).toBe('lite')
  })
})
