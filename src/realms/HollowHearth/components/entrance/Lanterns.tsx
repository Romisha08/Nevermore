import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'

import { LANTERN_INK as L, lanternColours } from '../../content/palette'
import type { LanternHue } from '../../content/palette'
import { ENT } from '../art/artIds'
import { LANTERNS, MOTES_AT, MOTE_COUNT, lanternCentre } from '../../entrance/entranceTimeline'
import type { LanternSpec } from '../../entrance/entranceTimeline'
import { fade, lanternCapBeat, wake } from './beats'

// The eight floating lanterns and the winding cobbled path they reveal (entrance spec §2.3, §4):
// antique gothic lanterns with wrought-iron frames, decorative crowns and bases, glass panels and
// bright cores; halos, soft beams through the fog, the fog lit around them, and green and blue
// light pooling and shimmering on the wet stones. Decorative: the live region tells the story.

export interface FrozenProps {
  /** Still scene: every element shows its end state and nothing moves. */
  frozen: boolean
}

/** The S-curved lane from the bottom of the frame up to the mansion steps. */
const PATH = 'M800 920 C620 840 600 770 760 712 C900 660 900 628 800 600 C700 574 712 556 800 544'

const HUES: readonly LanternHue[] = ['emerald', 'blue']

/** Gradients for halos, glass, beams, pools and reflections, one set per hue. */
export function LanternDefs() {
  return (
    <defs>
      {HUES.map((hue) => {
        const c = lanternColours(hue)
        return (
          <g key={hue}>
            <radialGradient id={`hh-halo-${hue}`}>
              <stop offset="0" stopColor={c.core} stopOpacity="0.8" />
              <stop offset="0.18" stopColor={c.glow} stopOpacity="0.55" />
              <stop offset="0.45" stopColor={c.light} stopOpacity="0.24" />
              <stop offset="1" stopColor={c.light} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`hh-glass-${hue}`} cx="0.5" cy="0.55" r="0.6">
              <stop offset="0" stopColor={c.hot} />
              <stop offset="0.35" stopColor={c.core} />
              <stop offset="1" stopColor={c.glow} stopOpacity="0.65" />
            </radialGradient>
            <linearGradient id={`hh-beam-${hue}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c.glow} stopOpacity="0.38" />
              <stop offset="1" stopColor={c.glow} stopOpacity="0" />
            </linearGradient>
            <radialGradient id={`hh-pool-${hue}`}>
              <stop offset="0" stopColor={c.core} stopOpacity="0.75" />
              <stop offset="0.5" stopColor={c.glow} stopOpacity="0.35" />
              <stop offset="1" stopColor={c.light} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`hh-reflect-${hue}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c.core} stopOpacity="0.7" />
              <stop offset="1" stopColor={c.glow} stopOpacity="0" />
            </linearGradient>
          </g>
        )
      })}
    </defs>
  )
}

/** The wet cobbled lane: edged with stone, laid in rounded cobbles. */
export function LanternPath({ frozen }: FrozenProps) {
  return (
    <motion.g data-hh-path="" {...(frozen ? fade(0, 0, 1, 1) : fade(0.8, 3.4))}>
      <path d={PATH} fill="none" stroke={L.navy} strokeWidth="196" strokeLinecap="round" />
      <path d={PATH} fill="none" stroke={L.teal} strokeWidth="182" strokeLinecap="round" opacity="0.8" />
      <path d={PATH} fill="none" stroke={`url(#${ENT}-cobbles)`} strokeWidth="170" strokeLinecap="round" />
      <path d={PATH} fill="none" stroke={L.blue} strokeWidth="40" strokeLinecap="round" opacity="0.1" />
    </motion.g>
  )
}

/** Each lantern's light on the stones: a pool that spreads, and a shimmering reflection streak. */
export function LanternPools({ frozen }: FrozenProps) {
  return (
    <g data-hh-pools="">
      {LANTERNS.map((l) => {
        const s = l.size
        return (
          <motion.g key={`pool-${l.id}`} data-hh-pool={l.id} {...(frozen ? fade(0, 0, 1, 1) : wake(l.start + 0.15, l.full + 0.2))}>
            <motion.ellipse
              cx={l.x}
              cy={l.ground}
              rx={150 * s}
              ry={46 * s}
              fill={`url(#hh-pool-${l.hue})`}
              initial={{ scaleX: frozen ? 1 : 0.35 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: frozen ? 0 : l.start, duration: frozen ? 0 : 1.2, ease: 'easeOut' }}
              style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
            />
            {[-1, 0, 1].map((k) => (
              <rect
                key={`ref-${String(k)}`}
                x={l.x + k * 16 * s - 3 * s}
                y={l.ground - 6 * s}
                width={(k === 0 ? 8 : 5) * s}
                height={(k === 0 ? 120 : 80) * s}
                rx={3 * s}
                fill={`url(#hh-reflect-${l.hue})`}
                className={frozen ? undefined : 'animate-realm-glint'}
                style={{ '--glint-low': '0.55', '--glint-high': '1', animationDuration: `${(2.4 + k * 0.4 + s).toFixed(2)}s` } as CSSProperties}
              />
            ))}
          </motion.g>
        )
      })}
    </g>
  )
}

