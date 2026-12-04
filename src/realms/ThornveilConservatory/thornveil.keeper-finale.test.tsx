import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProgressStore } from '@core/progress/progressStore'
import { resetRealmAudioForTests } from '@core/realm/hooks/useRealmAudio'

import { keeperPose } from './characters/keeperPose'
import { keeperSession } from './characters/keeperSession'
import { WisteriaThorne } from './characters/WisteriaThorne'
import { FINALE_BEATS, FINALE_BUTTERFLIES } from './components/finaleBeats'
import { ThornveilFinale } from './components/ThornveilFinale'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

beforeEach(() => {
  vi.useFakeTimers()
  resetRealmAudioForTests()
  keeperSession.resetForTests()
  useProgressStore.getState().resetProgress()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const part = (name: string) => document.querySelector(`[data-part="${name}"]`)

describe('Madame Wisteria Thorne and Fennel (design §7.4)', () => {
  it('poses map to the approved animations', () => {
    expect(keeperPose('point').canLifted).toBe(true)
    expect(keeperPose('happy').pouring).toBe(true)
    expect(keeperPose('idle').fennelLeaves).toBe('droop')
    expect(keeperPose('think').fennelLeaves).toBe('perk')
    expect(keeperPose('celebrate').fennelHop).toBe(true)
    expect(keeperPose('think').headTilt).toBeLessThan(0)
  })

  it('is decorative, lifts the can to point, pours when happy, and Fennel hops', () => {
    const { rerender } = render(<WisteriaThorne pose="point" look={null} still={false} detail="full" />)
    expect(document.querySelector('[data-character="wisteria-thorne"]')).toHaveAttribute('aria-hidden', 'true')
    expect(part('can')).toHaveAttribute('data-can', 'lifted')
    rerender(<WisteriaThorne pose="happy" look={null} still={false} detail="full" />)
    expect(part('can')).toHaveAttribute('data-can', 'pouring')
    expect(part('pour')).not.toBeNull()
    expect(part('fennel')).toHaveAttribute('data-hop', 'true')
    rerender(<WisteriaThorne pose="idle" look={null} still={false} detail="full" />)
    expect(part('fennel')).toHaveAttribute('data-leaves', 'droop')
  })

  it('her hat bud brightens once the moonflower has grown', () => {
    render(<WisteriaThorne pose="idle" look={null} still detail="full" />)
    expect(part('hat-bud')).toHaveAttribute('data-bright', 'false')
    act(() => {
      useProgressStore.getState().completeChallenge('thornveil-conservatory', 'grow-the-moonflower')
    })
    expect(part('hat-bud')).toHaveAttribute('data-bright', 'true')
  })

  it('under Still scene nothing animates', () => {
    const { container } = render(<WisteriaThorne pose="happy" look={{ x: 800, y: 650 }} still detail="full" />)
    expect(container.innerHTML).not.toMatch(/animate-|animation:/)
  })
})

describe('the moonflower finale (design §5.4)', () => {
  it('runs its beats: the keeper looks up at 6 s, and nothing is left when it ends', async () => {
    const { unmount } = render(<ThornveilFinale still={false} onDone={vi.fn()} />)
    expect(document.querySelector('[data-thornveil-finale]')).toHaveAttribute('data-thornveil-finale', 'moving')
    expect(document.querySelectorAll('[data-finale-butterfly]')).toHaveLength(FINALE_BUTTERFLIES)
    expect(document.querySelectorAll('[data-finale-petal]')).toHaveLength(6)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(FINALE_BEATS.lookUp - 10)
    })
    expect(keeperSession.get().lookUp).toBe(false)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20)
    })
    expect(keeperSession.get().lookUp).toBe(true)
    unmount()
    expect(keeperSession.get().lookUp).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('under Still scene it shows the end state at once, with no butterflies', () => {
    render(<ThornveilFinale still onDone={vi.fn()} />)
    expect(document.querySelector('[data-thornveil-finale]')).toHaveAttribute('data-thornveil-finale', 'still')
    expect(document.querySelectorAll('[data-finale-butterfly]')).toHaveLength(0)
  })
})
