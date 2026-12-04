import { motion } from 'framer-motion'

import { LANTERN_INK as L, lanternColours } from '../../content/palette'
import {
  DISTANT_WINDOWS,
  DISTANT_WINDOW_LEVEL,
  DOOR_OPEN,
  FOG_LAYERS,
  FOG_PART_S,
  FOG_THIN,
  GATES_AT,
  MANSION_AT,
  MIN_FAINT_RAMP_S,
  MIN_RAMP_S,
  REVEAL_S,
  ROOF_TIERS,
  SPILL,
  WALLS_AT,
  WINDOW_GROUPS,
  WINDOW_LEVEL,
} from '../../entrance/entranceTimeline'
import { ENT } from '../art/artIds'
import { NIGHT_INKS } from '../art/inks'
import { MansionArt } from '../art/MansionArt'
import { MANSION_DOOR, mansionWindowPath } from '../art/mansionGeometry'
import { IronRailing, TwistedTree } from '../art/Scenery'
import { VictorianHouse } from '../art/VictorianHouse'
import { fade, wake } from './beats'
import type { FrozenProps } from './Lanterns'

// The sleeping village and the great mansion the path leads to (entrance spec §5.1), drawn with
// the same houses and mansion as the hub, in teal and navy. Emerald and blue appear only as light.

const K = NIGHT_INKS

/** The night sky, and rows of far rooftops that appear tier by tier as the fog parts. */
export function VillageBackdrop({ frozen }: FrozenProps) {
  const tiers = [
    { at: ROOF_TIERS[2], base: 470, scale: 0.55, opacity: 0.45, xs: [20, 160, 300, 1160, 1300, 1440] },
    { at: ROOF_TIERS[1], base: 520, scale: 0.75, opacity: 0.65, xs: [-20, 150, 1240, 1420] },
  ]
  return (
    <g data-hh-village="">
      <defs>
        <linearGradient id="hh-ent-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.navy} />
          <stop offset="0.62" stopColor={L.navy} />
          <stop offset="1" stopColor={L.teal} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#hh-ent-sky)" />
      {tiers.map((t, ti) => (
        <motion.g key={`tier-${String(ti)}`} data-hh-roofs={String(ti + 1)} {...(frozen ? fade(0, 0, t.opacity, t.opacity) : fade(t.at, REVEAL_S, t.opacity))}>
          {t.xs.map((x, i) => (
            <VictorianHouse key={`far-${String(x)}`} x={x} base={t.base} w={150 * t.scale} h={170 * t.scale} roof={i % 3 === 0 ? 'steep' : i % 3 === 1 ? 'gable' : 'mansard'} lean={(i % 2 ? 1 : -1) * 2} inks={K} prefix={ENT} chimneys={[0.3]} windows={[]} seed={60 + i + ti * 10} />
          ))}
        </motion.g>
      ))}
    </g>
  )
}

