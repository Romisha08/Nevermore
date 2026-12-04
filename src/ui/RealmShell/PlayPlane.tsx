import type { CSSProperties, Ref } from 'react'

import { PARALLAX_MAX_PX } from '@core/realm/hooks/useStageParallax'
import type { CharacterPose, DetailLevel, RealmSceneSpec, StagePoint } from '@core/realm/types'
import { Hotspot } from '@ui/Hotspot'
import type { HotspotState } from '@ui/Hotspot'
import { artPosition } from '@ui/ParallaxStage'

/** The play plane's depth (design §4.1, L4). */
export const PLAY_DEPTH = 0.3

export interface PlayPlaneProps {
  spec: RealmSceneSpec
  stateOf: (activityId: string) => HotspotState
  attention: ReadonlySet<string>
  outline: string
  pose: CharacterPose
  look: StagePoint | null
  detail: DetailLevel
  still: boolean
  blocked: boolean
  characterRef: Ref<HTMLButtonElement>
  onOpen: (id: string, from: HTMLElement) => void
  onCharacter: () => void
  onCuriosity: (id: string) => void
}

/**
 * The L4 play plane: activity hotspots, the character and the curiosities,
 * moving with the play plane's parallax. Everything here is a real button;
 * `inert` while an activity, the entry or the finale has the stage.
 */
export function PlayPlane(props: PlayPlaneProps) {
  const { spec, stateOf, attention, outline, pose, look, detail, still, blocked, characterRef, onOpen, onCharacter, onCuriosity } = props
  const shift = PARALLAX_MAX_PX * PLAY_DEPTH
  const style = {
    transform: `translate3d(calc(var(--px, 0) * ${String(-shift)}px), calc(var(--py, 0) * ${String(-shift * 0.6)}px), 0)`,
  } as CSSProperties
  const { Character } = spec
  return (
    <div data-play-plane="" inert={blocked} className="absolute inset-0" style={style}>
      <div aria-hidden="true" className="pointer-events-none absolute -translate-x-1/2 -translate-y-full" style={{ ...artPosition(spec.characterAt.x, spec.characterAt.y), width: '12%', aspectRatio: '1' }}>
        <Character pose={pose} look={look} still={still} detail={detail} />
      </div>
      {spec.activities.map((a) => (
        <Hotspot
          key={a.id}
          id={a.id}
          label={a.hotspot.label}
          x={a.hotspot.x}
          y={a.hotspot.y}
          diameter={a.hotspot.diameter}
          kind="activity"
          state={stateOf(a.id)}
          attention={attention.has(a.id)}
          still={still}
          outline={outline}
          onActivate={() => {
            onOpen(a.id, document.querySelector<HTMLElement>(`[data-hotspot="${a.id}"]`) ?? document.body)
          }}
        />
      ))}
      <Hotspot
        ref={characterRef}
        id="character"
        label={`${spec.characterName}. Hear it again`}
        x={spec.characterAt.x}
        y={spec.characterAt.y - 70}
        kind="character"
        still={still}
        outline={outline}
        onActivate={onCharacter}
      />
      {spec.discoverables.map((d) => (
        <Hotspot
          key={d.id}
          id={d.id}
          label={d.label}
          x={d.x}
          y={d.y}
          kind="curiosity"
          still={still}
          outline={outline}
          onActivate={() => {
            onCuriosity(d.id)
          }}
        />
      ))}
    </div>
  )
}
