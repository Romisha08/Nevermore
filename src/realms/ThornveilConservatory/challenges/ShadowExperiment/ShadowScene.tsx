import { THORNVEIL_INK as I } from '../../content/palette'
import { SCENE_CLASS } from '../board'
import { LAMP_NOTCHES, RAIL_STOPS, shadowOf } from './rules'
import type { ShadowObject, ShadowState } from './rules'

// The Curious Plant Laboratory close-up (design §6.12): the brass lamp on its three-notch stand,
// the rail with five stops, the object on its holder and the linen wall, with the live shadow and
// the dotted target outline. Decorative (the buttons carry the words). The outline is dotted, a
// shape cue rather than colour alone. Softness is drawn as a faint wider copy, not a filter.

/** Each object's silhouette in a box from -10 to 10. */
const SILHOUETTE: Readonly<Record<ShadowObject, string>> = {
  star: 'M0 -10 L2.9 -3.1 L9.5 -3.1 L4.2 1.2 L6.2 8.1 L0 4 L-6.2 8.1 L-4.2 1.2 L-9.5 -3.1 L-2.9 -3.1 Z',
  tree: 'M0 -10 L7 0 H3 L8 6 H1.5 V10 H-1.5 V6 H-8 L-3 0 H-7 Z',
  bird: 'M-9 1 C-6 -5 0 -6 3 -3 L9 -6 L6 0 C6 5 0 7 -4 5 L-9 6 L-6 2 Z',
  teapot: 'M-6 -2 C-6 -7 6 -7 6 -2 L10 -5 L8 2 C8 7 -8 7 -8 2 L-10 -1 L-7 -1 Z M-2 -7 H2 V-9 H-2 Z',
  hat: 'M-10 6 H10 V8 H-10 Z M-6 6 V-4 C-6 -8 6 -8 6 -4 V6 Z',
}

const LAMP_X = 90
const RAIL = { x0: 160, x1: 560, y: 240 }
const WALL = { x: 620, y: 30, w: 160, h: 240 }
const stopX = (stop: number) => RAIL.x0 + (stop / (RAIL_STOPS - 1)) * (RAIL.x1 - RAIL.x0)
const lampY = (lamp: number) => 220 - lamp * 60
/** Where the shadow sits on the wall: a higher lamp throws it lower. */
const shadowY = (lamp: number) => WALL.y + WALL.h / 2 + (lamp - 1) * 24

function ShadowShape({ state, kind }: { state: ShadowState; kind: 'live' | 'target' | 'matched' }) {
  const sh = shadowOf(state)
  // The biggest shadow (next to the lamp, scale 6) is 150 units wide, inside the 160-unit linen.
  const size = sh.scale * 1.25
  const cx = WALL.x + WALL.w / 2
  const cy = shadowY(state.lamp)
  const t = `translate(${String(cx)} ${String(cy)}) skewX(${String(-sh.lean)}) scale(${String(size)} ${String(size * sh.stretch)}) rotate(${String(sh.turn * 90)})`
  if (kind === 'live')
    return (
      <g data-shadow="" data-scale={sh.scale.toFixed(2)} data-stretch={sh.stretch} data-lean={sh.lean}>
        <path d={SILHOUETTE[state.object]} transform={`${t} scale(${String(1 + sh.softness * 0.05)})`} fill={I.night} opacity="0.25" />
        <path d={SILHOUETTE[state.object]} transform={t} fill={I.night} opacity="0.75" />
      </g>
    )
  return (
    <path
      data-target-outline={kind}
      d={SILHOUETTE[state.object]}
      transform={t}
      fill={kind === 'matched' ? I.glow : 'none'}
      fillOpacity={kind === 'matched' ? 0.55 : 0}
      stroke={I.gold}
      strokeWidth={2.4 / size}
      strokeDasharray={kind === 'matched' ? undefined : `${String(1.2)} ${String(1)}`}
    />
  )
}

export interface ShadowSceneProps {
  state: ShadowState
  target: ShadowState
  matched: boolean
  /** Tier 3: the target sits on a flower painted on the linen. */
  flower: boolean
  /** Hint step 3: a ghost of the object at the right spot. */
  ghost: boolean
  still: boolean
}

function ObjectOnRail({ state, ghost = false }: { state: ShadowState; ghost?: boolean }) {
  return (
    <g data-object-on-rail={ghost ? 'ghost' : state.object} data-stop={state.stop} opacity={ghost ? 0.4 : 1}>
      <path d={`M${String(stopX(state.stop))} ${String(RAIL.y)} V${String(RAIL.y - 36)}`} stroke={I.gold} strokeWidth="3" />
      <path d={SILHOUETTE[state.object]} transform={`translate(${String(stopX(state.stop))} ${String(RAIL.y - 56)}) scale(2) rotate(${String(state.turn * 90)})`} fill={ghost ? 'none' : I.lavender} stroke={ghost ? I.moon : I.tealDeep} strokeWidth={ghost ? 1 : 0.6} strokeDasharray={ghost ? '1.5 1' : undefined} />
    </g>
  )
}

