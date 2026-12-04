import { useRef } from 'react'
import type { Ref } from 'react'

import { COLOR_LANTERN_AMBER_LIGHT, COLOR_PARCHMENT_LIGHT } from '@core/tokens'
import type { RealmId } from '@core/types/realm'

import { kingdomAccessibleName } from '../atlasContent'
import type { KingdomStatus } from '../atlasContent'
import { KINGDOM_LIFT } from '../atlasLayout'

import { KINGDOM_LETTERING, letteringShadow } from './kingdomTypography'
import { FOCUS_RING, circleStyle, isTouch } from './markerStyle'
import type { ActivateSource } from './markerStyle'
import { StatusGlyph } from './StatusGlyph'

export interface KingdomMarkerProps {
  id: RealmId
  name: string
  status: KingdomStatus
  position: { x: number; y: number; r: number }
  /** This kingdom's details are showing: the island is lifted and outlined. */
  shown: boolean
  /** Names show on large maps, or for the kingdom whose details are showing. */
  showLabel: boolean
  labelPx: number
  /** The sparkle floats gently, and the name lifts with the island, in normal motion. */
  moving: boolean
  onHover: (id: RealmId | null) => void
  onFocusChange: (id: RealmId, focused: boolean) => void
  /** Where the name sits under the island: centred, or leaning toward the map's centre on small maps. */
  labelAlign?: 'center' | 'start' | 'end'
  /** Full detail only: the unvisited sparkle floats. */
  floatGlyph?: boolean
  /** A click, tap or Enter/Space on the island. */
  onActivate: (id: RealmId, source: ActivateSource) => void
  ref?: Ref<HTMLButtonElement>
}

/**
 * One kingdom on the map: a real button covering its island. Pointing at it
 * (or focusing it) shows its details; clicking it, pressing Enter or Space,
 * or a second tap on a touch screen enters it. Visited and unvisited kingdoms
 * behave exactly the same; only the badge and the spoken status differ.
 */
export function KingdomMarker(props: KingdomMarkerProps) {
  const { id, name, status, position, shown, showLabel, labelPx, moving, onHover, onFocusChange, onActivate, ref, labelAlign = 'center', floatGlyph = false } = props
  const pointerType = useRef<string>('mouse')
  const lettering = KINGDOM_LETTERING[id]
  // The name and badge rise with the island (the same world-unit lift, in screen px).
  const lift = shown && moving ? `translateY(calc(${-KINGDOM_LIFT}px * var(--cam-s, 0)))` : 'none'

  return (
    <li className="pointer-events-none absolute" style={circleStyle(position.x, position.y, position.r)} data-marker={id}>
      <button
        ref={ref}
        type="button"
        data-status={status}
        data-shown={shown || undefined}
        // Explicit, so the name never gains stray spaces from the positioned label (it contains the visible name, WCAG 2.5.3).
        aria-label={kingdomAccessibleName(name, status)}
        aria-describedby={shown ? 'atlas-panel' : undefined}
        className="group pointer-events-auto relative h-full w-full cursor-pointer rounded-full focus:outline-none"
        onPointerDown={(e) => {
          pointerType.current = e.pointerType
        }}
        // A finger "enters" on touch-down and "leaves" on lift: only a hovering pointer peeks this way.
        onPointerEnter={(e) => {
          if (!isTouch(e.pointerType)) onHover(id)
        }}
        onPointerLeave={(e) => {
          if (!isTouch(e.pointerType)) onHover(null)
        }}
        onFocus={() => {
          onFocusChange(id, true)
        }}
        onBlur={() => {
          onFocusChange(id, false)
        }}
        onClick={(e) => {
          // detail 0: Enter or Space, or an assistive technology's activation.
          const source: ActivateSource = e.detail === 0 ? 'keyboard' : isTouch(pointerType.current) ? 'touch' : 'mouse'
          pointerType.current = 'mouse'
          onActivate(id, source)
        }}
      >
        <span aria-hidden="true" className={FOCUS_RING} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: lift, transition: moving ? 'transform 350ms cubic-bezier(0.2, 0.7, 0.3, 1)' : undefined }}
        >
          <span className="absolute right-[14%] top-[14%] transition-transform duration-150 group-active:scale-[0.96] motion-reduce:group-active:scale-100">
            {/* The sparkle floats only in full detail; lite keeps it steady (design §8.5). */}
            <StatusGlyph status={status} className={floatGlyph && status === 'unvisited' ? 'animate-float' : ''} />
          </span>
          <span
            data-label=""
            data-lettering={id}
            className={[
              'absolute top-[80%] w-max',
              // On small maps the east and west names lean toward the centre, so they never leave the screen.
              labelAlign === 'end' ? 'right-0 max-w-[150px] text-right' : labelAlign === 'start' ? 'left-0 max-w-[150px] text-left' : 'left-1/2 max-w-[190px] -translate-x-1/2 text-center',
              'transition-[color,text-shadow] duration-300 ease-out',
              showLabel || shown ? '' : 'sr-only',
            ].join(' ')}
            style={{
              fontFamily: lettering.fontFamily,
              fontSize: Math.round(labelPx * lettering.scale),
              color: shown ? COLOR_LANTERN_AMBER_LIGHT : COLOR_PARCHMENT_LIGHT,
              textShadow: letteringShadow(shown),
              ...lettering.style,
            }}
          >
            {name}
          </span>
        </span>
      </button>
    </li>
  )
}
