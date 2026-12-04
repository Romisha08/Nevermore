import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const manager = vi.hoisted(() => ({
  playAmbience: vi.fn(),
  stopAmbience: vi.fn(),
  subscribe: vi.fn(() => () => undefined),
  getState: () => ({
    musicVolume: 0.7,
    ambienceVolume: 0.5,
    sfxVolume: 0.8,
    musicMuted: false,
    ambienceMuted: false,
    sfxMuted: false,
    globalMuted: false,
  }),
}))

vi.mock('@core/audio/audioManager', () => ({ audioManager: manager }))

import { useAudio } from './useAudio'

describe('useAudio', () => {
  it('forwards ambience fade arguments to the audio manager', () => {
    const { result } = renderHook(() => useAudio())

    result.current.playAmbience('/rain.wav', 1, 1500)
    expect(manager.playAmbience).toHaveBeenCalledWith('/rain.wav', 1, 1500)

    result.current.stopAmbience(1, 800)
    expect(manager.stopAmbience).toHaveBeenCalledWith(1, 800)
  })

  it('keeps Spec 01 calls without fade arguments working', () => {
    const { result } = renderHook(() => useAudio())

    result.current.playAmbience('/rain.wav')
    expect(manager.playAmbience).toHaveBeenLastCalledWith('/rain.wav', undefined, undefined)
  })
})
