import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { NON_TEXT_MIN, TEXT_MIN, contrastRatio, interactiveOutline } from '@core/realm/contrast'
import { COLOR_LANTERN_AMBER_LIGHT, COLOR_NIGHT_SURFACE, COLOR_PARCHMENT_LIGHT } from '@core/tokens'
import { realmRegistry } from '@core/routing/realmRegistry'
import { REALM_IDS } from '@core/types/realm'

import { SpeechBubble } from './SpeechBubble'

vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function bubble(onDismiss = vi.fn()) {
  render(
    <>
      <button type="button">Something the child was using</button>
      <SpeechBubble
        speaker="Salem"
        text="Look at the glowing stones."
        placement={{ side: 'top', x: 100, y: 100, width: 300 }}
        size={{ width: 300, height: 112 }}
        accent="#9B6DFF"
        onDismiss={onDismiss}
      />
    </>,
  )
  return onDismiss
}

describe('SpeechBubble (design §3.12, REQ-R03-11 to R03-14)', () => {
  it('never moves focus when it appears', () => {
    const other = document.createElement('button')
    document.body.append(other)
    other.focus()
    bubble()
    expect(other).toHaveFocus()
    other.remove()
  })

  it('is dismissed by its button', async () => {
    const onDismiss = bubble()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Hide message' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('is dismissed by a tap on the bubble', () => {
    const onDismiss = bubble()
    const el = document.querySelector('[data-speech-bubble]')
    if (!el) throw new Error('no bubble')
    fireEvent.click(el)
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('is dismissed by Escape, before anything else hears that Escape', () => {
    const onDismiss = bubble()
    const shellEscape = vi.fn()
    window.addEventListener('keydown', shellEscape)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    window.removeEventListener('keydown', shellEscape)
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(shellEscape).not.toHaveBeenCalled()
  })

  it('never times out', () => {
    vi.useFakeTimers()
    const onDismiss = bubble()
    act(() => {
      vi.advanceTimersByTime(120_000)
    })
    expect(onDismiss).not.toHaveBeenCalled()
    expect(document.querySelector('[data-speech-bubble]')).not.toBeNull()
  })

  it('keeps its text out of the accessibility tree: the realm live region reads it instead', () => {
    bubble()
    expect(screen.getByText('Look at the glowing stones.').closest('[aria-hidden="true"]')).not.toBeNull()
    expect(document.querySelector('[aria-live]')).toBeNull()
  })

  it('uses solid dark fill, not a parchment dialog box', () => {
    bubble()
    const el = document.querySelector('[data-speech-bubble]')
    expect(el?.className).toContain('bg-night-surface')
    expect(el?.className).not.toMatch(/parchment-pale/)
  })

  it('has readable colour pairs, and an accent border every realm can see', () => {
    expect(contrastRatio(COLOR_PARCHMENT_LIGHT, COLOR_NIGHT_SURFACE)).toBeGreaterThanOrEqual(TEXT_MIN)
    expect(contrastRatio(COLOR_LANTERN_AMBER_LIGHT, COLOR_NIGHT_SURFACE)).toBeGreaterThanOrEqual(TEXT_MIN)
    for (const id of REALM_IDS) {
      expect(contrastRatio(interactiveOutline(realmRegistry[id].colorPalette), COLOR_NIGHT_SURFACE), id).toBeGreaterThanOrEqual(NON_TEXT_MIN)
    }
  })
})
