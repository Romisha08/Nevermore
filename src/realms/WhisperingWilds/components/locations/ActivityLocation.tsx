import type { ComponentType } from 'react'
import { motion } from 'framer-motion'

import type { DetailLevel } from '@core/realm/types'
import { AmbientParticles } from '@ui/AmbientParticles'

import { WILDS_INK } from '../../content/palette'
import { AncientHollow } from './AncientHollow'
import { FireflyClearing } from './FireflyClearing'
import { MoonlitGlade } from './MoonlitGlade'

const LOCATIONS: Record<string, { Scene: ComponentType; mote: string; kind: 'mote' | 'firefly' }> = {
  'lost-forest-paths': { Scene: MoonlitGlade, mote: WILDS_INK.cyan, kind: 'mote' },
  'firefly-sequence': { Scene: FireflyClearing, mote: WILDS_INK.gold, kind: 'firefly' },
  'ancient-tree-riddles': { Scene: AncientHollow, mote: WILDS_INK.runeGreen, kind: 'mote' },
}

export interface ActivityLocationProps {
  id: string
  detail: DetailLevel
  still: boolean
}

/**
 * The open activity's own place in the forest (design §4.3): each close-up is
 * a distinct location with its own light and scenery, faded in over the hub
 * (0.5 s, or 0.15 s under Still scene). Decorative.
 */
export function ActivityLocation({ id, detail, still }: ActivityLocationProps) {
  const location = LOCATIONS[id] as (typeof LOCATIONS)[string] | undefined
  if (!location) return null
  const { Scene } = location
  return (
    <motion.div
      key={id}
      aria-hidden="true"
      data-activity-location={id}
      // Above the hub's light and play plane, still inside the stage (which is z-base),
      // so the activity frame and board always sit on top of it.
      className="pointer-events-none absolute inset-0 z-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: still ? 0.15 : 0.5, ease: 'easeOut' }}
    >
      <Scene />
      <AmbientParticles count={10} context="activity" kind={location.kind} color={location.mote} detail={detail} still={still} seed={id.length * 13} area={{ x: 120, y: 180, width: 1360, height: 560 }} />
    </motion.div>
  )
}
