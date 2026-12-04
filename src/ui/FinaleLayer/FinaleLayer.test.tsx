import { useCallback, useState } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { FinaleProps } from '@core/realm/types'

import { FinaleLayer } from './FinaleLayer'
import { MAX_FINALE_MS } from './finaleTiming'

vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

const CAPTIONS = [
  { atMs: 1000, text: 'The garden is waking.' },
  { atMs: 5000, text: 'Thank you!' },
] as const

function Finale(_: FinaleProps) {
  return <div data-test-finale="" />
}

/**
 * Like the realm shell: every announced caption re-renders the parent, and the parent passes a new
 * onDone function on every render.
 */
function Host({ onEnd }: { onEnd: () => void }) {
  const [open, setOpen] = useState(true)
  const [, setLive] = useState(0)
  const announce = useCallback(() => {
    setLive((n) => n + 1)
  }, [])
  if (!open) return <p data-ended="" />
  return (
    <FinaleLayer
      Finale={Finale}
      captions={CAPTIONS}
      still={false}
      announce={announce}
      onDone={() => {
        onEnd()
        setOpen(false)
      }}
    />
  )
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('FinaleLayer', () => {
  it('ends at its 8 s cap even when the parent re-renders with a new onDone on every caption', async () => {
    const onEnd = vi.fn()
    render(<Host onEnd={onEnd} />)
    // Small steps, so each re-render (and any effect it triggers) happens between them, as in a browser.
    for (let t = 0; t < MAX_FINALE_MS + 1000; t += 250) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(250)
      })
    }
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[data-ended]')).not.toBeNull()
  })
})
