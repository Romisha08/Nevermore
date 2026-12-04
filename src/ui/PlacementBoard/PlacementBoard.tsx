import { useCallback, useEffect, useReducer, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import { createPlacement, pieceIn, placementReducer, trayPieces } from '@core/realm/placement'
import type { PlacementState } from '@core/realm/placement'

import { TrayPiece } from './TrayPiece'

export interface BoardPiece {
  id: string
  /** Accessible name, for example "Round stone with a leaf". */
  label: string
  render: (held: boolean) => ReactNode
}

export interface BoardSlot {
  id: string
  /** Accessible name, for example "Gap 2 of 5, after leaf". */
  label: string
  render?: (occupant: string | null) => ReactNode
}

export interface PlacementBoardProps {
  pieces: readonly BoardPiece[]
  slots: readonly BoardSlot[]
  prefilled?: Readonly<Record<string, string>>
  /** The activity's rule. Returns true when the piece fits; then the slot locks. */
  onPlace: (pieceId: string, slotId: string) => boolean
  announce: (text: string) => void
  still: boolean
  trayLabel?: string
  /** Pieces the hint ladder has taken off the board (step 3). */
  hidden?: readonly string[]
  /** Slot ids highlighted by the hint ladder (step 2). */
  highlight?: readonly string[]
  /** Changes the board content (new round): resets the placement state. */
  roundKey: string
}

type Action = Parameters<typeof placementReducer>[1] | { type: 'reset'; state: PlacementState }

function reducer(state: PlacementState, action: Action): PlacementState {
  return action.type === 'reset' ? action.state : placementReducer(state, action)
}

/**
 * Select-and-place for any activity with movable pieces (design §3.8,
 * REQ-R03-03, R03-04). Drag a piece, or tap or press Enter on it, then on a
 * slot. Arrow keys move between slots, Escape puts the piece down. A piece
 * that does not fit glides back to the tray. All in one shared model.
 */
export function PlacementBoard({
  pieces,
  slots,
  prefilled = {},
  onPlace,
  announce,
  still,
  trayLabel = 'Pieces',
  hidden = [],
  highlight = [],
  roundKey,
}: PlacementBoardProps) {
  const init = useCallback(() => createPlacement(pieces.map((p) => p.id), slots.map((s) => s.id), prefilled), [pieces, slots, prefilled])
  const [state, dispatch] = useReducer(reducer, undefined, init)
  const slotRefs = useRef(new Map<string, HTMLButtonElement>())
  const labelOf = (id: string) => pieces.find((p) => p.id === id)?.label ?? id
  const slotLabel = (id: string) => slots.find((s) => s.id === id)?.label ?? id

  const lastRound = useRef(roundKey)
  useEffect(() => {
    if (lastRound.current === roundKey) return
    lastRound.current = roundKey
    dispatch({ type: 'reset', state: init() })
  }, [roundKey, init])

  const place = (slotId: string, pieceId: string | null = state.held) => {
    if (pieceId === null || state.locked.includes(slotId)) return
    dispatch({ type: 'pick', piece: pieceId })
    dispatch({ type: 'place', slot: slotId })
    if (onPlace(pieceId, slotId)) {
      dispatch({ type: 'lock', slot: slotId })
      announce(`${labelOf(pieceId)} fits in ${slotLabel(slotId)}.`)
    } else {
      dispatch({ type: 'returnPiece', piece: pieceId })
      announce(`${labelOf(pieceId)} went back to the ${trayLabel.toLowerCase()}.`)
    }
  }

  const onSlotKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1
    const next = slots[(index + delta + slots.length) % slots.length]
    slotRefs.current.get(next.id)?.focus()
  }

  const onBoardKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && state.held !== null) {
      e.stopPropagation()
      dispatch({ type: 'cancel' })
      announce('Piece put down.')
    }
  }

  const tray = trayPieces(state).filter((p) => !hidden.includes(p))
  return (
    <div data-placement-board="" className="flex w-full flex-col items-center gap-space-5" onKeyDownCapture={onBoardKey}>
      <ul aria-label="Places" className="flex flex-wrap justify-center gap-space-3">
        {slots.map((slot, i) => {
          const occupant = pieceIn(state, slot.id)
          const locked = state.locked.includes(slot.id)
          return (
            <li key={slot.id}>
              <button
                ref={(el) => {
                  if (el) slotRefs.current.set(slot.id, el)
                  else slotRefs.current.delete(slot.id)
                }}
                type="button"
                data-drop-slot={slot.id}
                data-locked={String(locked)}
                data-highlight={String(highlight.includes(slot.id))}
                aria-label={occupant ? `${slot.label}, holds ${labelOf(occupant)}` : `${slot.label}, empty`}
                aria-disabled={locked}
                onKeyDown={(e) => {
                  onSlotKey(e, i)
                }}
                onClick={() => {
                  if (!locked) place(slot.id)
                }}
                className={[
                  'flex h-touch-comfortable w-touch-comfortable items-center justify-center rounded-xl border-2',
                  locked ? 'border-lantern-amber-light bg-night-elevated' : 'border-dashed border-parchment-dark bg-night-surface/80',
                  highlight.includes(slot.id) && !still ? 'animate-realm-glint' : '',
                ].join(' ')}
              >
                {slot.render ? slot.render(occupant) : occupant ? pieces.find((p) => p.id === occupant)?.render(false) : null}
              </button>
            </li>
          )
        })}
      </ul>
      <ul aria-label={trayLabel} className="flex flex-wrap justify-center gap-space-3">
        {tray.map((id) => {
          const piece = pieces.find((p) => p.id === id)
          return piece ? (
            <li key={id}>
              <TrayPiece
                id={piece.id}
                label={piece.label}
                render={piece.render}
                held={state.held === id}
                still={still}
                onSelect={() => {
                  dispatch({ type: 'pick', piece: id })
                }}
                onDrop={place}
                onDropOutside={() => {
                  dispatch({ type: 'dropOutside' })
                }}
                announce={announce}
              />
            </li>
          ) : null
        })}
      </ul>
    </div>
  )
}

