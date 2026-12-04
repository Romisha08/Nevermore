import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { PlacementBoard } from './PlacementBoard'
import type { BoardPiece, BoardSlot } from './PlacementBoard'

vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

// jsdom has no PointerEvent; without one, React sees no pointerId or isPrimary.
beforeAll(() => {
  if ('PointerEvent' in window) return
  class PointerEventStub extends MouseEvent {
    pointerId: number
    isPrimary: boolean
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init)
      this.pointerId = init.pointerId ?? 1
      this.isPrimary = init.isPrimary ?? true
    }
  }
  Object.defineProperty(window, 'PointerEvent', { configurable: true, writable: true, value: PointerEventStub })
})

afterEach(() => {
  cleanup()
})

const pieces: BoardPiece[] = [
  { id: 'leaf', label: 'Leaf stone', render: () => <span>L</span> },
  { id: 'moon', label: 'Moon stone', render: () => <span>M</span> },
]
const slots: BoardSlot[] = [
  { id: 'gap-1', label: 'Gap 1' },
  { id: 'gap-2', label: 'Gap 2' },
  { id: 'gap-3', label: 'Gap 3' },
]

function board(fits: (piece: string, slot: string) => boolean = () => true) {
  const announce = vi.fn()
  const onPlace = vi.fn(fits)
  render(<PlacementBoard pieces={pieces} slots={slots} onPlace={onPlace} announce={announce} still={false} roundKey="r1" />)
  return { announce, onPlace }
}

const piece = (id: string) => {
  const el = document.querySelector<HTMLButtonElement>(`[data-piece="${id}"]`)
  if (!el) throw new Error(`no piece ${id}`)
  return el
}
const slot = (id: string) => {
  const el = document.querySelector<HTMLButtonElement>(`[data-drop-slot="${id}"]`)
  if (!el) throw new Error(`no slot ${id}`)
  return el
}

describe('PlacementBoard (design §3.8, REQ-R03-03, R03-04)', () => {
  it('works end to end with the keyboard alone', async () => {
    const user = userEvent.setup()
    const { announce, onPlace } = board((p, s) => p === 'leaf' && s === 'gap-2')
    piece('leaf').focus()
    await user.keyboard('{Enter}')
    expect(piece('leaf')).toHaveAttribute('aria-pressed', 'true')
    expect(announce).toHaveBeenLastCalledWith('Holding Leaf stone. Choose a place.')
    slot('gap-1').focus()
    await user.keyboard('{ArrowRight}')
    expect(slot('gap-2')).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onPlace).toHaveBeenCalledWith('leaf', 'gap-2')
    expect(slot('gap-2')).toHaveAttribute('data-locked', 'true')
    expect(slot('gap-2')).toHaveAccessibleName('Gap 2, holds Leaf stone')
    expect(announce).toHaveBeenLastCalledWith('Leaf stone fits in Gap 2.')
    expect(document.querySelector('[data-piece="leaf"]')).toBeNull()
  })

  it('arrow keys wrap around the slots in both directions', async () => {
    const user = userEvent.setup()
    board()
    slot('gap-1').focus()
    await user.keyboard('{ArrowLeft}')
    expect(slot('gap-3')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(slot('gap-1')).toHaveFocus()
  })

  it('a piece that does not fit goes back to the tray, with a gentle message', async () => {
    const user = userEvent.setup()
    const { announce } = board(() => false)
    await user.click(piece('moon'))
    await user.click(slot('gap-1'))
    expect(piece('moon')).toHaveAttribute('aria-pressed', 'false')
    expect(slot('gap-1')).toHaveAccessibleName('Gap 1, empty')
    expect(announce).toHaveBeenLastCalledWith('Moon stone went back to the pieces.')
  })

  it('Escape puts a held piece down', async () => {
    const user = userEvent.setup()
    const { announce } = board()
    await user.click(piece('leaf'))
    await user.keyboard('{Escape}')
    expect(piece('leaf')).toHaveAttribute('aria-pressed', 'false')
    expect(announce).toHaveBeenLastCalledWith('Piece put down.')
  })

  it('a piece dragged and dropped outside every slot returns to the tray and is no longer held', () => {
    const { announce, onPlace } = board()
    const el = piece('leaf')
    fireEvent.pointerDown(el, { pointerId: 3, isPrimary: true, clientX: 10, clientY: 10 })
    fireEvent.pointerMove(el, { pointerId: 3, isPrimary: true, clientX: 60, clientY: 40 })
    expect(piece('leaf')).toHaveAttribute('aria-pressed', 'true')
    act(() => {
      fireEvent.pointerUp(el, { pointerId: 3, isPrimary: true, clientX: 900, clientY: 900 })
    })
    // The click that follows a real drag is swallowed, not read as a select.
    fireEvent.click(el)
    expect(onPlace).not.toHaveBeenCalled()
    expect(piece('leaf')).toHaveAttribute('aria-pressed', 'false')
    expect(piece('leaf').style.transform).toBe('')
    expect(announce).toHaveBeenLastCalledWith('Leaf stone went back.')
  })

  it('a short press is a tap (select), not a drag', () => {
    board()
    const el = piece('moon')
    fireEvent.pointerDown(el, { pointerId: 4, clientX: 10, clientY: 10 })
    fireEvent.pointerMove(el, { pointerId: 4, clientX: 12, clientY: 11 })
    fireEvent.pointerUp(el, { pointerId: 4, clientX: 12, clientY: 11 })
    fireEvent.click(el)
    expect(piece('moon')).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows holding by shape and words, not only colour', async () => {
    const user = userEvent.setup()
    board()
    await user.click(piece('leaf'))
    expect(piece('leaf')).toHaveAccessibleName('Leaf stone, holding')
    expect(piece('leaf').querySelector('[data-glyph="held"]')).not.toBeNull()
  })

  it('resets when the round changes', async () => {
    const user = userEvent.setup()
    const props = { pieces, slots, onPlace: () => true, announce: vi.fn(), still: false }
    const { rerender } = render(<PlacementBoard {...props} roundKey="a" />)
    await user.click(piece('leaf'))
    await user.click(slot('gap-1'))
    expect(screen.queryByRole('button', { name: 'Leaf stone' })).toBeNull()
    rerender(<PlacementBoard {...props} roundKey="b" />)
    expect(screen.getByRole('button', { name: 'Leaf stone' })).toBeInTheDocument()
    expect(slot('gap-1')).toHaveAttribute('data-locked', 'false')
  })
})
