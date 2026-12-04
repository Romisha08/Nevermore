import { memo } from 'react'

import type { EnvironmentProps } from '@core/realm/types'
import { AmbientParticles } from '@ui/AmbientParticles'
import { StageLayer } from '@ui/StageLayer'

import { HEARTH_INK as I } from '../content/palette'
import { ArrivalWash } from './environment/ArrivalWash'
import { FarHouses, MansionOnHill, Sky } from './environment/Backdrop'
import { Curiosities } from './environment/Curiosities'
import { Square } from './environment/Square'
import { FogBand, Foreground, NearHouses, StreetLevel, Vignette } from './environment/Street'
import { hearthWorld, motionBudget } from './environment/world'

// The painted layers change only with progress or motion settings, so they skip the shell's
// frequent re-renders (a pose, a speech line, a camera move).
const SkyArt = memo(Sky)
const Hill = memo(MansionOnHill)
const Far = memo(FarHouses)
const Plaza = memo(Square)
const Front = memo(Foreground)
const Edge = memo(Vignette)

/**
 * The Hollow Hearth village (design §5.6): an eye-level view down a hand-laid cobbled street at
 * dusk, tall crooked houses leaning in on both sides, the square with its ornate fountain, and the
 * great mansion on its low hill. Fog lies in bands between the layers. The world comes only from
 * progress (REQ-R05-05), so a returning child always sees their own restoration. Under the entrance
 * the whole street is tinted by the arrival wash (entrance spec §5.3). Decorative throughout.
 */
export function HearthEnvironment({ completed, level, revealing, poke, detail, still }: EnvironmentProps) {
  const world = hearthWorld(completed, level)
  const motion = motionBudget(detail, still)
  const fade = revealing ? `opacity ${still ? '0.3s' : '1.4s'} ease-out` : 'none'
  return (
    <div data-hh-env="" data-level={level} data-completed={[...completed].sort().join(' ')} data-revealing={revealing ?? ''} data-still={String(still)} className="absolute inset-0">
      <StageLayer depth={0.02} name="l0-sky">
        <SkyArt />
      </StageLayer>
      <StageLayer depth={0.06} name="l1-mansion">
        <Hill world={world} />
      </StageLayer>
      <FogBand y={330} h={120} opacity={0.18} drift={motion.full} />
      <StageLayer depth={0.12} name="l2-far-houses">
        <Far smoke={motion.smoke} />
      </StageLayer>
      <FogBand y={520} h={90} opacity={world.radiant ? 0.06 : 0.14} drift={motion.full} />
      <StageLayer depth={0.2} name="l3-square">
        <Plaza world={world} animate={motion.any} still={still} fade={fade} />
      </StageLayer>
      <AmbientParticles count={motion.motes} context="hub" kind="mote" color={I.glow} detail={detail} still={still} seed={71} area={{ x: 600, y: 480, width: 400, height: 200 }} />
      <StageLayer depth={0.3} name="l4-street">
        <StreetLevel world={world} motion={motion} still={still} />
        <Curiosities poke={poke} still={still} />
      </StageLayer>
      <StageLayer depth={0.5} name="l5-near-houses">
        <NearHouses world={world} breathing={motion.breathingWindows} poke={poke} still={still} />
      </StageLayer>
      <StageLayer depth={0.8} name="l6-foreground">
        <Front />
      </StageLayer>
      <StageLayer depth={0} name="l7-vignette">
        <Edge />
        <ArrivalWash />
      </StageLayer>
    </div>
  )
}
