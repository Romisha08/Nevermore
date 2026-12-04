import { useDragPiece } from '@ui/PlacementBoard'

import { DemoBadge } from '../../components/BoardBits'
import { STORY_LINES } from '../../content/lines'
import { ATH_INK as I } from '../../content/palette'
import type { StoryPage } from './content'
import { StoryPanel } from './StoryPanel'

export interface PageCardProps {
  page: StoryPage
  held: boolean
  hint: boolean
  demo: boolean
  still: boolean
  disabled: boolean
  onSelect: () => void
  onDrop: (slotIndex: number) => void
}

/** A loose page: tap to look closer and hold it, or drag it to a place in the book. */
export function PageCard({ page, held, hint, demo, still, disabled, onSelect, onDrop }: PageCardProps) {
  const { handlers, consumeClick } = useDragPiece({
    still,
    onStart: () => {
      if (!held) onSelect()
    },
    onDrop: (slot) => {
      if (slot?.startsWith('page-slot-')) onDrop(Number(slot.slice('page-slot-'.length)))
    },
  })
  return (
    <div className="relative">
      <button
        type="button"
        data-piece={page.id}
        data-held={String(held)}
        data-hint={String(hint)}
        aria-pressed={held}
        aria-label={held ? `Page: ${page.caption}, holding` : `Page: ${page.caption}`}
        aria-disabled={disabled}
        onClick={() => {
          if (consumeClick() || disabled) return
          onSelect()
        }}
        {...handlers}
        className="flex min-h-touch-min min-w-touch-min touch-none items-center justify-center rounded-lg border-2 p-space-1"
      >
        <StoryPanel page={page} still={still} />
      </button>
      {demo ? <DemoBadge step={1} /> : null}
    </div>
  )
}

export interface PageSlotProps {
  index: number
  page: StoryPage | undefined
  /** Right before the last read: stays put. */
  kept: boolean
  reading: boolean
  misfit: boolean
  highlight: boolean
  demo: boolean
  still: boolean
  onActivate: () => void
}

/** A numbered place in the giant storybook. The number is drawn large, so order never relies on colour. */
export function PageSlot({ index, page, kept, reading, misfit, highlight, demo, still, onActivate }: PageSlotProps) {
  const n = String(index + 1)
  return (
    <div className="relative">
      <button
        type="button"
        data-drop-slot={`page-slot-${String(index)}`}
        data-locked={String(kept)}
        data-highlight={String(highlight)}
        data-reading={String(reading)}
        data-misfit={String(misfit)}
        aria-label={page ? `Place ${n}, holds page: ${page.caption}` : `Place ${n}, empty`}
        onClick={onActivate}
        className="relative flex h-[7.5rem] min-h-touch-min w-[8.5rem] min-w-touch-min flex-col items-center justify-center rounded-lg border-2"
        style={reading ? { boxShadow: `0 0 24px ${I.glow}` } : undefined}
      >
        <span aria-hidden="true" className="absolute left-1 top-1 flex h-7 w-7 items-center justify-center rounded-full font-ui text-body font-extrabold" style={{ background: I.gold, color: I.ink }}>
          {n}
        </span>
        {page ? <StoryPanel page={page} playing={reading} still={still} width={104} /> : <EmptyPage />}
        {misfit ? <Sparkle still={still} /> : null}
      </button>
      {demo ? <DemoBadge step={2} /> : null}
    </div>
  )
}

function EmptyPage() {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 72" width={88} height={66}>
      <rect x="2" y="2" width="92" height="68" rx="4" fill={I.plum} stroke={I.dustyRose} strokeWidth="2" strokeDasharray="6 4" />
      <path d="M30 36 h36 M48 18 v36" stroke={I.dustyRose} strokeWidth="2" opacity="0.4" />
    </svg>
  )
}

/** A soft sparkle on the page where the story stopped (a star shape, not only colour). */
function Sparkle({ still }: { still: boolean }) {
  return (
    <svg aria-hidden="true" data-sparkle="" viewBox="0 0 24 24" className={`absolute -right-2 -top-2 h-8 w-8 ${still ? '' : 'animate-realm-glint'}`}>
      <path d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10 Z" fill={I.amberLight} stroke={I.gold} strokeWidth="1" />
    </svg>
  )
}

/** The "Read it" lantern: lights when every place has a page. */
export function ReadLantern({ ready, onRead }: { ready: boolean; onRead: () => void }) {
  return (
    <button
      type="button"
      data-read-lantern={String(ready)}
      aria-disabled={!ready}
      onClick={onRead}
      className="flex min-h-touch-comfortable min-w-touch-comfortable items-center gap-space-2 rounded-full border-2 px-space-5 font-ui text-body font-bold text-parchment-light"
      style={{ borderColor: ready ? I.amberLight : I.dustyRose, background: ready ? I.velvet : I.plum, opacity: ready ? 1 : 0.7 }}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <path d="M8 4 h8 M9 4 v2 h6 V4 M7 6 h10 l-1 12 H8 Z" fill={ready ? I.amberLight : I.smoky} stroke={I.gold} strokeWidth="1.2" />
        <path d="M12 10 c-2 2 -1 4 0 4 c1 0 2 -2 0 -4" fill={ready ? I.amber : I.plum} />
      </svg>
      {STORY_LINES.read}
    </button>
  )
}
