import { WILDS_INK } from '../../content/palette'
import { Flower, Foliage, Glow, Grass, Lantern, Mushroom, Sparkles, TwistedTrunk } from '../art/forestKit'
import { TopShade } from './TopShade'

const WARM_LEAVES = { dark: WILDS_INK.deepBurgundy, mid: WILDS_INK.burgundy, light: WILDS_INK.copper }
const WARM_BARK = { dark: WILDS_INK.deepBurgundy, mid: WILDS_INK.umber, light: WILDS_INK.copper }

/**
 * The Firefly Sequence's location (warm orange and amber): a woodland
 * clearing at dusk, amber light falling between round oak crowns, a string
 * of golden lanterns, a warm meadow and golden motes. Decorative.
 */
export function FireflyClearing() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-location="firefly-sequence">
      <defs>
        <linearGradient id="clearing-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={WILDS_INK.deepBurgundy} />
          <stop offset="0.4" stopColor={WILDS_INK.burgundy} />
          <stop offset="0.72" stopColor={WILDS_INK.copper} />
          <stop offset="1" stopColor={WILDS_INK.ember} />
        </linearGradient>
        <linearGradient id="clearing-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={WILDS_INK.umber} />
          <stop offset="1" stopColor={WILDS_INK.deepBurgundy} />
        </linearGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="1100" fill="url(#clearing-sky)" />
      {/* The low warm light behind the clearing */}
      <Glow x={800} y={600} r={520} colour={WILDS_INK.amberLight} strength={0.7} />
      {/* Light rays between the crowns */}
      {[
        [560, 0.12],
        [760, 0.16],
        [980, 0.1],
      ].map(([x, o]) => (
        <path key={`ray-${String(x)}`} d={`M${String(x)} -20 L${String(x + 60)} -20 L${String(x + 200)} 760 L${String(x + 40)} 760 Z`} fill={WILDS_INK.gold} opacity={o} />
      ))}
      {/* Round oak crowns and trunks around the edge */}
      <TwistedTrunk x={180} base={900} top={60} width={200} lean={40} tone={WARM_BARK} rim={WILDS_INK.amberLight} />
      <TwistedTrunk x={1420} base={900} top={60} width={200} lean={-40} tone={WARM_BARK} rim={WILDS_INK.amberLight} />
      <Foliage x={160} y={90} r={220} seed={61} tone={WARM_LEAVES} lit={1} count={12} />
      <Foliage x={1440} y={80} r={230} seed={62} tone={WARM_LEAVES} count={12} />
      <Foliage x={800} y={-60} r={260} seed={63} tone={WARM_LEAVES} count={12} />
      {/* A string of golden lanterns across the clearing */}
      <path d="M260 220 Q800 330 1340 220" fill="none" stroke={WILDS_INK.deepBurgundy} strokeWidth="3" />
      {[380, 560, 800, 1040, 1220].map((x) => {
        const t = (x - 260) / 1080
        const y = 220 + 4 * t * (1 - t) * 110
        return <Lantern key={`str-${String(x)}`} x={x} y={y + 8} s={0.9} glass={WILDS_INK.amberLight} frame={WILDS_INK.deepBurgundy} lit />
      })}
      {/* The warm meadow */}
      <path d="M-100 620 C300 590 600 620 800 612 C1000 604 1300 590 1700 620 V1000 H-100 Z" fill="url(#clearing-meadow)" />
      <path d="M-100 620 C300 590 600 620 800 612 C1000 604 1300 590 1700 620" fill="none" stroke={WILDS_INK.amber} strokeOpacity="0.5" strokeWidth="3" />
      {/* A fallen log and warm mushrooms */}
      <path d="M190 760 C260 730 420 730 500 748 L500 790 C420 776 260 776 190 800 Z" fill={WILDS_INK.umber} stroke={WILDS_INK.deepBurgundy} strokeWidth="3" />
      <ellipse cx="500" cy="769" rx="12" ry="21" fill={WILDS_INK.copper} stroke={WILDS_INK.deepBurgundy} strokeWidth="3" />
      <Mushroom x={300} y={740} s={1.4} cap={WILDS_INK.ember} stem={WILDS_INK.paper} spots={WILDS_INK.amberLight} glow={WILDS_INK.amber} />
      <Mushroom x={1250} y={780} s={1.6} cap={WILDS_INK.ember} stem={WILDS_INK.paper} spots={WILDS_INK.amberLight} glow={WILDS_INK.amber} />
      {[200, 340, 620, 980, 1160, 1380, 1480].map((x, i) => (
        <g key={`meadow-${String(x)}`}>
          <Grass x={x} y={700 + (i % 3) * 50} h={40} colour={WILDS_INK.amber} seed={x} />
          <Flower x={x + 20} y={706 + (i % 3) * 50} s={1.5} petal={i % 2 ? WILDS_INK.ember : WILDS_INK.amberLight} centre={WILDS_INK.deepBurgundy} stem={WILDS_INK.umber} />
        </g>
      ))}
      {/* Golden motes resting in the air */}
      <Sparkles seed={8} count={46} area={{ x: 120, y: 240, w: 1360, h: 520 }} colour={WILDS_INK.gold} size={2.2} />
      <TopShade colour={WILDS_INK.deepBurgundy} id="clearing-top" />
    </svg>
  )
}
