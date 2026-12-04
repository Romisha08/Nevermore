import type { ReactNode } from 'react'

import { useDragPiece } from './useDragPiece'

export interface TrayPieceProps {
  id: string
  label: string
  render: (held: boolean) => ReactNode
  held: boolean
  still: boolean
  onSelect: () => void
  onDrop: (slotId: string, pieceId: string) => void
  /** Released over empty space: the piece is put down and glides home. */
  onDropOutside: () => void
  announce: (text: string) => void
}

/** A movable piece in the tray: drag it, or tap / press Enter on it to hold it. */
export function TrayPiece({ id, label, render, held, still, onSelect, onDrop, onDropOutside, announce }: TrayPieceProps) {
  const { handlers, consumeClick } = useDragPiece({
    still,
    onStart: onSelect,
    onDrop: (slot) => {
      if (slot) {
        onDrop(slot, id)
        return
      }
      onDropOutside()
      announce(`${label} went back.`)
    },
  })
  return (
    <button
      type="button"
      data-piece={id}
      data-held={String(held)}
      aria-pressed={held}
      aria-label={held ? `${label}, holding` : label}
      onClick={() => {
        if (consumeClick()) return
        onSelect()
        announce(`Holding ${label}. Choose a place.`)
      }}
      {...handlers}
      className={[
        'relative flex h-touch-comfortable w-touch-comfortable touch-none items-center justify-center rounded-xl border-2 bg-night-elevated',
        held ? 'border-lantern-amber-light ring-4 ring-moon-purple-light' : 'border-moon-purple',
      ].join(' ')}
    >
      {render(held)}
      {held ? <HeldTag /> : null}
    </button>
  )
}

/** The "held" tag: a small hand, so holding is shown by shape, not only colour. */
function HeldTag() {
  return (
    <svg aria-hidden="true" data-glyph="held" viewBox="0 0 16 16" className="absolute -top-2 right-0 h-4 w-4">
      <circle cx="8" cy="8" r="7" fill="#FFCF7A" />
      <path
        d="M5 9V6.5a1 1 0 0 1 2 0V8m0-2V5a1 1 0 0 1 2 0v3m0-2a1 1 0 0 1 2 0v3.5A3.5 3.5 0 0 1 7.5 13 2.5 2.5 0 0 1 5 10.5"
        fill="none"
        stroke="#1C1424"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  )
}
