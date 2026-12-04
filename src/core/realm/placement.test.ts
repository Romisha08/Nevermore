import { describe, expect, it } from 'vitest'

import { createPlacement, pieceIn, placementReducer, trayPieces } from './placement'
import type { PlacementEvent, PlacementState } from './placement'

const go = (s: PlacementState, ...events: PlacementEvent[]) => events.reduce(placementReducer, s)
const start = () => createPlacement(['leaf', 'stone', 'acorn'], ['s1', 's2'], {})

describe('placement (design §3.8), no DOM', () => {
  it('pick then place puts the piece in the slot', () => {
    const s = go(start(), { type: 'pick', piece: 'leaf' }, { type: 'place', slot: 's1' })
    expect(pieceIn(s, 's1')).toBe('leaf')
    expect(s.held).toBeNull()
    expect(trayPieces(s)).toEqual(['stone', 'acorn'])
  })

  it('dropping outside returns the piece to where it was', () => {
    const s = go(start(), { type: 'pick', piece: 'stone' }, { type: 'dropOutside' })
    expect(s.held).toBeNull()
    expect(s.returned).toBe('stone')
    expect(trayPieces(s)).toContain('stone')
  })

  it('placing on an occupied slot sends the occupant back to the tray', () => {
    const s = go(
      start(),
      { type: 'pick', piece: 'leaf' },
      { type: 'place', slot: 's1' },
      { type: 'pick', piece: 'stone' },
      { type: 'place', slot: 's1' },
    )
    expect(pieceIn(s, 's1')).toBe('stone')
    expect(s.returned).toBe('leaf')
  })

  it('locked slots and their pieces cannot move', () => {
    let s = go(start(), { type: 'pick', piece: 'leaf' }, { type: 'place', slot: 's1' }, { type: 'lock', slot: 's1' })
    s = go(s, { type: 'pick', piece: 'leaf' })
    expect(s.held).toBeNull()
    s = go(s, { type: 'pick', piece: 'stone' }, { type: 'place', slot: 's1' })
    expect(pieceIn(s, 's1')).toBe('leaf')
    s = go(s, { type: 'returnAll' })
    expect(pieceIn(s, 's1')).toBe('leaf')
  })

  it('a piece that did not fit can be returned by the activity', () => {
    const s = go(start(), { type: 'pick', piece: 'acorn' }, { type: 'place', slot: 's2' }, { type: 'returnPiece', piece: 'acorn' })
    expect(pieceIn(s, 's2')).toBeNull()
    expect(s.returned).toBe('acorn')
  })

  it('cancel puts the piece down where it is', () => {
    expect(go(start(), { type: 'pick', piece: 'leaf' }, { type: 'cancel' }).held).toBeNull()
  })

  it('the keyboard cursor wraps around the slots', () => {
    expect(go(start(), { type: 'moveCursor', delta: 1 }).cursor).toBe(1)
    expect(go(start(), { type: 'moveCursor', delta: -1 }).cursor).toBe(1)
    expect(go(start(), { type: 'moveCursor', delta: 2 }).cursor).toBe(0)
  })

  it('prefilled slots start locked', () => {
    const s = createPlacement(['a', 'b'], ['s1', 's2'], { s1: 'a' })
    expect(pieceIn(s, 's1')).toBe('a')
    expect(s.locked).toEqual(['s1'])
  })

  it('ignores unknown pieces and slots', () => {
    const s = start()
    expect(go(s, { type: 'pick', piece: 'nope' })).toBe(s)
    expect(go(s, { type: 'pick', piece: 'leaf' }, { type: 'place', slot: 'nowhere' }).held).toBe('leaf')
  })
})
