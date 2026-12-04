import { ATH_INK as I } from '../../content/palette'
import { Glow } from '../art/libraryKit'

/**
 * The friendly stone scholar on its plinth at the left of the dais, reading
 * an open stone book (a curiosity). Soft, smiling and small: never imposing.
 */
export function Statue() {
  return (
    <g data-statue="">
      <Glow x={500} y={600} r={70} colour={I.sigil} strength={0.25} />
      {/* Plinth */}
      <path d="M462 720 h76 l-6 -14 h-64 Z" fill={I.stone} />
      <rect x="470" y="676" width="60" height="30" fill={I.stoneLight} />
      <path d="M466 676 h68" stroke={I.gold} strokeWidth="2" opacity="0.5" />
      {/* Robe and shoulders */}
      <path d="M476 676 C472 630 482 600 500 596 C518 600 528 630 524 676 Z" fill={I.stoneLight} />
      <path d="M484 676 C482 640 488 612 500 606" fill="none" stroke={I.stone} strokeWidth="2" opacity="0.8" />
      {/* Head with a soft smile */}
      <circle cx="500" cy="580" r="16" fill={I.stoneLight} />
      <path d="M486 576 q14 -18 28 0" fill={I.stone} opacity="0.6" />
      <path d="M494 586 q6 5 12 0" fill="none" stroke={I.stoneShadow} strokeWidth="1.6" strokeLinecap="round" />
      {/* The open stone book held in both hands */}
      <path d="M500 628 l-22 -8 v14 l22 8 Z" fill={I.ivory} opacity="0.85" />
      <path d="M500 628 l22 -8 v14 l-22 8 Z" fill={I.paperMid} opacity="0.85" />
    </g>
  )
}
