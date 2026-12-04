import { memo } from 'react'

import type { EnvironmentProps } from '@core/realm/types'
import { AmbientParticles } from '@ui/AmbientParticles'
import { StageLayer } from '@ui/StageLayer'

import { THORNVEIL_INK as I } from '../content/palette'
import { Butterflies, Fog, PondFireflies } from './environment/Atmosphere'
import { Conservatory, FarForest, Sky } from './environment/Backdrop'
import { Curiosities } from './environment/Curiosities'
import { Destinations } from './environment/Destinations'
import { Foreground, FramingTrees, Vignette } from './environment/Framing'
import { MidGarden, StoneGarden } from './environment/Garden'
import { motionBudget, thornveilWorld } from './environment/world'

// The painted layers change only with progress or motion settings, so they skip the shell's
// frequent re-renders (a pose, a speech line, a camera move).
const SkyArt = memo(Sky)
const Far = memo(FarForest)
const Hall = memo(Conservatory)
const Stone = memo(StoneGarden)
const Mid = memo(MidGarden)
const Places = memo(Destinations)
const Trees = memo(FramingTrees)
const Front = memo(Foreground)

/**
 * The Thornveil Conservatory garden (design §5.4, owner's visual direction of 1 December 2026):
 * a moonlit, overgrown botanical garden before a great Victorian glasshouse. Three destinations
 * are built into it: the Whispering Pond (left), the Curious Plant Laboratory (right) and the
 * Ancient Seed Vault (front centre). The world comes only from progress (REQ-R05-05). Decorative
 * throughout: the shell's buttons are the only controls.
 */
export function ThornveilEnvironment({ completed, level, revealing, poke, detail, still }: EnvironmentProps) {
  const world = thornveilWorld(completed, level)
  const motion = motionBudget(detail, still)
  const fade = revealing ? `opacity ${still ? '0.3s' : '1.4s'} ease-out` : 'none'
  return (
    <div
      data-thornveil-env=""
      data-level={level}
      data-completed={[...completed].sort().join(' ')}
      data-revealing={revealing ?? ''}
      data-still={String(still)}
      className="absolute inset-0"
    >
      <StageLayer depth={0.02} name="l0-sky">
        <SkyArt awake={world.awake} />
      </StageLayer>
      <StageLayer depth={0.06} name="l1-conservatory">
        <Far />
        <Hall awake={world.awake} glow />
      </StageLayer>
      <StageLayer depth={0.12} name="l2-stone-garden">
        <Stone awake={world.awake} />
      </StageLayer>
      {motion.full && !world.radiant ? <Fog thin={world.awake} /> : null}
      <StageLayer depth={0.2} name="l3-mid-garden">
        <Mid animate={motion.full} awake={world.awake} />
      </StageLayer>
      <AmbientParticles count={motion.motes} context="hub" kind="mote" color={I.glow} detail={detail} still={still} seed={53} area={{ x: 260, y: 140, width: 1080, height: 520 }} />
      <StageLayer depth={0.3} name="l4-destinations">
        <Places world={world} animate={motion.any} fade={fade} />
        <Curiosities poke={poke} still={still} />
      </StageLayer>
      {world.radiant ? <PondFireflies count={motion.fireflies} /> : null}
      <Butterflies count={motion.butterflies} />
      <StageLayer depth={0.5} name="l5-framing">
        <Trees animate={motion.full} />
      </StageLayer>
      <StageLayer depth={0.8} name="l6-foreground">
        <Front animate={motion.full} />
      </StageLayer>
      <StageLayer depth={0} name="l7-vignette">
        <Vignette />
      </StageLayer>
    </div>
  )
}
