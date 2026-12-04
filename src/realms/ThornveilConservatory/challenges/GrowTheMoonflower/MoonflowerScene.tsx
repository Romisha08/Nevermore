import { motion } from 'framer-motion'

import { THORNVEIL_INK as I } from '../../content/palette'
import type { SoilId } from '../../content/science'
import { SCENE_CLASS } from '../board'
import { beamLanding } from './rules'
import type { GrowthState } from './rules'

// The Ancient Seed Vault close-up (design §6.10 "3D elements"): a bed in cutaway inside the vault's
// root arch, the moonflower in five growth states with its roots visible, a moon window, the moon
// mirror and its beam, and droplets that fall for 3 s. Decorative: the board's buttons carry the
// words. Transform and opacity only; nothing moves under Still.

const BED = { x: 200, y: 262, w: 400, h: 120 }
const PLANT_X = 400

const SOIL_LOOK: Readonly<Record<SoilId, { top: string; grain: string }>> = {
  'rich-soil': { top: I.bark, grain: I.barkLight },
  sand: { top: I.gold, grain: I.glow },
  pebbles: { top: I.stoneDark, grain: I.stoneLight },
  'wet-mud': { top: I.barkLight, grain: I.water },
  'dry-clay': { top: I.barkLight, grain: I.gold },
  gravel: { top: I.stone, grain: I.stoneLight },
}

export interface MoonflowerSceneProps {
  state: GrowthState
  /** The ground in the bed, or null while the bed is still empty. */
  soil: SoilId | null
  /** A ground that does not suit is shown briefly: wandering roots and a small "hmm". */
  unhappy: boolean
  /** The leaves droop a little after a "not yet" and recover (no plant ever dies). */
  droop: boolean
  /** Round 3: the mirror's step, or null when the mirror is not used. */
  mirror: number | null
  beamOn: boolean
  /** Degrees the plant leans toward the light. */
  lean: number
  /** Changes on every watering, so the droplets fall again. */
  waterKey: number
  /** Hint step 3: a ghost beam shows where the light should go. */
  ghostMirror: number | null
  still: boolean
}

function Leaf({ x, y, a, s, fill }: { x: number; y: number; a: number; s: number; fill: string }) {
  return <path d={`M0 0 C${String(s * 0.3)} ${String(-s * 0.4)} ${String(s * 0.75)} ${String(-s * 0.35)} ${String(s)} 0 C${String(s * 0.7)} ${String(s * 0.3)} ${String(s * 0.3)} ${String(s * 0.3)} 0 0 Z`} fill={fill} stroke={I.tealDeep} strokeWidth="1.2" transform={`translate(${String(x)} ${String(y)}) rotate(${String(a)})`} />
}

/** The moonflower at one of its five states, rooted at the bed's surface. */
function Plant({ state, droop, lean, still }: { state: GrowthState; droop: boolean; lean: number; still: boolean }) {
  const stem = [0, 26, 60, 108, 132][state]
  const top = BED.y - stem
  const sag = droop ? 18 : 0
  return (
    <g data-plant-state={state} data-droop={String(droop)} style={{ transformBox: 'view-box', transformOrigin: `${String(PLANT_X)}px ${String(BED.y)}px`, transform: `rotate(${String(lean)}deg)`, transition: still ? 'none' : 'transform 0.6s ease-in-out' }}>
      {state === 0 ? <ellipse cx={PLANT_X} cy={BED.y - 4} rx="11" ry="8" fill={I.budGreen} stroke={I.gold} strokeWidth="1.5" /> : null}
      {state >= 1 ? <path d={`M${String(PLANT_X)} ${String(BED.y)} C${String(PLANT_X - 6)} ${String(BED.y - stem * 0.4)} ${String(PLANT_X + 6)} ${String(BED.y - stem * 0.7)} ${String(PLANT_X)} ${String(top)}`} fill="none" stroke={I.emerald} strokeWidth={state >= 3 ? 6 : 4} strokeLinecap="round" /> : null}
      {state === 1 ? (
        <>
          <Leaf x={PLANT_X} y={top + 2} a={-150 + sag} s={16} fill={I.mossLight} />
          <Leaf x={PLANT_X} y={top + 2} a={-30 - sag} s={16} fill={I.mossLight} />
        </>
      ) : null}
      {state >= 2 ? (
        <>
          <Leaf x={PLANT_X} y={BED.y - stem * 0.45} a={-160 + sag} s={state >= 3 ? 40 : 32} fill={I.emerald} />
          <Leaf x={PLANT_X} y={BED.y - stem * 0.55} a={-20 - sag} s={state >= 3 ? 40 : 32} fill={I.emerald} />
        </>
      ) : null}
      {state >= 3 ? (
        <>
          <Leaf x={PLANT_X} y={BED.y - stem * 0.78} a={-150 + sag} s={30} fill={I.mossLight} />
          <Leaf x={PLANT_X} y={BED.y - stem * 0.82} a={-30 - sag} s={30} fill={I.mossLight} />
        </>
      ) : null}
      {state === 4 ? (
        <g>
          <circle cx={PLANT_X} cy={top - 10} r="26" fill={I.glow} opacity="0.25" />
          <path d={`M${String(PLANT_X)} ${String(top + 4)} C${String(PLANT_X - 16)} ${String(top - 10)} ${String(PLANT_X - 8)} ${String(top - 30)} ${String(PLANT_X)} ${String(top - 34)} C${String(PLANT_X + 8)} ${String(top - 30)} ${String(PLANT_X + 16)} ${String(top - 10)} ${String(PLANT_X)} ${String(top + 4)} Z`} fill={I.lavender} stroke={I.gold} strokeWidth="1.5" />
          <path d={`M${String(PLANT_X)} ${String(top)} V${String(top - 28)}`} stroke={I.glow} strokeWidth="1.5" opacity="0.8" />
        </g>
      ) : null}
    </g>
  )
}