export function ShadowScene({ state, target, matched, flower, ghost, still }: ShadowSceneProps) {
  return (
    <svg viewBox="0 0 800 300" aria-hidden="true" className={SCENE_CLASS} data-shadow-scene="">
      {/* The laboratory: iron-framed glass behind, a workbench in front */}
      <rect width="800" height="300" fill={I.forestDeep} />
      <g stroke={I.gold} strokeOpacity="0.35" strokeWidth="2">
        {[120, 240, 360, 480].map((x) => (
          <path key={`m-${String(x)}`} d={`M${String(x)} 0 V200`} />
        ))}
        <path d="M0 100 H600" />
      </g>
      <rect x="0" y="0" width="600" height="200" fill={I.teal} opacity="0.12" />
      <rect x="0" y="254" width="800" height="46" fill={I.barkLight} stroke={I.bark} strokeWidth="3" />
      {/* Specimen jars on the bench */}
      {[30, 600, 790].map((x) => (
        <rect key={`jar-${String(x)}`} x={x - 14} y="226" width="22" height="28" rx="4" fill={I.turquoise} fillOpacity="0.3" stroke={I.moon} strokeOpacity="0.6" />
      ))}
      {/* The brass lamp on its stand, with three notches */}
      <path d={`M${String(LAMP_X)} 254 V80`} stroke={I.gold} strokeWidth="5" />
      {Array.from({ length: LAMP_NOTCHES }, (_, n) => (
        <path key={`notch-${String(n)}`} d={`M${String(LAMP_X - 10)} ${String(lampY(n))} H${String(LAMP_X + 10)}`} stroke={I.amberLight} strokeWidth={state.lamp === n ? 4 : 2} data-notch={n} />
      ))}
      <g data-lamp={state.lamp} style={{ transform: `translateY(${String(lampY(state.lamp) - lampY(1))}px)`, transition: still ? 'none' : 'transform 0.3s ease-out' }}>
        <circle cx={LAMP_X + 22} cy={lampY(1)} r="34" fill={I.glow} opacity="0.25" />
        <path d={`M${String(LAMP_X)} ${String(lampY(1) - 12)} L${String(LAMP_X + 30)} ${String(lampY(1) - 20)} L${String(LAMP_X + 34)} ${String(lampY(1) + 18)} L${String(LAMP_X)} ${String(lampY(1) + 12)} Z`} fill={I.gold} stroke={I.iron} strokeWidth="2" />
        <circle cx={LAMP_X + 30} cy={lampY(1)} r="7" fill={I.amberLight} />
      </g>
      {/* The rail and its five stops */}
      <path d={`M${String(RAIL.x0 - 20)} ${String(RAIL.y)} H${String(RAIL.x1 + 20)}`} stroke={I.iron} strokeWidth="6" strokeLinecap="round" />
      {Array.from({ length: RAIL_STOPS }, (_, k) => (
        <circle key={`stop-${String(k)}`} cx={stopX(k)} cy={RAIL.y} r={state.stop === k ? 8 : 5} fill={state.stop === k ? I.amberLight : I.ironEdge} data-rail-stop={k} />
      ))}
      {ghost ? <ObjectOnRail state={target} ghost /> : null}
      <ObjectOnRail state={state} />
      {/* The linen wall, the target outline and the live shadow */}
      <defs>
        <clipPath id="tv-linen-clip">
          <rect x={WALL.x} y={WALL.y} width={WALL.w} height={WALL.h} rx="6" />
        </clipPath>
      </defs>
      <rect x={WALL.x} y={WALL.y} width={WALL.w} height={WALL.h} rx="6" fill={I.moon} stroke={I.stone} strokeWidth="3" data-linen="" />
      <g clipPath="url(#tv-linen-clip)">
      {flower ? (
        <g data-wall-flower="" opacity="0.5">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={`fp-${String(a)}`} cx={WALL.x + WALL.w / 2} cy={shadowY(target.lamp) - 16} rx="9" ry="16" fill={I.rose} transform={`rotate(${String(a)} ${String(WALL.x + WALL.w / 2)} ${String(shadowY(target.lamp))})`} />
          ))}
        </g>
      ) : null}
      <ShadowShape state={state} kind="live" />
      <ShadowShape state={target} kind={matched ? 'matched' : 'target'} />
      </g>
    </svg>
  )
}
