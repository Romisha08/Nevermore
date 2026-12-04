import type { CSSProperties, Ref } from 'react'

import { artPosition } from '@ui/ParallaxStage'

import { HOTSPOT_MIN_DIAMETER, hotspotName } from './hotspotName'
import type { HotspotKind, HotspotState } from './hotspotName'

export interface HotspotProps {
  ref?: Ref<HTMLButtonElement>
  id: string
  label: string
  x: number
  y: number
  diameter?: number
  kind: HotspotKind
  state?: HotspotState
  selected?: boolean
  /** A soft glint to draw the eye. The shell allows at most three at once. */
  attention?: boolean
  still: boolean
  /** Outline colour on hover and focus: the realm accent or lantern-amber-light (A6). */
  outline: string
  onActivate: () => void
}

/**
 * A touchable thing in the scene (design §3.8). A real button, at least 44 px.
 * Hover and focus lift it and draw an outline around its shape; a done
 * activity shows a small flame. Shape and text carry every state, not colour.
 */
export function Hotspot({
  ref,
  id,
  label,
  x,
  y,
  diameter = HOTSPOT_MIN_DIAMETER,
  kind,
  state = 'rest',
  selected = false,
  attention = false,
  still,
  outline,
  onActivate,
}: HotspotProps) {
  const size = Math.max(diameter, HOTSPOT_MIN_DIAMETER)
  const style = {
    ...artPosition(x, y),
    width: `${String((size / 1600) * 100)}%`,
    aspectRatio: '1',
    '--outline': outline,
  } as CSSProperties
  return (
    <button
      ref={ref}
      type="button"
      data-hotspot={id}
      data-kind={kind}
      data-state={state}
      data-avoid-bubble=""
      aria-label={hotspotName(label, kind, state)}
      aria-pressed={kind === 'activity' ? selected : undefined}
      onClick={onActivate}
      className={[
        'group absolute z-raised -translate-x-1/2 -translate-y-1/2 rounded-full',
        'min-h-touch-min min-w-touch-min bg-transparent',
        still ? '' : 'transition-transform duration-150 ease-out hover:-translate-y-[calc(50%_+_6px)] focus-visible:-translate-y-[calc(50%_+_6px)]',
        'hover:[filter:drop-shadow(0_0_3px_var(--outline))_drop-shadow(0_0_8px_var(--outline))]',
        'focus-visible:[filter:drop-shadow(0_0_3px_var(--outline))_drop-shadow(0_0_8px_var(--outline))]',
        selected ? 'ring-4 ring-[color:var(--outline)]' : '',
      ].join(' ')}
      style={style}
    >
      {kind === 'activity' ? (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[12%] rounded-full ${attention && !still ? 'animate-realm-glint' : ''}`}
          style={{ background: 'radial-gradient(closest-side, rgba(255, 207, 122, 0.45), rgba(255, 207, 122, 0))' }}
        />
      ) : null}
      {state === 'done' ? <FlameGlyph /> : null}
    </button>
  )
}

function FlameGlyph() {
  return (
    <svg aria-hidden="true" data-glyph="flame" viewBox="0 0 24 24" className="absolute -right-1 -top-1 h-6 w-6">
      <circle cx="12" cy="12" r="11" fill="#1A1430" stroke="#FFCF7A" strokeWidth="2" />
      <path d="M12 5c2 3 4 5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z" fill="#FFCF7A" />
    </svg>
  )
}