/** Crooked houses beside the lane, open iron gates, twisted trees and small distant windows. */
export function VillageDetail({ frozen }: FrozenProps) {
  const f = (at: number, to = 1) => (frozen ? fade(0, 0, to, to) : fade(at, REVEAL_S, to))
  // Each house window is one of the twelve distant windows, waking in turn.
  const pane = (offset: number) => (i: number, d: string) => {
    const w = DISTANT_WINDOWS[(offset + i) % DISTANT_WINDOWS.length]
    const c = lanternColours(w.hue)
    return (
      <g>
        <path d={d} fill={L.navy} />
        <motion.path data-hh-distant-window="" d={d} fill={c.core} {...(frozen ? fade(0, 0, DISTANT_WINDOW_LEVEL, DISTANT_WINDOW_LEVEL) : wake(w.start, w.start + MIN_FAINT_RAMP_S, DISTANT_WINDOW_LEVEL))} />
      </g>
    )
  }
  const windows = [
    { x: 0.16, y: 0.1, w: 0.2, h: 0.2, shutters: true },
    { x: 0.6, y: 0.1, w: 0.18, h: 0.2, arch: true },
    { x: 0.2, y: 0.5, w: 0.22, h: 0.18 },
  ]
  return (
    <g data-hh-village-detail="">
      <motion.g data-hh-trees="" {...f(WALLS_AT - 0.3, 0.9)}>
        <TwistedTree x={60} base={640} h={300} k={K} bare seed={71} />
        <TwistedTree x={1540} base={650} h={320} k={K} lean={-1} bare seed={72} />
      </motion.g>
      <motion.g data-hh-houses="" {...f(WALLS_AT)}>
        <VictorianHouse x={150} base={640} w={190} h={230} roof="steep" lean={-3} inks={K} prefix={ENT} timber chimneys={[0.7]} windows={windows} door={{ x: 0.62, w: 0.22 }} ivy="right" renderPane={pane(0)} seed={81} />
        <VictorianHouse x={350} base={600} w={140} h={170} roof="gable" lean={2} inks={K} prefix={ENT} chimneys={[0.3]} windows={windows.slice(0, 2)} dormer={{ x: 0.5 }} renderPane={pane(3)} seed={82} />
        <VictorianHouse x={1110} base={600} w={150} h={180} roof="mansard" lean={-2} inks={K} prefix={ENT} windows={windows.slice(0, 2)} balcony={{ y: 0.42, x0: 0.15, x1: 0.85 }} renderPane={pane(5)} seed={83} />
        <VictorianHouse x={1270} base={640} w={200} h={240} roof="steep" lean={3} inks={K} prefix={ENT} timber chimneys={[0.25]} windows={windows} door={{ x: 0.2, w: 0.22 }} ivy="left" sign="left" renderPane={pane(8)} seed={84} />
      </motion.g>
      <motion.g data-hh-gates="" {...f(GATES_AT)}>
        <IronRailing x0={500} x1={640} base={640} h={56} k={{ ...K, iron: L.teal }} gap={[560, 610]} />
        <IronRailing x0={960} x1={1100} base={636} h={56} k={{ ...K, iron: L.teal }} gap={[990, 1040]} />
        {/* The gate leaves stand open toward the lane, curling, never closed */}
        <path d="M560 640 l-30 10 v-52 l30 -6 Z M1040 636 l30 10 v-52 l-30 -6 Z" fill="none" stroke={L.teal} strokeWidth="3" />
        <path d="M534 620 q10 -12 20 0 M1046 616 q10 -12 20 0" fill="none" stroke={L.teal} strokeWidth="2" />
      </motion.g>
    </g>
  )
}

/** The great mansion: it emerges from the fog, its windows wake group by group, then its door opens. */
export function Mansion({ frozen }: FrozenProps) {
  const level = (g: (typeof WINDOW_GROUPS)[number]) => (frozen ? fade(0, 0, WINDOW_LEVEL, WINDOW_LEVEL) : wake(g.start, g.start + MIN_RAMP_S, WINDOW_LEVEL))
  return (
    <motion.g data-hh-mansion="" {...(frozen ? fade(0, 0, 1, 1) : fade(MANSION_AT, REVEAL_S))}>
      <MansionArt
        inks={K}
        prefix={ENT}
        pane={(w) => {
          const g = WINDOW_GROUPS.find((x) => x.id === w.group) ?? WINDOW_GROUPS[0]
          const c = lanternColours(g.hue)
          return (
            <g data-hh-window-group={g.id}>
              <path d={mansionWindowPath(w)} fill={L.navy} />
              <motion.path d={mansionWindowPath(w)} fill={c.core} {...level(g)} />
              <motion.path d={mansionWindowPath(w, 10)} fill={`url(#hh-halo-${g.hue})`} {...level(g)} />
            </g>
          )
        }}
        door={<MansionDoor frozen={frozen} />}
      />
    </motion.g>
  )
}

