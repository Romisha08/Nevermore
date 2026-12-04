import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DIFFERENT_LINE, EXIT_LINE, SHOW_ME_LINE, TOGETHER_LINES } from '@core/realm/feedbackCopy'

import { ActivityFrame } from './ActivityFrame'
import type { ActivityFrameProps } from './ActivityFrame'

afterEach(() => {
  cleanup()
})

function frame(props: Partial<ActivityFrameProps> = {}) {
  const handlers = { onShowMe: vi.fn(), onTryDifferent: vi.fn(), onTogether: vi.fn(), onExit: vi.fn() }
  render(
    <ActivityFrame
      id="paths"
      title="Lost Forest Paths"
      instruction="Which stone comes next?"
      round={1}
      totalRounds={4}
      canTryDifferent={false}
      canFinishTogether={false}
      {...handlers}
      {...props}
    >
      <p>board</p>
    </ActivityFrame>,
  )
  return handlers
}

describe('ActivityFrame (design §3.8, REQ-R03-02)', () => {
  it('is a labelled region with the title, the instruction and the round as dots', () => {
    frame()
    expect(screen.getByRole('region', { name: 'Lost Forest Paths' })).toBeInTheDocument()
    expect(screen.getByText('Which stone comes next?')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Round 2' })).toBeInTheDocument()
  })

  it('offers Show me how and a way back from the start; the other helps only after a try', async () => {
    const user = userEvent.setup()
    const h = frame()
    expect(screen.queryByRole('button', { name: DIFFERENT_LINE })).toBeNull()
    expect(screen.queryByRole('button', { name: TOGETHER_LINES[0] })).toBeNull()
    await user.click(screen.getByRole('button', { name: SHOW_ME_LINE }))
    await user.click(screen.getByRole('button', { name: EXIT_LINE }))
    expect(h.onShowMe).toHaveBeenCalledTimes(1)
    expect(h.onExit).toHaveBeenCalledTimes(1)
  })

  it('shows Try a different one and Let’s do this one together when allowed', async () => {
    const user = userEvent.setup()
    const h = frame({ canTryDifferent: true, canFinishTogether: true })
    await user.click(screen.getByRole('button', { name: DIFFERENT_LINE }))
    await user.click(screen.getByRole('button', { name: TOGETHER_LINES[0] }))
    expect(h.onTryDifferent).toHaveBeenCalledTimes(1)
    expect(h.onTogether).toHaveBeenCalledTimes(1)
  })

  it('has no timer and no countdown', () => {
    frame()
    expect(document.body.textContent).not.toMatch(/\d+\s*(s|sec|seconds)\b|time|hurry/i)
  })
})