/** Soft beams of light falling through the fog from each lantern to the path. */
export function LanternBeams({ frozen }: FrozenProps) {
  return (
    <g data-hh-beams="">
      {LANTERNS.map((l) => {
        const c = lanternCentre(l)
        const s = l.size
        const spread = 90 * s
        return (
          <motion.path
            key={`beam-${l.id}`}
            data-hh-beam={l.id}
            d={`M${String(c.x - 14 * s)} ${String(c.y + 20 * s)} L${String(c.x + 14 * s)} ${String(c.y + 20 * s)} L${String(l.x + spread)} ${String(l.ground)} L${String(l.x - spread)} ${String(l.ground)} Z`}
            fill={`url(#hh-beam-${l.hue})`}
            {...(frozen ? fade(0, 0, 0.9, 0.9) : wake(l.start + 0.1, l.full + 0.3, 0.9))}
          />
        )
      })}
    </g>
  )
}

/** The fog around each lantern catches its colour as it wakes. */
export function FogLight({ frozen }: FrozenProps) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" data-hh-fog-light="">
      {LANTERNS.map((l) => {
        const c = lanternCentre(l)
        return <motion.ellipse key={`fl-${l.id}`} cx={c.x} cy={c.y + 30 * l.size} rx={230 * l.size} ry={120 * l.size} fill={`url(#hh-halo-${l.hue})`} {...(frozen ? fade(0, 0, 0.5, 0.5) : wake(l.start + 0.2, l.full + 0.6, 0.5))} />
      })}
    </svg>
  )
}

export function LanternRow({ frozen }: FrozenProps) {
  return (
    <g data-hh-lanterns="">
      {LANTERNS.map((l, i) => (
        <Lantern key={l.id} lantern={l} index={i} frozen={frozen} />
      ))}
    </g>
  )
}

/**
 * One antique gothic lantern, floating freely: a crown with a finial, a hood with a scalloped edge,
 * three glass panels under pointed arches in a wrought-iron frame, curling side scrolls, a bright
 * core, and a tapered base with a drop finial. No pole, chain or string. Its waking is its own
 * small event: a spark, a swelling halo, a ring of light that spreads once, and rising motes.
 */
function Lantern({ lantern: l, index, frozen }: { lantern: LanternSpec; index: number; frozen: boolean }) {
  const c = lanternColours(l.hue)
  const p = lanternCentre(l)
  const s = l.size * 1.15
  const cap = frozen ? { style: { transformBox: 'view-box' as const, transformOrigin: `${String(p.x)}px ${String(p.y)}px` } } : lanternCapBeat(p.x, p.y)
  const bob: CSSProperties | undefined = frozen ? undefined : ({ '--bob': `${(-7 * l.size).toFixed(1)}px`, animationDuration: `${(3.6 + (index % 3) * 0.7).toFixed(1)}s`, animationDelay: `${String(-index * 0.6)}s` } as CSSProperties)
  return (
    <motion.g data-hh-lantern={l.id} data-hue={l.hue} data-kind={l.kind} {...cap}>
      <g className={frozen ? undefined : 'animate-realm-bob'} style={bob}>
        <g transform={`translate(${String(p.x)} ${String(p.y)}) scale(${s.toFixed(3)})`}>
          {/* The halo: it swells as the lantern wakes, then breathes gently */}
          <motion.g {...(frozen ? fade(0, 0, 1, 1) : wake(l.start, l.full))}>
            <motion.circle
              r="190"
              fill={`url(#hh-halo-${l.hue})`}
              className={frozen ? undefined : 'animate-realm-glint'}
              style={{ '--glint-low': '0.88', '--glint-high': '1', animationDuration: `${(2.4 + (index % 2) * 0.5).toFixed(1)}s` } as CSSProperties}
            />
          </motion.g>
          {frozen ? null : <Awakening hue={l.hue} start={l.start} index={index} />}
          <motion.g {...(frozen ? fade(0, 0, 1, 1) : wake(l.start, l.full))}>
            <LanternBody glass={`url(#hh-glass-${l.hue})`} core={c.hot} rim={c.core} />
          </motion.g>
        </g>
      </g>
    </motion.g>
  )
}

