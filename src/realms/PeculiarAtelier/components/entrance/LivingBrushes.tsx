import { memo, useId, useMemo } from 'react'
import { motion } from 'framer-motion'

import { ATELIER_INK as I } from '../../content/palette'
import { brushesFor, brushKeyframes } from '../../entrance/brushes'
import type { BrushSpec } from '../../entrance/brushes'
import { BEATS, FULL_S, VEIL_KEYFRAMES } from '../../entrance/entranceTimeline'
import {
  DOORWAY_HOLE,
  dripGeometry,
  paintFor,
  SPLAT_GROW_S,
  SPLAT_SPREAD_S,
  splatGeometry,
  strokeGeometry,
} from '../../entrance/paint'
import type { DripSpec, SplatSpec, StrokeSpec } from '../../entrance/paint'

import { BrushArt } from './BrushArt'

/** Black everywhere except the doorway's opening, far past the artboard so it still covers when scaled. */
const FRAME = `M-20000 -20000 H21600 V20900 H-20000 Z ${DOORWAY_HOLE}`
/** How far the camera travels into the doorway (scale), design §5.5.1. */
export const TRAVEL_SCALE = 7
const PAINT_OPACITY = 0.95
/** The faint smoky-violet haze the paint seems to rise out of. */
const HAZE_OPACITY = 0.3

export interface LivingBrushesProps {
  lite: boolean
}

/**
 * The full first-entry cinematic (Spec 04 PA1, design §5.5.1). Everything runs from one mount,
 * with one-off Framer Motion beats on transform and opacity only, plus the CSS bristle twitch.
 *
 * Layers, back to front: the opaque black veil (it hides the kingdom completely until the
 * doorway opens at 5.2 s) and the camera, an SVG on the 1600×900 artboard that holds a black
 * frame with a doorway-shaped hole, a faint smoky-violet haze over it, the paint and the brushes. At
 * 5.2 s the painted panel dissolves and the veil lifts, so the kingdom is seen only through the
 * hole; then the camera scales into the doorway and fades over the kingdom.
 */
export const LivingBrushes = memo(LivingBrushesView)

// The keyframes are module constants: a parent re-render (a new caption) must never hand Framer
// Motion new arrays, which would restart the beats.
const VEIL_LENGTH = VEIL_KEYFRAMES.times[VEIL_KEYFRAMES.times.length - 1] ?? FULL_S
const VEIL_ANIMATE = { opacity: [...VEIL_KEYFRAMES.opacity] }
const VEIL_TRANSITION = { duration: VEIL_LENGTH, times: VEIL_KEYFRAMES.times.map((t) => t / VEIL_LENGTH), ease: 'linear' as const }
const [GLOW_AT, GLOW_LENGTH] = BEATS.glow
const [OPEN_AT, OPEN_LENGTH] = BEATS.open
const GLOW_END = OPEN_AT + OPEN_LENGTH
const HAZE_ANIMATE = { opacity: [0, HAZE_OPACITY, HAZE_OPACITY, 0] }
const HAZE_TRANSITION = { duration: GLOW_END, times: [0, BEATS.haze[1], OPEN_AT, GLOW_END].map((t) => t / GLOW_END), ease: 'easeInOut' as const }
const GLOW_SPAN = GLOW_END + 0.1
const GLOW_ANIMATE = { opacity: [0, 0, 0.85, 0.85, 0] }
const GLOW_TRANSITION = {
  duration: GLOW_SPAN,
  times: [0, GLOW_AT, GLOW_AT + GLOW_LENGTH - 0.1, OPEN_AT, GLOW_SPAN].map((t) => t / GLOW_SPAN),
  ease: 'easeInOut' as const,
}
const CAMERA_ANIMATE = { scale: TRAVEL_SCALE, opacity: 0 }
const CAMERA_TRANSITION = {
  scale: { delay: BEATS.travel[0], duration: BEATS.travel[1], ease: 'easeIn' as const },
  opacity: { delay: BEATS.handoff[0], duration: BEATS.handoff[1], ease: 'easeIn' as const },
}
const PANEL_TRANSITION = { delay: OPEN_AT, duration: OPEN_LENGTH, ease: 'easeIn' as const }

