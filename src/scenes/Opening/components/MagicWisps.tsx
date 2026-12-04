import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'

import { WISP_MAX_STROKE, WISP_PATH_LENGTH, WISP_STROKES, WISPS } from '../magicConfig'
import type { MagicLayer } from '../magicConfig'

export interface MagicWispsProps {
  /** `back`: around the castle, behind the fog. `front`: the foreground, in front of the fog. */
  layer: MagicLayer
}

/** Back wisps are a little fainter, so the foreground ones read as nearer. */
const LAYER_OPACITY: Record<MagicLayer, number> = { back: 0.8, front: 1 }

/**
 * Soft purple wisps carried along curved air currents (on the 1600×900
 * artboard, so they stay with the castle). Each wisp is a few strokes on one
 * path: a bright head with a halo, and longer, fainter trailing strokes that
 * make the fading tail. No SVG filters, so they stay light on mobile.
 * Reduced motion: each wisp rests, visible, partway along its path.
 */
export function MagicWisps({ layer }: MagicWispsProps) {
  const reduceMotion = useReducedMotion() ?? false
  const wisps = WISPS.filter((wisp) => wisp.layer === layer)

  return (
    <svg
      aria-hidden="true"
      data-magic-wisps={layer}
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
    >
      {wisps.map((wisp, index) => (
        <g key={index} data-wisp="" opacity={LAYER_OPACITY[layer]}>
          {WISP_STROKES.map((stroke, s) => {
            // The leading edge of every stroke travels together, from the path's start to past its end.
            const from = stroke.length
            const to = stroke.length - WISP_PATH_LENGTH - WISP_MAX_STROKE
            const style = reduceMotion
              ? // Resting with the head halfway along the path.
                { strokeDashoffset: stroke.length - WISP_PATH_LENGTH / 2 }
              : ({
                  '--wisp-from': from,
                  '--wisp-to': to,
                  animationDuration: `${String(wisp.duration)}s`,
                  animationDelay: `${String(wisp.delay)}s`,
                } as CSSProperties)
            return (
              <path
                key={s}
                data-wisp-stroke=""
                d={wisp.path}
                pathLength={WISP_PATH_LENGTH}
                fill="none"
                stroke={stroke.colour}
                strokeOpacity={stroke.opacity}
                strokeWidth={stroke.width}
                strokeLinecap="round"
                strokeDasharray={`${String(stroke.length)} 3000`}
                className={reduceMotion ? '' : 'animate-wisp-travel'}
                style={style}
              />
            )
          })}
        </g>
      ))}
    </svg>
  )
}