/** The lantern's waking as a distinct moment: a ring that spreads once and three rising motes. */
function Awakening({ hue, start, index }: { hue: LanternHue; start: number; index: number }) {
  const c = lanternColours(hue)
  return (
    <g data-hh-awakening="">
      <motion.circle
        r="40"
        fill="none"
        stroke={c.core}
        strokeWidth="3"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: [0.5, 1.4, 2.6], opacity: [0, 0.65, 0] }}
        transition={{ delay: start + 0.3, duration: 1.4, ease: 'easeOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
      />
      {[0, 1, 2].map((k) => {
        const dx = ((index + k) % 3) * 22 - 22
        return (
          <motion.circle
            key={`spark-${String(k)}`}
            cx={dx * 0.4}
            cy={-10}
            r={3.2 - k * 0.6}
            fill={c.hot}
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: dx, y: -70 - k * 18, opacity: [0, 1, 0] }}
            transition={{ delay: start + 0.4 + k * 0.12, duration: 1.5, ease: 'easeOut' }}
          />
        )
      })}
    </g>
  )
}

/** The lantern itself, drawn around its centre at about 130 units tall. */
function LanternBody({ glass, core, rim }: { glass: string; core: string; rim: string }) {
  const iron = L.navy
  const edge = L.teal
  return (
    <g data-hh-lantern-body="">
      {/* Glass: three panels under pointed arches, lit from within */}
      <path d="M-30 -30 L30 -30 L24 32 L-24 32 Z" fill={glass} />
      <ellipse cx="0" cy="6" rx="9" ry="15" fill={core} />
      <ellipse cx="0" cy="8" rx="4" ry="8" fill={core} opacity="0.9" />
      {/* The wrought-iron frame: outer stiles, panel bars and gothic tracery */}
      <path d="M-30 -30 L-24 32 M30 -30 L24 32" stroke={iron} strokeWidth="5" strokeLinecap="round" />
      <path d="M-14 32 V-12 Q-14 -24 0 -28 Q14 -24 14 -12 V32" fill="none" stroke={iron} strokeWidth="4" />
      <path d="M-14 -12 Q-22 -16 -26 -24 M14 -12 Q22 -16 26 -24" fill="none" stroke={iron} strokeWidth="2.5" />
      <path d="M-6 -16 a6 6 0 0 1 12 0 a6 6 0 0 1 -12 0 Z" fill="none" stroke={iron} strokeWidth="2" />
      <path d="M-30 -30 L-24 32 M30 -30 L24 32 M-14 32 V-12 Q-14 -24 0 -28 Q14 -24 14 -12 V32" fill="none" stroke={rim} strokeWidth="1" opacity="0.55" />
      {/* Crown: band, hood with a scalloped edge, finial */}
      <rect x="-34" y="-38" width="68" height="8" rx="3" fill={iron} stroke={edge} strokeWidth="1.5" />
      <path d="M-30 -38 Q-26 -54 0 -64 Q26 -54 30 -38 Z" fill={iron} stroke={edge} strokeWidth="1.5" />
      <path d="M-30 -38 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0" fill="none" stroke={rim} strokeWidth="1.5" opacity="0.7" />
      <path d="M0 -64 V-76" stroke={iron} strokeWidth="4" strokeLinecap="round" />
      <circle cx="0" cy="-80" r="6" fill={iron} stroke={edge} strokeWidth="1.5" />
      <circle cx="0" cy="-80" r="2" fill={rim} opacity="0.8" />
      {/* Curling side scrolls */}
      <path d="M-30 -20 q-16 2 -16 14 q0 8 8 8 q6 0 6 -6" fill="none" stroke={iron} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M30 -20 q16 2 16 14 q0 8 -8 8 q-6 0 -6 -6" fill="none" stroke={iron} strokeWidth="3.5" strokeLinecap="round" />
      {/* Base: band, tapered foot and a drop finial */}
      <rect x="-28" y="30" width="56" height="8" rx="3" fill={iron} stroke={edge} strokeWidth="1.5" />
      <path d="M-22 38 Q-14 52 0 56 Q14 52 22 38 Z" fill={iron} stroke={edge} strokeWidth="1.5" />
      <circle cx="0" cy="62" r="5" fill={iron} stroke={edge} strokeWidth="1.5" />
    </g>
  )
}

/** At most twelve slow motes drifting near the lanterns, from 3 s (§4.6). */
export function LanternMotes() {
  return (
    <motion.g data-hh-motes="" {...fade(MOTES_AT, 2)}>
      {Array.from({ length: MOTE_COUNT }, (_, i) => {
        const l = LANTERNS[i % LANTERNS.length]
        const c = lanternCentre(l)
        return (
          <circle
            key={`mote-${String(i)}`}
            data-hh-mote=""
            cx={c.x + ((i * 37) % 80) - 40}
            cy={c.y - 30 - ((i * 23) % 50)}
            r={3 * l.size + 1}
            fill={lanternColours(l.hue).core}
            className="animate-realm-mote-rise"
            style={{ animationDuration: `${String(5 + (i % 3))}s`, animationDelay: `${String(-i * 0.7)}s` }}
          />
        )
      })}
    </motion.g>
  )
}