/** Roots in the cutaway: longer as the plant grows; wandering sideways in a ground that does not suit. */
function Roots({ state, unhappy }: { state: GrowthState; unhappy: boolean }) {
  if (unhappy)
    return (
      <g data-roots="wandering">
        <path d={`M${String(PLANT_X)} ${String(BED.y)} C${String(PLANT_X - 30)} ${String(BED.y + 10)} ${String(PLANT_X - 60)} ${String(BED.y + 4)} ${String(PLANT_X - 90)} ${String(BED.y + 14)} M${String(PLANT_X)} ${String(BED.y)} C${String(PLANT_X + 30)} ${String(BED.y + 8)} ${String(PLANT_X + 54)} ${String(BED.y + 2)} ${String(PLANT_X + 84)} ${String(BED.y + 12)}`} fill="none" stroke={I.budGreen} strokeWidth="2.5" strokeLinecap="round" />
        <g transform={`translate(${String(PLANT_X + 40)} ${String(BED.y - 60)})`}>
          <ellipse rx="26" ry="18" fill={I.night} stroke={I.gold} strokeWidth="2" />
          <circle cx="-10" cy="0" r="3" fill={I.amberLight} />
          <circle cx="0" cy="0" r="3" fill={I.amberLight} />
          <circle cx="10" cy="0" r="3" fill={I.amberLight} />
          <circle cx="-22" cy="20" r="4" fill={I.night} stroke={I.gold} strokeWidth="1.5" />
        </g>
      </g>
    )
  if (state === 0) return null
  const depth = [0, 30, 55, 80, 100][state]
  return (
    <g data-roots="growing" fill="none" stroke={I.budGreen} strokeWidth="2.5" strokeLinecap="round" opacity="0.9">
      <path d={`M${String(PLANT_X)} ${String(BED.y)} C${String(PLANT_X - 4)} ${String(BED.y + depth * 0.4)} ${String(PLANT_X + 6)} ${String(BED.y + depth * 0.7)} ${String(PLANT_X)} ${String(BED.y + depth)}`} />
      {state >= 2 ? <path d={`M${String(PLANT_X)} ${String(BED.y + depth * 0.3)} C${String(PLANT_X - 20)} ${String(BED.y + depth * 0.5)} ${String(PLANT_X - 34)} ${String(BED.y + depth * 0.7)} ${String(PLANT_X - 40)} ${String(BED.y + depth * 0.9)}`} /> : null}
      {state >= 2 ? <path d={`M${String(PLANT_X)} ${String(BED.y + depth * 0.35)} C${String(PLANT_X + 22)} ${String(BED.y + depth * 0.55)} ${String(PLANT_X + 30)} ${String(BED.y + depth * 0.75)} ${String(PLANT_X + 44)} ${String(BED.y + depth * 0.85)}`} /> : null}
    </g>
  )
}

/** Droplets falling from the can for 3 s (design §6.10); a still frame under Still. */
function Droplets({ waterKey, still }: { waterKey: number; still: boolean }) {
  if (waterKey === 0) return null
  return (
    <g key={`drops-${String(waterKey)}`} data-droplets="">
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <motion.ellipse
          key={`d-${String(k)}`}
          cx={PLANT_X + 20 + k * 9}
          cy={150 + (k % 2) * 10}
          rx="3"
          ry="5"
          fill={I.turquoise}
          initial={{ y: 0, opacity: still ? 0.8 : 1 }}
          animate={still ? { y: 40, opacity: 0.8 } : { y: [0, 100], opacity: [1, 1, 0] }}
          transition={{ duration: still ? 0 : 3, delay: still ? 0 : k * 0.12, ease: 'easeIn' }}
        />
      ))}
    </g>
  )
}

