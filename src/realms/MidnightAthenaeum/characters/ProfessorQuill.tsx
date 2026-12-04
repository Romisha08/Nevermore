import { useRef } from 'react'
import type { CSSProperties } from 'react'

import { useLookAt } from '@core/realm/hooks/useLookAt'
import type { CharacterProps } from '@core/realm/types'

import { QUILL_AT } from '../content/layout'
import { ATH_INK as I } from '../content/palette'
import { QuillHead } from './QuillHead'

/**
 * Professor Quill, the raven librarian of the Midnight Athenaeum (design
 * §7.2): glossy dark-blue feathers, tiny round spectacles, a small waistcoat,
 * a golden bookmark in one wing and a magic quill behind his ear. Poses change
 * by part; under Still scene they change without motion. Decorative: the
 * shell's character button carries his name.
 */
export function ProfessorQuill({ pose, look, still, detail }: CharacterProps) {
  const ref = useRef<SVGSVGElement>(null)
  useLookAt(ref, QUILL_AT, look)
  const moving = !still
  const happy = pose === 'happy' || pose === 'celebrate'
  const point = pose === 'point'
  return (
    <svg ref={ref} aria-hidden="true" data-character="professor-quill" data-pose={pose} viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      <ellipse cx="100" cy="196" rx="40" ry="5" fill={I.night} opacity="0.45" />
      {/* A happy bow: one gentle dip forward */}
      <g key={happy ? 'bow' : 'stand'} style={happy && moving ? ({ animation: 'realm-sway 360ms ease-in-out 2 alternate', '--sway': '8deg', transformOrigin: '100px 190px' } as CSSProperties) : undefined}>
        <g className={moving && pose === 'idle' && detail === 'full' ? 'animate-realm-bob-slow' : ''} style={{ '--bob': '-2px' } as CSSProperties}>
          {/* Tail feathers and feet on the perch */}
          <path d="M84 168 L70 196 L92 184 L100 198 L108 184 L130 196 L116 168 Z" fill={I.surface} />
          <path d="M88 186 v8 m-6 2 h12 M112 186 v8 m-6 2 h12" stroke={I.amber} strokeWidth="3" strokeLinecap="round" />
          {/* Body with a little plum waistcoat */}
          <path data-part="body" d="M62 172 C52 130 64 96 100 92 C136 96 148 130 138 172 C126 184 74 184 62 172 Z" fill={I.surface} />
          <path d="M82 104 C78 130 80 156 88 176 H112 C120 156 122 130 118 104 C110 112 90 112 82 104 Z" fill={I.velvet} />
          <path d="M100 110 V176" stroke={I.gold} strokeWidth="1.6" />
          {[124, 142, 160].map((y) => (
            <circle key={`btn-${String(y)}`} cx="100" cy={y} r="2.6" fill={I.gold} />
          ))}
          <path d="M62 172 C52 130 64 96 100 92" fill="none" stroke={I.mist} strokeOpacity="0.5" strokeWidth="2.5" />
          {/* Left wing, holding the golden bookmark; it flutters when he celebrates */}
          <g style={{ transformOrigin: '70px 116px' }} className={happy && moving ? 'animate-realm-wing-flap' : ''}>
            <path data-part="wing-left" d="M70 112 C46 124 44 158 60 178 C70 160 76 136 70 112 Z" fill={I.elevated} />
            <path d="M60 140 l-14 26 l8 2 l4 -8 l4 8 l6 -2 Z" fill={I.gold} className={happy && moving ? 'animate-realm-sway' : ''} style={{ transformOrigin: '60px 140px', '--sway': '10deg' } as CSSProperties} />
          </g>
          {/* Right wing: folded at rest, raised to point at hint step 3 */}
          <path
            data-part="wing-right"
            d={point ? 'M130 114 C156 100 182 92 196 80 C190 100 168 124 138 138 Z' : 'M130 112 C154 124 156 158 140 178 C130 160 124 136 130 112 Z'}
            fill={I.elevated}
          />
          <QuillHead pose={pose} still={still} />
        </g>
      </g>
    </svg>
  )
}
