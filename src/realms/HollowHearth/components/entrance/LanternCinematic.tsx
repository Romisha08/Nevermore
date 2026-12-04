import type { CSSProperties, ReactNode } from 'react'
import { motion } from 'framer-motion'

import { LANTERN_INK as L } from '../../content/palette'
import { DISSOLVE, DISMISS_FADE_S, DOORWAY_LIGHT_AT, FULL_S, STILL_FADE_S, STILL_S } from '../../entrance/entranceTimeline'
import { ArtDefs } from '../art/ArtDefs'
import { ENT } from '../art/artIds'
import { NIGHT_INKS } from '../art/inks'
import { cameraBeat } from './beats'
import { FogLight, LanternBeams, LanternDefs, LanternMotes, LanternPath, LanternPools, LanternRow } from './Lanterns'
import { Fog, Mansion, VillageBackdrop, VillageDetail } from './Village'

/** The 1600×900 artboard, covering the screen the way the hub's stage does, so points line up. */
const ARTBOARD: CSSProperties = {
  width: 'max(100vw, calc(100vh * 16 / 9))',
  height: 'max(100vh, calc(100vw * 9 / 16))',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
}

/** The doorway's light: emerald at the edge, blue at the centre, never white (§3.2). */
const DOORWAY_LIGHT = `radial-gradient(ellipse at 50% 42%, ${L.blueGlow} 0%, ${L.blue} 45%, ${L.emerald} 80%, ${L.teal} 100%)`

function World({ frozen }: { frozen: boolean }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <LanternDefs />
      <VillageDetail frozen={frozen} />
      <Mansion frozen={frozen} />
      <LanternPath frozen={frozen} />
      <LanternPools frozen={frozen} />
      <LanternBeams frozen={frozen} />
      <LanternRow frozen={frozen} />
      {frozen ? null : <LanternMotes />}
    </svg>
  )
}

/** One camera depth layer: the world is 1, the far village pushes less, the near fog a little more. */
function Layer({ depth, frozen, children }: { depth: number; frozen: boolean; children: ReactNode }) {
  const beat = cameraBeat(depth)
  return frozen ? (
    <div className="absolute inset-0">{children}</div>
  ) : (
    <motion.div data-hh-layer={String(depth)} className="absolute inset-0" initial={beat.initial} animate={beat.animate} transition={beat.transition} style={beat.style}>
      {children}
    </motion.div>
  )
}

function Composition({ frozen }: { frozen: boolean }) {
  return (
    <div className="absolute" style={ARTBOARD}>
      <Layer depth={0.6} frozen={frozen}>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <ArtDefs prefix={ENT} inks={NIGHT_INKS} />
          <VillageBackdrop frozen={frozen} />
        </svg>
      </Layer>
      <Layer depth={0.8} frozen={frozen}>
        <Fog layer="far" frozen={frozen} />
      </Layer>
      <Layer depth={1} frozen={frozen}>
        <World frozen={frozen} />
        <Fog layer="mid" frozen={frozen} />
        <FogLight frozen={frozen} />
      </Layer>
      <Layer depth={1.2} frozen={frozen}>
        <Fog layer="near" frozen={frozen} />
      </Layer>
    </div>
  )
}

export interface LanternCinematicProps {
  /** Set when the child dismisses it: the whole picture fades over the 0.4 s hand-over. */
  leaving: boolean
}

/**
 * The full cinematic (entrance spec §5.1): darkness, eight lanterns waking one by one, the winding
 * lane, the fog parting, the village and the mansion, the door opening and its light filling the
 * frame, which then dissolves into the outdoor village street (decision B1). Never an interior.
 */
export function LanternCinematic({ leaving }: LanternCinematicProps) {
  const lightStart = DOORWAY_LIGHT_AT / FULL_S
  return (
    <motion.div
      data-hh-cinematic="moving"
      className="absolute inset-0 overflow-hidden"
      style={{ background: L.navy }}
      initial={{ opacity: 1 }}
      animate={leaving ? { opacity: 0 } : { opacity: [1, 1, 0] }}
      transition={leaving ? { duration: DISMISS_FADE_S, ease: 'easeIn' } : { duration: FULL_S, times: [0, DISSOLVE.start / FULL_S, 1], ease: 'easeInOut' }}
    >
      <Composition frozen={false} />
      <motion.div
        data-hh-light-fill=""
        className="absolute inset-0"
        style={{ background: DOORWAY_LIGHT }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.9, 0.9] }}
        transition={{ duration: FULL_S, times: [0, lightStart, (DOORWAY_LIGHT_AT + 0.6) / FULL_S, 1], ease: 'easeInOut' }}
      />
    </motion.div>
  )
}

/** Still scene: the composed final frame fades up from navy, holds, then fades into the hub. */
export function LanternStill() {
  const holdEnd = 1 - STILL_FADE_S / STILL_S
  return (
    <motion.div
      data-hh-cinematic="still"
      className="absolute inset-0 overflow-hidden"
      style={{ background: L.navy }}
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 0] }}
      transition={{ duration: STILL_S, times: [0, holdEnd, 1], ease: 'easeInOut' }}
    >
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: STILL_FADE_S, ease: 'easeOut' }}>
        <Composition frozen />
      </motion.div>
    </motion.div>
  )
}
