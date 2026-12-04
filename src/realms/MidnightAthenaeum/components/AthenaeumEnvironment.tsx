import { memo } from 'react'

import type { EnvironmentProps } from '@core/realm/types'
import { AmbientParticles } from '@ui/AmbientParticles'
import { StageLayer } from '@ui/StageLayer'
import vignette from '@assets/scenes/realms/midnight-athenaeum/l7-vignette.svg'

import { ATH_INK as I } from '../content/palette'
import { ActivityBooks } from './books/ActivityBooks'
import { AtriumTop, StainedGlass } from './environment/Atrium'
import { Curiosities } from './environment/Curiosities'
import { Floor } from './environment/Floor'
import { ForegroundStacks, NearCases, PageBirds } from './environment/Framing'
import { FarShelves, MidShelves } from './environment/Shelves'
import { ActivityLocation } from './locations/ActivityLocation'
import '../athenaeum.css'

// The painted layers change only with progress, so they skip the shell's
// frequent re-renders (a pose, a speech line, a camera move).
const Glass = memo(StainedGlass)
const Top = memo(AtriumTop)
const Far = memo(FarShelves)
const Mid = memo(MidShelves)
const Ground = memo(Floor)
const Books = memo(ActivityBooks)
const Near = memo(NearCases)
const Front = memo(ForegroundStacks)
const Location = memo(ActivityLocation)

/**
 * The Midnight Athenaeum stage (design §5.2, visual direction update): the
 * inside of a vast round library under a dome, its turquoise sigil glowing
 * over the grand doorway, curved shelves rising on every side in warm
 * candlelight and teal shadow. On the raised dais three magical books float
 * over their pedestals: the only activity choices. The world comes only from
 * progress (REQ-R05-05). Decorative throughout: the shell's buttons are the
 * only controls.
 */
export function AthenaeumEnvironment({ completed, level, focusId, revealing, poke, detail, still }: EnvironmentProps) {
  const full = detail === 'full' && !still
  const fade = revealing ? `opacity ${still ? '0.3s' : '1.4s'} ease-out, transform ${still ? '0.3s' : '1.4s'} ease-out` : 'none'
  const awake = level >= 2
  const letters = completed.has('letter-hunt')
  return (
    <div
      data-athenaeum-env=""
      data-level={level}
      data-completed={[...completed].sort().join(' ')}
      data-awake={String(awake)}
      data-revealing={revealing ?? ''}
      className="absolute inset-0"
    >
      <StageLayer depth={0.02} name="l0-window">
        <Glass lit={awake} fade={fade} />
      </StageLayer>
      <AmbientParticles count={6} context="hub" kind="mote" color={I.sigil} detail={detail} still={still} seed={29} area={{ x: 640, y: 60, width: 320, height: 260 }} />
      <StageLayer depth={0.06} name="l1-atrium">
        <Top animate={full} />
      </StageLayer>
      <StageLayer depth={0.12} name="l2-far-shelves">
        <Far glyphs={awake} doorOpen={letters} animate={full} />
      </StageLayer>
      <StageLayer depth={0.2} name="l3-mid-shelves">
        <Mid refilled={letters} glyphs={awake} animate={full} fade={fade} />
        <Curiosities poke={poke} still={still} />
      </StageLayer>
      {full ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" data-fog="">
          <div className="animate-fog-drift absolute left-[-20%] top-[60%] h-[16%] w-[140%] opacity-25" style={{ background: `linear-gradient(to bottom, transparent, ${I.seaGlass}, transparent)` }} />
          <div className="animate-fog-drift absolute left-[-30%] top-[8%] h-[18%] w-[160%] opacity-15" style={{ background: `linear-gradient(to bottom, transparent, ${I.sigil}, transparent)`, animationDelay: '-24s' }} />
        </div>
      ) : null}
      <StageLayer depth={0.3} name="l4-floor">
        <Ground tidy={letters || awake} creatures={completed.has('words-come-alive')} awake={awake} animate={full} fade={fade} />
        <Books completed={completed} pagesLifted={completed.has('broken-storybook') || awake} awake={awake} detail={detail} still={still} />
      </StageLayer>
      <AmbientParticles count={10} context="hub" kind="mote" color={I.glow} detail={detail} still={still} seed={13} area={{ x: 260, y: 160, width: 1080, height: 520 }} />
      {level === 3 ? (
        <StageLayer depth={0.25} name="page-birds">
          <PageBirds animate={full} />
        </StageLayer>
      ) : null}
      <StageLayer depth={0.5} name="l5-near-cases">
        <Near />
      </StageLayer>
      <StageLayer depth={0.8} name="l6-foreground">
        <Front />
      </StageLayer>
      <StageLayer depth={0} name="l7-vignette" src={vignette} />
      {focusId ? <Location id={focusId} detail={detail} still={still} /> : null}
    </div>
  )
}
