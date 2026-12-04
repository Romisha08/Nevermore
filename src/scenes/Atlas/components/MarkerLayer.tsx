import { useProgressStore } from '@core/progress'
import { realmRegistry } from '@core/routing/realmRegistry'
import type { RealmId } from '@core/types/realm'

import { ATLAS_STRINGS } from '../atlasContent'
import { CASTLE_PLACEMENT, KINGDOMS } from '../atlasLayout'

import { KingdomMarker } from './KingdomMarker'
import { FOCUS_RING, circleStyle } from './markerStyle'
import type { ActivateSource } from './markerStyle'

export interface MarkerLayerProps {
  shownId: RealmId | null
  showAllLabels: boolean
  labelPx: number
  moving: boolean
  /** Full detail only: the unvisited sparkles float. */
  floatGlyphs: boolean
  onHover: (id: RealmId | null) => void
  onFocusChange: (id: RealmId, focused: boolean) => void
  onActivate: (id: RealmId, source: ActivateSource) => void
  onCastle: () => void
  /** Registers each kingdom's button, so focus can return to it when its details close. */
  registerMarker: (id: RealmId, el: HTMLButtonElement | null) => void
}

/**
 * The real controls on the map (design §5.7, §7.2), in reading order: the
 * castle button, then a list of the six kingdoms clockwise from the
 * Whispering Wilds. They sit in screen space over the art and follow the
 * camera through CSS variables. Every kingdom is always available.
 */
export function MarkerLayer(props: MarkerLayerProps) {
  const { shownId, showAllLabels, labelPx, moving, floatGlyphs, onHover, onFocusChange, onActivate, onCastle, registerMarker } = props
  const realms = useProgressStore((s) => s.realms)
  const castle = CASTLE_PLACEMENT.hit
  return (
    <div data-marker-layer="" className="pointer-events-none absolute inset-0 z-raised">
      <div className="pointer-events-none absolute" style={circleStyle(castle.x, castle.y, castle.r)}>
        <button
          type="button"
          data-castle=""
          aria-label={ATLAS_STRINGS.castleName}
          className="group pointer-events-auto relative h-full w-full cursor-pointer rounded-full focus:outline-none"
          // The castle never navigates; Morrow says a line about it (design §5.5).
          onClick={onCastle}
        >
          <span aria-hidden="true" className={FOCUS_RING} />
        </button>
      </div>
      {/* Not display: contents, which drops list semantics in some browsers. */}
      <ul aria-label={ATLAS_STRINGS.listLabel} className="pointer-events-none absolute inset-0 m-0 list-none p-0">
        {KINGDOMS.map((k) => (
          <KingdomMarker
            key={k.id}
            ref={(el) => {
              registerMarker(k.id, el)
            }}
            id={k.id}
            name={realmRegistry[k.id].name}
            status={realms[k.id].visited ? 'visited' : 'unvisited'}
            position={k.hit}
            shown={shownId === k.id}
            showLabel={showAllLabels}
            // East (90°) and west (270°) islands sit at the map's edges; on small maps their names lean inward.
            labelAlign={showAllLabels ? 'center' : k.angle === 90 ? 'end' : k.angle === 270 ? 'start' : 'center'}
            labelPx={labelPx}
            moving={moving}
            floatGlyph={floatGlyphs}
            onHover={onHover}
            onFocusChange={onFocusChange}
            onActivate={onActivate}
          />
        ))}
      </ul>
    </div>
  )
}
