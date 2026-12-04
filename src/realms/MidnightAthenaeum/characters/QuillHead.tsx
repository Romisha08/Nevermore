import type { CSSProperties } from 'react'

import type { CharacterPose } from '@core/realm/types'

import { ATH_INK as I } from '../content/palette'

/**
 * Professor Quill's head: a curious tilt toward what he looks at, round
 * spectacles that glint now and then, a soft rounded beak and the magic quill
 * behind his ear. While thinking, the quill writes a small line in the air.
 */
export function QuillHead({ pose, still }: { pose: CharacterPose; still: boolean }) {
  const moving = !still
  const think = pose === 'think'
  const eye = { transform: 'translate(calc(var(--look-x, 0) * 2px), calc(var(--look-y, 0) * 1.6px))' } as CSSProperties
  return (
    <g data-part="head" style={{ transform: `rotate(calc(var(--look-x, 0) * 8deg + ${think ? '-10deg' : '0deg'}))`, transformOrigin: '100px 92px' }}>
      <circle cx="100" cy="70" r="32" fill={I.surface} />
      <path d="M74 56 C80 36 96 32 104 38 C96 40 90 46 88 54 Z" fill={I.elevated} />
      <path d="M72 70 C70 50 84 38 100 38" fill="none" stroke={I.mist} strokeOpacity="0.5" strokeWidth="2.5" />
      {/* The magic quill behind his ear */}
      <path d="M124 52 C136 30 152 18 166 14 C156 28 144 42 128 58 Z" fill={I.paper} />
      <path d="M126 56 L166 14" stroke={I.gold} strokeWidth="1.6" />
      {/* Eyes behind round spectacles */}
      <g data-part="eyes" style={eye}>
        <circle cx="88" cy="68" r="6" fill={I.ghost} />
        <circle cx="112" cy="68" r="6" fill={I.ghost} />
        <circle cx="89" cy={think ? 66 : 69} r="3.4" fill={I.ink} />
        <circle cx="113" cy={think ? 66 : 69} r="3.4" fill={I.ink} />
      </g>
      <g data-part="spectacles">
        <circle cx="88" cy="68" r="11" fill="none" stroke={I.gold} strokeWidth="2.6" />
        <circle cx="112" cy="68" r="11" fill="none" stroke={I.gold} strokeWidth="2.6" />
        <path d="M99 68 h2" stroke={I.gold} strokeWidth="2.6" />
        {/* A glint every few seconds (opacity only) */}
        <path d="M82 62 l4 -3" stroke={I.ghost} strokeWidth="2" strokeLinecap="round" className={moving ? 'animate-realm-glint' : ''} style={{ '--glint-low': '0', animationDuration: '8s' } as CSSProperties} />
      </g>
      {/* A soft, rounded beak */}
      <path d="M92 80 C96 76 104 76 108 80 C106 92 102 98 100 100 C98 98 94 92 92 80 Z" fill={I.amber} />
      <path d="M93 84 Q100 88 107 84" fill="none" stroke={I.copper} strokeWidth="1.4" />
      {/* Thinking: the quill writes a small floating line */}
      {think ? (
        <path d="M150 30 q8 -8 16 0 t16 0" fill="none" stroke={I.amberLight} strokeWidth="2.4" strokeLinecap="round" className={moving ? 'animate-realm-glint' : ''} data-quill-writing="" />
      ) : null}
    </g>
  )
}
