import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { LiveAnnouncer } from './LiveAnnouncer'

afterEach(() => {
  cleanup()
})

describe('LiveAnnouncer (REQ-R08-03)', () => {
  it('is one polite status region holding the message', () => {
    render(<LiveAnnouncer message="Salem: Hello!" nonce={1} />)
    const region = screen.getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveTextContent('Salem: Hello!')
  })

  it('re-renders the same line as a new node, so it is read again', () => {
    const { rerender } = render(<LiveAnnouncer message="Look again." nonce={1} />)
    const first = screen.getByText('Look again.')
    rerender(<LiveAnnouncer message="Look again." nonce={2} />)
    expect(screen.getByText('Look again.')).not.toBe(first)
  })
})
