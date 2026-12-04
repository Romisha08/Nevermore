import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  decideDetail,
  downgradeToLite,
  getDetailLevel,
  resetDetailForTests,
  subscribeDetail,
} from './detailLevel'

afterEach(() => {
  resetDetailForTests()
  window.history.replaceState(null, '', '/')
})

describe('decideDetail', () => {
  it('is full on a healthy device', () => {
    expect(decideDetail({ deviceMemory: 8, hardwareConcurrency: 8 })).toBe('full')
    expect(decideDetail({})).toBe('full')
  })

  it('is lite for low memory, few cores or Save-Data', () => {
    expect(decideDetail({ deviceMemory: 2 })).toBe('lite')
    expect(decideDetail({ hardwareConcurrency: 2 })).toBe('lite')
    expect(decideDetail({ saveData: true })).toBe('lite')
  })

  it('honours the QA override both ways', () => {
    expect(decideDetail({ search: '?atlasDetail=lite' })).toBe('lite')
    expect(decideDetail({ deviceMemory: 1, search: '?atlasDetail=full' })).toBe('full')
  })
})

describe('session detail level', () => {
  it('downgrades one way and tells listeners', () => {
    window.history.replaceState(null, '', '/atlas')
    expect(getDetailLevel()).toBe('full')
    const listener = vi.fn()
    subscribeDetail(listener)
    downgradeToLite()
    expect(getDetailLevel()).toBe('lite')
    expect(listener).toHaveBeenCalledTimes(1)
    downgradeToLite()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('does not downgrade when QA forced full', () => {
    window.history.replaceState(null, '', '/atlas?atlasDetail=full')
    expect(getDetailLevel()).toBe('full')
    downgradeToLite()
    expect(getDetailLevel()).toBe('full')
  })
})
