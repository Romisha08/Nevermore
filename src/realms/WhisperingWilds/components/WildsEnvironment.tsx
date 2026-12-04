import { memo } from 'react'

import type { EnvironmentProps } from '@core/realm/types'
import { AmbientParticles } from '@ui/AmbientParticles'
import { StageLayer } from '@ui/StageLayer'
import sky from '@assets/scenes/realms/whispering-wilds/l0-sky.svg'
import vignette from '@assets/scenes/realms/whispering-wilds/l7-vignette.svg'

import { WILDS_INK } from '../content/palette'
import { Curiosities } from './environment/Curiosities'
import { FarForest } from './environment/FarForest'
import { Foreground, Lanterns } from './environment/FramingTrunks'
import { MidLayer } from './environment/GroundLayers'
import { StoneTrail } from './environment/StoneTrail'
import { TreeLayer } from './environment/TreeLayer'
import { ActivityLocation } from './locations/ActivityLocation'
import '../wilds.css'

// The painted layers change only with progress, so they skip the shell's
// frequent re-renders (a pose, a speech line, a camera move).
const Tree = memo(TreeLayer)
const Far = memo(FarForest)
const Mid = memo(MidLayer)
const Trail = memo(StoneTrail)
const Trunks = memo(Lanterns)
const Front = memo(Foreground)
const Location = memo(ActivityLocation)

/**
 * The Whispering Wilds stage (design §5.1): eight depth layers, light, the
 * curiosities and every restoration state. The world comes only from which
 * activities are complete and the level (REQ-R05-05). While an activity is
 * open, its own location fades in over the hub (design §4.3). Decorative
 * throughout: the shell's hotspots are the only controls.
 */
export function WildsEnvironment({ completed, level, focusId, revealing, poke, detail, still }: EnvironmentProps) {
  const full = detail === 'full' && !still
  // A reveal fades in slowly; otherwise the saved state simply shows.
  const fade = revealing ? `opacity ${still ? '0.3s' : '1.4s'} ease-out, transform ${still ? '0.3s' : '1.4s'} ease-out` : 'none'
  const awake = level >= 2
  const fireflies = detail === 'lite' ? 5 : level === 0 && !completed.has('firefly-sequence') ? 6 : 14
  return (
    <div
      data-wilds-env=""
      data-level={level}
      data-completed={[...completed].sort().join(' ')}
      data-awake={String(awake)}
      data-revealing={revealing ?? ''}
      className="absolute inset-0"
    >
      <StageLayer depth={0.02} name="l0-sky" src={sky} />
      <StageLayer depth={0.06} name="l1-tree">
        <Tree
          sway={!still}
          awake={awake}
          carvings={completed.has('ancient-tree-riddles')}
          glints={completed.has('firefly-sequence')}
          falling={level === 3 && full}
          fade={fade}
        />
      </StageLayer>
      <StageLayer depth={0.12} name="l2-treeline">
        <Far awake={awake} fade={fade} />
      </StageLayer>
      <StageLayer depth={0.2} name="l3-mid">
        <Mid animate={full} grove={completed.has('lost-forest-paths')} awake={awake} fade={fade} />
        <Curiosities poke={poke} still={still} />
      </StageLayer>
      {full ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" data-fog="">
          <div className="animate-fog-drift absolute left-[-20%] top-[52%] h-[14%] w-[140%] opacity-30" style={{ background: `linear-gradient(to bottom, transparent, ${WILDS_INK.moon}, transparent)` }} />
          <div className="animate-fog-drift absolute left-[-30%] top-[66%] h-[10%] w-[160%] opacity-20" style={{ background: `linear-gradient(to bottom, transparent, ${WILDS_INK.moon}, transparent)`, animationDelay: '-20s' }} />
        </div>
      ) : null}
      <StageLayer depth={0.3} name="l4-path">
        <Trail lit={completed.has('lost-forest-paths')} animate={full} fade={fade} />
      </StageLayer>
      <StageLayer depth={0.5} name="l5-trunks">
        <Trunks animate={full} awake={awake} />
      </StageLayer>
      <AmbientParticles count={fireflies} context="hub" kind="firefly" color={WILDS_INK.gold} detail={detail} still={still} seed={7} />
      {full ? <AmbientParticles count={6} context="hub" kind="leaf" color={WILDS_INK.teal} detail={detail} still={still} seed={11} area={{ x: 200, y: 80, width: 1200, height: 500 }} /> : null}
      <StageLayer depth={0.8} name="l6-foreground">
        <Front />
      </StageLayer>
      <StageLayer depth={0} name="l7-vignette" src={vignette} />
      {focusId ? <Location id={focusId} detail={detail} still={still} /> : null}
    </div>
  )
}