export function MoonflowerScene({ state, soil, unhappy, droop, mirror, beamOn, lean, waterKey, ghostMirror, still }: MoonflowerSceneProps) {
  const look = soil ? SOIL_LOOK[soil] : null
  const landing = (step: number) => BED.x + beamLanding(step) * BED.w
  return (
    <svg viewBox="0 0 800 420" aria-hidden="true" className={SCENE_CLASS} data-moonflower-scene="" data-soil={soil ?? ''}>
      <defs>
        <radialGradient id="tv-mf-chamber" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor={I.budGreen} stopOpacity="0.35" />
          <stop offset="0.6" stopColor={I.emerald} stopOpacity="0.15" />
          <stop offset="1" stopColor={I.forestDeep} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tv-mf-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.moon} stopOpacity="0.7" />
          <stop offset="1" stopColor={I.moon} stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {/* The vault's inner wall: bark, root arches, and the seed chamber's green glow */}
      <rect width="800" height="420" fill={I.forestDeep} />
      <ellipse cx="400" cy="250" rx="360" ry="220" fill="url(#tv-mf-chamber)" />
      <path d="M0 420 V120 C60 40 160 10 260 20 C200 60 150 140 140 420 Z" fill={I.bark} stroke={I.barkLight} strokeWidth="3" />
      <path d="M800 420 V120 C740 40 640 10 540 20 C600 60 650 140 660 420 Z" fill={I.bark} stroke={I.barkLight} strokeWidth="3" />
      <path d="M140 420 C150 260 200 120 300 60 M660 420 C650 260 600 120 500 60" fill="none" stroke={I.barkLight} strokeWidth="10" strokeLinecap="round" opacity="0.7" />
      <path d="M40 300 C80 280 100 240 120 200 M760 300 C720 280 700 240 680 200" fill="none" stroke={I.budGreen} strokeWidth="2" opacity="0.5" />
      {/* The moon window */}
      <circle cx="140" cy="80" r="44" fill={I.skyMid} stroke={I.gold} strokeWidth="3" />
      <circle cx="150" cy="74" r="20" fill={I.moon} />
      {/* Round 3: the beam from the window to the mirror, then onto the bed */}
      {mirror !== null ? (
        <g data-mirror-step={mirror} data-beam-on={String(beamOn)}>
          <path d="M160 86 L628 96" stroke="url(#tv-mf-beam)" strokeWidth="10" strokeLinecap="round" opacity="0.6" />
          {ghostMirror !== null ? <path d={`M640 104 L${String(landing(ghostMirror))} ${String(BED.y - 70)}`} stroke={I.moon} strokeWidth="10" strokeDasharray="6 8" opacity="0.4" data-ghost-beam="" /> : null}
          <path d={`M640 104 L${String(landing(mirror))} ${String(BED.y - (beamOn ? 70 : 10))}`} stroke="url(#tv-mf-beam)" strokeWidth={beamOn ? 22 : 14} strokeLinecap="round" />
          <g style={{ transformBox: 'view-box', transformOrigin: '640px 104px', transform: `rotate(${String((mirror - 2) * 10)}deg)`, transition: still ? 'none' : 'transform 0.3s ease-out' }}>
            <ellipse cx="640" cy="104" rx="26" ry="10" fill={I.moon} stroke={I.gold} strokeWidth="3" />
          </g>
          <path d="M640 114 V150 M624 150 H656" stroke={I.gold} strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : null}
      {/* The bed in cutaway, its ground and the plant */}
      <rect x={BED.x - 8} y={BED.y - 4} width={BED.w + 16} height={BED.h + 12} rx="10" fill={I.stoneDark} stroke={I.stone} strokeWidth="3" />
      <rect x={BED.x} y={BED.y} width={BED.w} height={BED.h} rx="6" fill={look ? look.top : I.night} opacity={look ? 1 : 0.85} data-bed="" />
      {look
        ? Array.from({ length: 22 }, (_, k) => <circle key={`g-${String(k)}`} cx={BED.x + 14 + ((k * 37) % (BED.w - 28))} cy={BED.y + 14 + ((k * 23) % (BED.h - 24))} r={soil === 'pebbles' || soil === 'gravel' ? 5 + (k % 3) * 2 : 2} fill={look.grain} opacity="0.7" />)
        : null}
      {soil === 'wet-mud' ? <rect x={BED.x} y={BED.y} width={BED.w} height="10" fill={I.turquoise} opacity="0.35" /> : null}
      <Roots state={state} unhappy={unhappy} />
      <Plant state={state} droop={droop} lean={lean} still={still} />
      {/* The keeper's lantern-shaped watering can, when it is watering time */}
      {waterKey > 0 || state === 1 ? (
        <g transform="translate(470 110)">
          <path d="M0 30 H44 V8 C44 0 0 0 0 8 Z" fill={I.gold} stroke={I.iron} strokeWidth="2" />
          <path d="M44 14 L70 0" stroke={I.gold} strokeWidth="5" strokeLinecap="round" />
          <circle cx="22" cy="18" r="6" fill={I.amberLight} />
        </g>
      ) : null}
      <Droplets waterKey={waterKey} still={still} />
    </svg>
  )
}
