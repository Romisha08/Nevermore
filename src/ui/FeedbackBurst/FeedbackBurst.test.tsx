import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { FeedbackBurst } from './FeedbackBurst'
import type { FeedbackGlyph, FeedbackKind } from './FeedbackBurst'

vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
})

const CASES: [FeedbackKind, FeedbackGlyph, string][] = [
  ['fit', 'flame', 'flame'],
  ['together', 'leaf', 'leaf'],
  ['notYet', 'star', 'thinking'],
]

describe('FeedbackBurst (REQ-R04-02, R04-08)', () => {
  it.each(CASES)('%s shows its caption as text beside a shape (%s requested, %s shown)', (kind, glyph, shape) => {
    const { container } = render(<FeedbackBurst kind={kind} glyph={glyph} caption="So close! Have another peek." still={false} />)
    expect(container).toHaveTextContent('So close! Have another peek.')
    expect(container.querySelector(`[data-glyph="${shape}"]`)).not.toBeNull()
    expect(container.querySelector('[data-glyph]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('never uses red, a shake or a flash', () => {
    for (const [kind] of CASES) {
      const { container, unmount } = render(<FeedbackBurst kind={kind} caption="Look over here." still={false} />)
      expect(container.innerHTML).not.toMatch(/red|shake|flash|#FF0000/i)
      unmount()
    }
  })

  it('still shows the caption and the shape under Still scene', () => {
    const { container } = render(<FeedbackBurst kind="fit" glyph="flame" caption="You found it!" still />)
    expect(container).toHaveTextContent('You found it!')
    expect(container.querySelector('[data-glyph="flame"]')).not.toBeNull()
    expect(container.innerHTML).not.toMatch(/animate-/)
  })
})
