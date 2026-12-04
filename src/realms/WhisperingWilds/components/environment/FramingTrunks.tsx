import type { CSSProperties } from 'react'

import { WILDS_INK } from '../../content/palette'
import { Branch, Fern, Flower, Foliage, Grass, Lantern, TwistedTrunk } from '../art/forestKit'

const BARK = { dark: WILDS_INK.bark, mid: WILDS_INK.forest, light: WILDS_INK.teal }
const LEAVES = { dark: WILDS_INK.bark, mid: WILDS_INK.forest, light: WILDS_INK.deepTeal }

export interface LanternsProps {
  animate: boolean
  awake: boolean
}

/** L5: two giant twisted trunks framing the sides, hanging moss, and two lanterns. Decorative. */
export function Lanterns({ animate, awake }: LanternsProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-framing-trunks="">
      <TwistedTrunk x={150} base={900} top={-40} width={300} lean={60} tone={BARK} rim={WILDS_INK.moon} />
      <TwistedTrunk x={1460} base={900} top={-40} width={290} lean={-70} tone={BARK} rim={WILDS_INK.moon} />
      <Branch d="M250 300 C300 290 330 280 360 262" width={16} colour={WILDS_INK.bark} rim={WILDS_INK.moon} />
      <Branch d="M1380 380 C1300 384 1220 386 1130 378" width={18} colour={WILDS_INK.bark} rim={WILDS_INK.moon} />
      <Foliage x={120} y={40} r={160} seed={21} tone={LEAVES} lit={1} />
      <Foliage x={1480} y={30} r={170} seed={22} tone={LEAVES} />
      {/* hanging moss */}
      {[260, 300, 1200, 1260, 1320].map((x, i) => (
        <path key={`moss-${String(x)}`} d={`M${String(x)} ${String(i < 2 ? 296 : 382)} q-6 30 2 60 q-4 20 4 40`} fill="none" stroke={WILDS_INK.moss} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      ))}
      {[
        [330, 280],
        [1130, 384],
      ].map(([x, y]) => (
        <g key={`lantern-${String(x)}`} data-lantern-lit={String(awake)} className={animate ? 'animate-realm-sway' : ''} style={{ transformOrigin: `${String(x)}px ${String(y)}px`, '--sway': '3deg' } as CSSProperties}>
          <Lantern x={x} y={y + 22} s={1.3} glass={WILDS_INK.amberLight} frame={WILDS_INK.bark} lit={awake} />
        </g>
      ))}
    </svg>
  )
}

/** L6: foreground ferns, grass and flowers in the corners, and the little bridge. Clear of every hotspot. */
export function Foreground() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full" data-foreground="">
      <Fern x={20} y={900} s={1.6} colour={WILDS_INK.forest} />
      <Fern x={120} y={910} s={1.3} colour={WILDS_INK.deepTeal} />
      <Fern x={1580} y={900} s={1.6} flip={-1} colour={WILDS_INK.forest} />
      <Fern x={1480} y={910} s={1.3} flip={-1} colour={WILDS_INK.deepTeal} />
      {[60, 240, 1360, 1540].map((x) => (
        <Grass key={`fg-${String(x)}`} x={x} y={900} h={70} colour={WILDS_INK.forest} seed={x} />
      ))}
      <Flower x={280} y={890} s={2} petal={WILDS_INK.runeLight} centre={WILDS_INK.amberLight} stem={WILDS_INK.forest} />
      <Flower x={1320} y={890} s={2} petal={WILDS_INK.paper} centre={WILDS_INK.amberLight} stem={WILDS_INK.forest} />
      {/* The little wooden bridge reaching toward the viewer */}
      <path d="M180 900 L300 806 L470 806 L500 900 Z" fill={WILDS_INK.bark} stroke={WILDS_INK.stone} strokeOpacity="0.5" strokeWidth="3" />
      {[826, 850, 876].map((y) => (
        <path key={y} d={`M${String(300 - (y - 806) * 1.2)} ${String(y)} L${String(470 + (y - 806) * 0.3)} ${String(y)}`} stroke={WILDS_INK.stone} strokeOpacity="0.4" strokeWidth="3" />
      ))}
      <path d="M300 806 L300 770 M470 806 L470 770 M300 772 L470 772" stroke={WILDS_INK.stone} strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