function LivingBrushesView({ lite }: LivingBrushesProps) {
  const uid = useId().replace(/:/g, '')
  const glowId = `atelier-door-glow-${uid}`
  const hazeId = `atelier-haze-${uid}`
  const paint = useMemo(() => paintFor(lite), [lite])
  const brushes = brushesFor(lite)

  return (
    <div data-atelier-cinematic="" className="absolute inset-0 overflow-hidden">
      <motion.div
        data-atelier-veil=""
        className="absolute inset-0"
        style={{ background: I.void }}
        initial={{ opacity: 1 }}
        animate={VEIL_ANIMATE}
        transition={VEIL_TRANSITION}
      />
      <motion.div
        data-atelier-camera=""
        className="absolute inset-0"
        style={{ transformOrigin: '50% 50%' }}
        initial={{ scale: 1, opacity: 1 }}
        animate={CAMERA_ANIMATE}
        transition={CAMERA_TRANSITION}
      >
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id={glowId} cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor={I.amber} stopOpacity={0.95} />
              <stop offset="55%" stopColor={I.amber} stopOpacity={0.45} />
              <stop offset="100%" stopColor={I.amber} stopOpacity={0} />
            </radialGradient>
            <radialGradient id={hazeId} cx="50%" cy="58%" r="60%">
              <stop offset="0%" stopColor={I.violet} stopOpacity={1} />
              <stop offset="100%" stopColor={I.violet} stopOpacity={0} />
            </radialGradient>
          </defs>
          <path data-atelier-frame="" d={FRAME} fill={I.void} fillRule="evenodd" />
          {/* The haze lies over the frame, so the doorway's hole cannot be seen before it is painted. */}
          <motion.rect
            data-atelier-haze=""
            x={-200}
            y={-150}
            width={2000}
            height={1200}
            fill={`url(#${hazeId})`}
            initial={{ opacity: 0 }}
            animate={HAZE_ANIMATE}
            transition={HAZE_TRANSITION}
          />
          {paint.splats.map((s) => (
            <Splat key={s.id} spec={s} />
          ))}
          {paint.drips.map((d) => (
            <Drip key={d.id} spec={d} />
          ))}
          <motion.g data-atelier-panel="" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={PANEL_TRANSITION}>
            {paint.strokes
              .filter((s) => s.panel)
              .map((s) => (
                <Stroke key={s.id} spec={s} />
              ))}
          </motion.g>
          <motion.ellipse
            data-atelier-glow=""
            cx={800}
            cy={470}
            rx={110}
            ry={220}
            fill={`url(#${glowId})`}
            initial={{ opacity: 0 }}
            animate={GLOW_ANIMATE}
            transition={GLOW_TRANSITION}
          />
          {paint.strokes
            .filter((s) => !s.panel)
            .map((s) => (
              <Stroke key={s.id} spec={s} />
            ))}
          {brushes.map((b) => (
            <Brush key={b.id} spec={b} twitch={!lite} />
          ))}
        </svg>
      </motion.div>
    </div>
  )
}

function Stroke({ spec }: { spec: StrokeSpec }) {
  const g = useMemo(() => strokeGeometry(spec), [spec])
  return (
    <g transform={`translate(${g.x} ${g.y}) rotate(${g.angle})`}>
      <motion.path
        data-atelier-stroke={spec.id}
        d={g.d}
        fill={I[spec.ink]}
        style={{ originX: 0 }}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: PAINT_OPACITY }}
        transition={{ scaleX: { delay: spec.at, duration: spec.grow, ease: 'easeOut' }, opacity: { delay: spec.at, duration: 0.08 } }}
      />
    </g>
  )
}

function Splat({ spec }: { spec: SplatSpec }) {
  const g = useMemo(() => splatGeometry(spec), [spec])
  const total = SPLAT_GROW_S + SPLAT_SPREAD_S
  return (
    <g transform={`translate(${g.x} ${g.y})`}>
      <motion.path
        data-atelier-splat={spec.id}
        d={g.d}
        fill={I[spec.ink]}
        initial={{ scale: 0.35, opacity: 0 }}
        animate={{ scale: [0.35, 1, 1.06], opacity: [0, PAINT_OPACITY, PAINT_OPACITY] }}
        transition={{ delay: spec.at, duration: total, times: [0, SPLAT_GROW_S / total, 1], ease: ['easeOut', 'easeOut'] }}
      />
    </g>
  )
}

function Drip({ spec }: { spec: DripSpec }) {
  const g = useMemo(() => dripGeometry(spec), [spec])
  return (
    <g transform={`translate(${g.x} ${g.y})`}>
      <motion.path
        data-atelier-drip={spec.id}
        d={g.run}
        fill={I[spec.ink]}
        style={{ originY: 0 }}
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: PAINT_OPACITY }}
        transition={{ scaleY: { delay: spec.at, duration: spec.run, ease: 'easeIn' }, opacity: { delay: spec.at, duration: 0.2 } }}
      />
      <motion.path
        d={g.bead}
        fill={I[spec.ink]}
        initial={{ y: 0, opacity: 0 }}
        animate={{ y: spec.length, opacity: PAINT_OPACITY }}
        transition={{ y: { delay: spec.at, duration: spec.run, ease: 'easeIn' }, opacity: { delay: spec.at, duration: 0.2 } }}
      />
    </g>
  )
}

function Brush({ spec, twitch }: { spec: BrushSpec; twitch: boolean }) {
  const kf = useMemo(() => brushKeyframes(spec), [spec])
  return (
    <motion.g
      data-atelier-brush={spec.id}
      initial={{ x: kf.x[0], y: kf.y[0], rotate: kf.rotate[0], opacity: kf.opacity[0] }}
      animate={{ x: kf.x, y: kf.y, rotate: kf.rotate, opacity: kf.opacity }}
      transition={{ duration: FULL_S, times: kf.times, ease: 'easeInOut' }}
    >
      <BrushArt shape={spec.shape} length={spec.length} tip={spec.tip} seed={spec.seed} twitch={twitch} />
    </motion.g>
  )
}
