import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { findThresholdPhrases } from '@core/realm/feedbackCopy'

import { ActivityTray } from './ActivityTray'
import type { TrayItem } from './ActivityTray'

afterEach(() => {
  cleanup()
})

const items: TrayItem[] = [
  { id: 'a', title: 'Paths', hook: 'Follow the stones.', state: 'lit' },
  { id: 'b', title: 'Fireflies', hook: 'Watch the lights.', state: 'outlined' },
  { id: 'c', title: 'Riddles', hook: 'Ask the old tree.', state: 'dim' },
]

describe('ActivityTray (REQ-R02-04, R02-11)', () => {
  it('offers every activity the same way, and passes the opener back', async () => {
    const onOpen = vi.fn()
    render(<ActivityTray items={items} onOpen={onOpen} />)
    const nav = screen.getByRole('navigation', { name: 'Things to do here' })
    const buttons = [...nav.querySelectorAll('button')]
    expect(buttons).toHaveLength(3)
    const classes = new Set(buttons.map((b) => b.className))
    expect(classes.size).toBe(1)
    await userEvent.setup().click(screen.getByRole('button', { name: /Riddles/ }))
    expect(onOpen).toHaveBeenCalledWith('c', buttons[2])
  })

  it('names a done activity as lit, never what is left', () => {
    render(<ActivityTray items={items} onOpen={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Paths, lantern lit. Follow the stones.' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Riddles. Ask the old tree.' })).toBeInTheDocument()
    expect(findThresholdPhrases(document.body.textContent ?? '')).toEqual([])
  })

  it('registers each button so focus can return to it', () => {
    const registerButton = vi.fn()
    render(<ActivityTray items={items} onOpen={() => undefined} registerButton={registerButton} />)
    expect(registerButton).toHaveBeenCalledWith('a', expect.any(HTMLButtonElement))
  })
})