/** Two great leaves swing inward on one slow arc; only soft green-blue light shows, never a room. */
function MansionDoor({ frozen }: FrozenProps) {
  const d = MANSION_DOOR
  const r = d.width / 2
  const arch = `M${String(d.x)} ${String(d.y + d.height)} V${String(d.y + r)} A${String(r)} ${String(r)} 0 0 1 ${String(d.x + d.width)} ${String(d.y + r)} V${String(d.y + d.height)} Z`
  const open = DOOR_OPEN.end - DOOR_OPEN.start
  const leaf = (side: -1 | 1) => (
    <motion.path
      key={`leaf-${String(side)}`}
      data-hh-door-panel=""
      d={side < 0 ? `M${String(d.x + 4)} ${String(d.y + d.height)} V${String(d.y + r)} A${String(r - 4)} ${String(r - 4)} 0 0 1 800 ${String(d.y + 4)} V${String(d.y + d.height)} Z` : `M800 ${String(d.y + d.height)} V${String(d.y + 4)} A${String(r - 4)} ${String(r - 4)} 0 0 1 ${String(d.x + d.width - 4)} ${String(d.y + r)} V${String(d.y + d.height)} Z`}
      fill={`url(#${ENT}-planks)`}
      stroke={L.navy}
      strokeWidth="3"
      initial={{ scaleX: frozen ? 0.1 : 1 }}
      animate={{ scaleX: 0.1 }}
      transition={{ delay: frozen ? 0 : DOOR_OPEN.start, duration: frozen ? 0 : open, ease: 'easeInOut' }}
      style={{ transformBox: 'view-box', transformOrigin: `${String(side < 0 ? d.x + 4 : d.x + d.width - 4)}px ${String(d.y + d.height)}px` }}
    />
  )
  return (
    <g data-hh-door="">
      <path d={arch} fill={L.navy} stroke={L.teal} strokeWidth="6" />
      <motion.path data-hh-doorway-light="" d={arch} fill="url(#hh-glass-blue)" {...(frozen ? fade(0, 0, 1, 1) : fade(SPILL.start, SPILL.end - SPILL.start))} />
      {leaf(-1)}
      {leaf(1)}
      <motion.path
        data-hh-spill=""
        d={`M${String(d.x + 6)} ${String(d.y + d.height)} H${String(d.x + d.width - 6)} L${String(d.x + d.width + 110)} 548 H${String(d.x - 110)} Z`}
        fill="url(#hh-pool-emerald)"
        {...(frozen ? fade(0, 0, 0.9, 0.9) : fade(SPILL.start, SPILL.end - SPILL.start, 0.9))}
      />
    </g>
  )
}

/** Three layers of deep blue-green fog that move aside as the path is revealed, and drift (CSS, 45 s). */
export function Fog({ frozen, layer }: FrozenProps & { layer: (typeof FOG_LAYERS)[number]['id'] }) {
  const f = FOG_LAYERS.find((x) => x.id === layer) ?? FOG_LAYERS[0]
  const y = layer === 'far' ? 400 : layer === 'mid' ? 560 : 800
  const h = layer === 'near' ? 160 : 230
  const thinned = f.opacity * (1 - FOG_THIN)
  const top = y - h / 2
  return (
    <div data-hh-fog={layer} className={frozen ? 'absolute inset-0' : 'animate-fog-drift absolute inset-0'}>
      <motion.svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        initial={{ opacity: frozen ? thinned : f.opacity, x: frozen ? f.shift : 0 }}
        animate={{ opacity: thinned, x: f.shift }}
        transition={{ delay: frozen ? 0 : f.start, duration: frozen ? 0 : FOG_PART_S, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id={`hh-fog-${layer}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L.teal} stopOpacity="0" />
            <stop offset="0.45" stopColor={L.teal} stopOpacity="0.95" />
            <stop offset="1" stopColor={L.navy} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Billowing tops, not a flat band */}
        <path d={`M-200 ${String(top + 40)} Q0 ${String(top)} 200 ${String(top + 30)} T600 ${String(top + 24)} T1000 ${String(top + 36)} T1400 ${String(top + 20)} T1800 ${String(top + 30)} V${String(y + h / 2)} H-200 Z`} fill={`url(#hh-fog-${layer})`} />
      </motion.svg>
    </div>
  )
}
