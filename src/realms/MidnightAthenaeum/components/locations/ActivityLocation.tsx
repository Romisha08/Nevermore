import type { ComponentType } from 'react'
import { motion } from 'framer-motion'

import type { DetailLevel } from '@core/realm/types'
import { AmbientParticles } from '@ui/AmbientParticles'

import { ATH_INK as I } from '../../content/palette'
import { GlassGallery } from './GlassGallery'
import { LecternAlcove } from './LecternAlcove'
import { StoryDais } from './StoryDais'

const LOCATIONS: Record<string, { Scene: ComponentType<{ animate: boolean }>; mote: string }> = {
  'letter-hunt': { Scene: LecternAlcove, mote: I.amberLight },
  'words-come-alive': { Scene: GlassGallery, mote: I.seaGlass },
  'broken-storybook': { Scene: StoryDais, mote: I.rose },
}

export interface ActivityLocationProps {
  id: string
  detail: DetailLevel
  still: boolean
}

/**
 * The open activity's own room in the library (design §4.3): each close-up is
 * a distinct place with its own light, colours and furniture, faded in over
 * the hub (0.5 s, or 0.15 s under Still scene). Decorative.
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
      className="pointer-events-none absolute inset-0 z-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: still ? 0.15 : 0.5, ease: 'easeOut' }}
    >
      <Scene animate={detail === 'full' && !still} />
      <AmbientParticles count={10} context="activity" kind="mote" color={location.mote} detail={detail} still={still} seed={id.length * 17} area={{ x: 120, y: 200, width: 1360, height: 540 }} />
    </motion.div>
  )
}
