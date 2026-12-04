import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { BackToAtlas, RealmToolbar } from './RealmToolbar'

afterEach(() => {
  cleanup()
})

describe('RealmToolbar and BackToAtlas (REQ-R02-05, R02-09)', () => {
  it('Back to the Atlas is a plain, named button', async () => {
    const onBack = vi.fn()
    render(<BackToAtlas onBack={onBack} />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Back to the Atlas' }))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('the Still scene toggle reports its state and flips it', async () => {
    const onToggleStill = vi.fn()
    const { rerender } = render(<RealmToolbar still={false} onToggleStill={onToggleStill} />)
    const toggle = screen.getByRole('button', { name: 'Still scene' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.setup().click(toggle)
    expect(onToggleStill).toHaveBeenCalledTimes(1)
    rerender(<RealmToolbar still onToggleStill={onToggleStill} />)
    expect(screen.getByRole('button', { name: 'Still scene' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('holds no sound control of any kind', () => {
    render(<RealmToolbar still={false} onToggleStill={() => undefined} />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(document.body.textContent).not.toMatch(/sound|music|volume|mute/i)
    expect(document.querySelector('input[type="range"]')).toBeNull()
  })
})
