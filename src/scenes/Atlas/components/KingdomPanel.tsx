import type { FocusEventHandler, PointerEventHandler } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

import { realmRegistry } from '@core/routing/realmRegistry'
import type { RealmId } from '@core/types/realm'
import { Button } from '@ui/Button'
import { Morrow } from '@ui/Morrow'
import type { MorrowMood } from '@ui/Morrow'

import { ATLAS_STRINGS, KINGDOM_SKILLS, STATUS_TEXT } from '../atlasContent'
import type { KingdomStatus } from '../atlasContent'

import { AUDIO_GUTTER_PX } from './frameLayout'
import { StatusGlyph } from './StatusGlyph'

export interface KingdomPanelHandlers {
  onPointerEnter: PointerEventHandler
  onPointerLeave: PointerEventHandler
  onFocus: FocusEventHandler
  onBlur: FocusEventHandler
}

export interface KingdomPanelProps {
  id: RealmId
  status: KingdomStatus
  headingPx: number
  textPx: number
  /** Phones: Morrow becomes a small avatar in the header, and Close keeps clear of AudioControls. */
  compact: boolean
  morrowMood: MorrowMood
  /** Keeps the details open while the pointer or focus is on the panel. */
  handlers: KingdomPanelHandlers
  onClose: () => void
}

/**
 * A kingdom's details in the dock, shown while the child points at or focuses
 * the kingdom (design §5.3, as revised): name, status, a short description and
 * what the child learns there. Nothing here has to be pressed; the island
 * itself is what opens the kingdom. "Close" is a convenience for touch and
 * keyboard users. Non-modal: a labelled region, no focus trap.
 */
export function KingdomPanel({ id, status, headingPx, textPx, compact, morrowMood, handlers, onClose }: KingdomPanelProps) {
  const realm = realmRegistry[id]
  const reduce = useReducedMotion() ?? false

  return (
    <motion.section
      key={id}
      id="atlas-panel"
      role="region"
      aria-labelledby="atlas-panel-heading"
      data-kingdom-panel={id}
      className="flex flex-col gap-space-3 rounded-xl border-2 bg-parchment-pale p-space-4 text-ink-black shadow-lg"
      style={{ borderColor: realm.colorPalette.accent }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      {...handlers}
    >
      <div className="flex items-start gap-space-3">
        <h2
          id="atlas-panel-heading"
          className="min-w-0 flex-1 border-b-2 pb-space-1 font-display leading-tight"
          style={{ fontSize: headingPx, borderColor: realm.colorPalette.accent }}
        >
          {realm.name}
        </h2>
        {compact && <Morrow mood={morrowMood} size={48} className="shrink-0" />}
      </div>
      <p data-panel-status="" className="flex items-center gap-space-2 font-ui font-semibold" style={{ fontSize: textPx }}>
        <StatusGlyph status={status} />
        {STATUS_TEXT[status]}
      </p>
      <p data-panel-description="" className="font-body italic" style={{ fontSize: textPx }}>
        {realm.tagline}
      </p>
      <p data-panel-skills="" className="font-body" style={{ fontSize: textPx }}>
        {/* ink-black, not moon-purple: purple on parchment is under 4.5:1. */}
        <span className="font-ui font-bold">{ATLAS_STRINGS.skillsLabel} </span>
        {KINGDOM_SKILLS[id]}
      </p>
      <div className="flex justify-end" style={compact ? { paddingRight: AUDIO_GUTTER_PX } : undefined}>
        <Button label={ATLAS_STRINGS.close} variant="secondary" onClick={onClose} className={compact ? 'w-[88px] !px-0' : ''} />
      </div>
    </motion.section>
  )
}
