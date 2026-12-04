import { memo } from 'react'

import { useProgressStore } from '@core/progress/progressStore'
import type { EnvironmentProps } from '@core/realm/types'
import { AmbientParticles } from '@ui/AmbientParticles'
import { StageLayer } from '@ui/StageLayer'

import { useAtelierSession } from '../characters/atelierSession'
import { HUB_INK as I } from '../content/palette'
import { FloatingIslands, MidDistrict, Observatory, Sky } from './hub/Backdrop'
import { Curiosities } from './hub/Curiosities'
import { Foreground, SideWalls, Vignette } from './hub/Framing'
import { PaperShapes } from './hub/PaperShapes'
import { Workshop } from './hub/Workshop'
import { DEFAULT_COLOUR, atelierWorld, motionBudget, shownCreature, shownInvention } from './hub/world'

// The painted layers change only with progress or motion settings, so they skip the shell's
// frequent re-renders (a pose, a speech line, a camera move).
const SkyArt = memo(Sky)
const Islands = memo(FloatingIslands)
const Dome = memo(Observatory)
const District = memo(MidDistrict)
const Floor = memo(Workshop)
const Walls = memo(SideWalls)
const Front = memo(Foreground)
const Vig = memo(Vignette)

/**
 * The Peculiar Atelier (design §5.5): a high, slightly tilted view over an invention district at
 * night. Sky with airships and floating islands above; the workshop floor below, with the
 * workbench, the creature pod and the shelf of colour bottles. The world comes only from progress
 * (REQ-R05-05), plus the child's own creations from the shelf. Decorative: the shell's buttons
 * are the only controls.
 */
export function AtelierEnvironment({ completed, level, revealing, poke, detail, still }: EnvironmentProps) {
  const world = atelierWorld(completed, level)
  const motion = motionBudget(detail, still)
  const creations = useProgressStore((s) => s.creations)
  const session = useAtelierSession()
  const invention = shownInvention(creations, session)
  const creature = shownCreature(creations)
  const colour = session.lastColour ?? DEFAULT_COLOUR
  const fade = revealing ? `opacity ${still ? '0.3s' : '1.4s'} ease-out` : 'none'
  return (
    <div
      data-atelier-env=""
      data-level={level}
      data-completed={[...completed].sort().join(' ')}
      data-revealing={revealing ?? ''}
      data-still={String(still)}
      className="absolute inset-0"
    >
      <StageLayer depth={0.02} name="l0-sky">
        <SkyArt awake={world.awake} />
      </StageLayer>
      <StageLayer depth={0.06} name="l1-islands">
        <Islands animate={motion.islands} />
      </StageLayer>
      <StageLayer depth={0.12} name="l2-observatory">
        <Dome awake={world.awake} radiant={world.radiant} />
      </StageLayer>
      <StageLayer depth={0.2} name="l3-district">
        <District awake={world.awake} coloured={world.coloured} colour={colour} airships={motion.airships === 0 ? 3 : motion.airships} animate={motion.any} />
      </StageLayer>
      <AmbientParticles count={motion.motes} context="hub" kind="mote" color={I.glow} detail={detail} still={still} seed={61} area={{ x: 260, y: 160, width: 1080, height: 480 }} />
      <StageLayer depth={0.3} name="l4-workshop">
        <Floor world={world} invention={invention} creature={creature} animate={motion.any} fade={fade} />
        <Curiosities poke={poke} still={still} />
      </StageLayer>
      {world.radiant ? <PaperShapes count={motion.full ? 8 : 3} animate={motion.any} /> : null}
      <StageLayer depth={0.5} name="l5-walls">
        <Walls coloured={world.coloured} colour={colour} animate={motion.full} />
      </StageLayer>
      <StageLayer depth={0.8} name="l6-foreground">
        <Front animate={motion.full} />
      </StageLayer>
      <StageLayer depth={0} name="l7-vignette">
        <Vig awake={world.awake} />
      </StageLayer>
    </div>
  )
}
