import type { CSSProperties } from 'react'

import { WILDS_INK } from '../../content/palette'
import { Glow, Lantern } from '../art/forestKit'

/**
 * The START HERE headstone at the beginning of the trail (Lost Forest Paths
 * hotspot, 660, 690). A gothic pointed-arch stone with carved letters, moss,
 * runes and a small golden lantern, and an arrow onto the first stones.
 * Decorative: the shell's hotspot button over it is named "Start here: the
 * stone path". It lifts and brightens when that button is hovered or focused
 * (wilds.css), and stays still under Still scene.
 */
export function StartMarker({ animate }: { animate: boolean }) {
  const stone = 'M598 766 V652 Q598 618 628 602 L660 570 L692 602 Q722 618 722 652 V766 Z'
  const inset = 'M610 756 V656 Q610 628 634 614 L660 588 L686 614 Q710 628 710 656 V756 Z'
  return (
    <g data-start-marker="" className="wilds-start-marker">
      <defs>
        <linearGradient id="wilds-tomb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={WILDS_INK.mistLight} />
          <stop offset="0.35" stopColor={WILDS_INK.rock} />
          <stop offset="1" stopColor={WILDS_INK.bark} />
        </linearGradient>
      </defs>
      <g className="wilds-start-glow">
        <Glow x={660} y={680} r={150} colour={WILDS_INK.gold} strength={0.55} />
      </g>
      <ellipse cx="664" cy="770" rx="84" ry="14" fill={WILDS_INK.bark} opacity="0.7" />
      <path d={stone} fill="url(#wilds-tomb)" stroke={WILDS_INK.bark} strokeWidth="3" />
      <path d={stone} fill="none" stroke={WILDS_INK.ghost} strokeOpacity="0.5" strokeWidth="2" transform="translate(-2 -2)" />
      <path d={inset} fill={WILDS_INK.bark} opacity="0.35" />
      <path d="M652 600 h16 M660 592 v20" stroke={WILDS_INK.gold} strokeWidth="3" strokeLinecap="round" />
      <g className="font-display" fill={WILDS_INK.gold} stroke={WILDS_INK.bark} strokeWidth="1.2" paintOrder="stroke" fontWeight="700" textAnchor="middle">
        <text x="660" y="664" fontSize="24" letterSpacing="1.5">
          START
        </text>
        <text x="660" y="694" fontSize="24" letterSpacing="1.5">
          HERE
        </text>
      </g>
      {/* glowing runes under the words */}
      {[630, 660, 690].map((x) => (
        <g key={x}>
          <Glow x={x} y={724} r={12} colour={WILDS_INK.runeLight} strength={0.8} />
          <path d={`M${String(x - 5)} 728 l5 -9 l5 9 m-8 -4 h6`} fill="none" stroke={WILDS_INK.runeLight} strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      {/* moss on the shoulders and the base */}
      <path d="M598 660 Q606 630 628 618 Q618 640 612 668 Z M722 652 Q716 632 700 622 Q712 646 714 668 Z" fill={WILDS_INK.moss} />
      <path d="M592 768 Q620 742 660 750 Q700 742 730 768 Z" fill={WILDS_INK.moss} />
      <Lantern x={742} y={706} s={0.9} glass={WILDS_INK.amberLight} frame={WILDS_INK.bark} lit post />
      {/* The arrow onto the first stones */}
      <path d="M716 790 Q740 800 770 780" fill="none" stroke={WILDS_INK.amberLight} strokeWidth="5" strokeLinecap="round" />
      <path d="M758 774 L772 779 L764 792" fill="none" stroke={WILDS_INK.amberLight} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {animate
        ? [0, 1, 2].map((i) => (
            <circle
              key={`mote-${String(i)}`}
              className="animate-realm-mote-rise"
              cx={630 + i * 30}
              cy={600}
              r="3"
              fill={WILDS_INK.gold}
              style={{ animationDelay: `${String(-i * 2.2)}s`, '--mote-y': '-40px' } as CSSProperties}
            />
          ))
        : null}
    </g>
  )
}
