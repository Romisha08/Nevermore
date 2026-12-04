import { useRef } from 'react'
import type { CSSProperties } from 'react'

import { useLookAt } from '@core/realm/hooks/useLookAt'
import type { CharacterProps } from '@core/realm/types'

import { WILDS_INK } from '../content/palette'
import { SALEM_AT } from '../content/layout'

const TAIL = {
  idle: 'M142 150 C176 146 186 112 172 88',
  think: 'M142 150 C170 156 178 134 160 128 C150 126 148 136 156 138',
  up: 'M142 150 C160 120 168 80 160 50',
} as const

/**
 * Salem, the clever black cat of the Whispering Wilds (design §7.1): soft
 * shapes, glowing amber eyes, a golden collar and violet constellation marks.
 * Poses change by part; under Still scene they change without motion.
 * Decorative: the shell's character button carries his name.
 */
export function Salem({ pose, look, still, detail }: CharacterProps) {
  const ref = useRef<SVGSVGElement>(null)
  useLookAt(ref, SALEM_AT, look)
  const moving = !still
  const happy = pose === 'happy' || pose === 'celebrate'
  const tail = happy ? TAIL.up : pose === 'think' ? TAIL.think : TAIL.idle
  const eye = { transform: 'translate(calc(var(--look-x, 0) * 2.5px), calc(var(--look-y, 0) * 2px))' } as CSSProperties
  return (
    <svg ref={ref} aria-hidden="true" data-character="salem" data-pose={pose} viewBox="0 0 200 200" className="h-full w-full overflow-visible">
      <ellipse cx="100" cy="188" rx="56" ry="8" fill={WILDS_INK.night} opacity="0.5" />
      <g key={happy ? 'hop' : 'sit'} style={happy && moving ? { animation: 'realm-bob 280ms ease-out 2 alternate', '--bob': '-14px' } as CSSProperties : undefined}>
        <g className={moving && pose === 'idle' && detail === 'full' ? 'animate-realm-bob-slow' : ''} style={{ '--bob': '-2px' } as CSSProperties}>
          {/* Tail */}
          <g className={moving && pose === 'idle' ? 'animate-realm-cat-tail' : ''} style={{ transformOrigin: '142px 150px' }}>
            <path data-part="tail" d={tail} fill="none" stroke={WILDS_INK.surface} strokeWidth="14" strokeLinecap="round" />
          </g>
          {/* Body with violet constellation marks */}
          <path data-part="body" d="M60 186 C52 140 66 104 100 100 C134 104 148 140 140 186 Z" fill={WILDS_INK.surface} />
          <g data-part="stars" fill={WILDS_INK.runeLight} opacity="0.8">
            <circle cx="118" cy="142" r="2" /><circle cx="126" cy="156" r="1.6" /><circle cx="114" cy="166" r="1.8" />
            <path d="M118 142 L126 156 L114 166" stroke={WILDS_INK.rune} strokeWidth="0.8" fill="none" />
          </g>
          {/* Front paw: raised to point at hint step 3 */}
          <path data-part="paw" d={pose === 'point' ? 'M78 150 C60 132 46 118 34 110' : 'M80 150 L78 184'} stroke={WILDS_INK.surface} strokeWidth="13" strokeLinecap="round" fill="none" />
          {/* Head, ears turned a little toward what he looks at */}
          <g style={{ transform: 'rotate(calc(var(--look-x, 0) * 6deg))', transformOrigin: '100px 92px' }}>
            <path data-part="ears" d="M68 70 L72 30 L94 56 Z M132 70 L128 30 L106 56 Z" fill={WILDS_INK.surface} />
            <circle data-part="head" cx="100" cy="76" r="36" fill={WILDS_INK.surface} />
            <g data-part="eyes" style={eye}>
              <ellipse cx="86" cy="72" rx="8" ry={pose === 'think' ? 4 : 9} fill={WILDS_INK.amberLight} />
              <ellipse cx="114" cy="72" rx="8" ry={pose === 'think' ? 4 : 9} fill={WILDS_INK.amberLight} />
              <ellipse cx="86" cy="73" rx="2.6" ry="5" fill={WILDS_INK.night} />
              <ellipse cx="114" cy="73" rx="2.6" ry="5" fill={WILDS_INK.night} />
            </g>
            <path d="M96 88 L104 88 L100 93 Z" fill={WILDS_INK.runeLight} />
            <path d="M92 98 Q100 104 108 98" fill="none" stroke={WILDS_INK.night} strokeWidth="2" strokeLinecap="round" />
          </g>
          {/* Golden collar and tag (glints when he celebrates) */}
          <path d="M76 106 Q100 118 124 106" fill="none" stroke={WILDS_INK.gold} strokeWidth="5" strokeLinecap="round" />
          <circle data-part="tag" cx="100" cy="118" r="5" fill={WILDS_INK.gold} className={happy && moving ? 'animate-realm-glint' : ''} />
          {/* Moonlight on his back and ears, and a small warm light at his face */}
          <path d="M60 186 C52 140 66 104 100 100" fill="none" stroke={WILDS_INK.moon} strokeOpacity="0.55" strokeWidth="2.5" />
          <path d="M68 70 L72 30 L80 40" fill="none" stroke={WILDS_INK.moon} strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="100" cy="84" r="22" fill={WILDS_INK.gold} opacity="0.07" />
        </g>
      </g>
    </svg>
  )
}
