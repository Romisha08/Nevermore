import { WILDS_INK } from '../../content/palette'
import { Fern, FogBand, Glow, Mushroom, Rock, Sparkles, TwistedTrunk } from '../art/forestKit'
import { TopShade } from './TopShade'

const GREEN_BARK = { dark: WILDS_INK.emeraldDeep, mid: WILDS_INK.forest, light: WILDS_INK.emerald }
const MOSSY_ROCK = { dark: WILDS_INK.emeraldDeep, mid: WILDS_INK.rock, light: WILDS_INK.lime }
const RUNES = ['M-6 6 L0 -8 L6 6', 'M-6 -6 L6 6 M6 -6 L-6 6', 'M0 -8 V8 M-6 -2 H6', 'M-6 -4 Q0 -10 6 -4 Q0 2 -6 8', 'M-6 0 H6 M0 -8 L6 0 L0 8', 'M-5 -7 H5 V7 H-5']

/**
 * The Ancient Tree's Riddles' location (deep emerald and green): the vast
 * trunk of the Whispering Tree up close, a ring of glowing green runes, roots
 * and moss-covered stones, pale gold light falling from the canopy. Decorative.
 */
export function AncientHollow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-location="ancient-tree-riddles">
      <defs>
        <linearGradient id="hollow-air" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={WILDS_INK.emeraldDeep} />
          <stop offset="0.6" stopColor={WILDS_INK.forest} />
          <stop offset="1" stopColor={WILDS_INK.emeraldDeep} />
        </linearGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="1100" fill="url(#hollow-air)" />
      {/* Pale gold shafts from the canopy */}
      {[
        [300, 0.14],
        [1120, 0.1],
      ].map(([x, o]) => (
        <path key={`shaft-${String(x)}`} d={`M${String(x)} -20 L${String(x + 80)} -20 L${String(x + 260)} 900 L${String(x + 120)} 900 Z`} fill={WILDS_INK.gold} opacity={o} />
      ))}
      {/* The vast trunk, filling the middle, with its roots spreading to the edges */}
      <TwistedTrunk x={800} base={760} top={-80} width={560} lean={0} tone={GREEN_BARK} rim={WILDS_INK.lime} />
      {[
        'M560 760 C460 740 320 760 160 860',
        'M1040 760 C1140 740 1280 760 1440 860',
        'M640 760 C600 800 560 850 520 920',
        'M960 760 C1000 800 1040 850 1080 920',
      ].map((d) => (
        <path key={d} d={d} fill="none" stroke={WILDS_INK.emeraldDeep} strokeWidth="44" strokeLinecap="round" />
      ))}
      {/* The ring of glowing runes carved in the bark */}
      <Glow x={800} y={300} r={240} colour={WILDS_INK.runeGreen} strength={0.35} />
      <circle cx="800" cy="300" r="150" fill="none" stroke={WILDS_INK.runeGreen} strokeOpacity="0.55" strokeWidth="4" />
      <circle cx="800" cy="300" r="128" fill="none" stroke={WILDS_INK.runeGreen} strokeOpacity="0.3" strokeWidth="2" />
      {RUNES.concat(RUNES).map((d, i) => {
        const a = (i / 12) * Math.PI * 2
        const x = 800 + Math.cos(a) * 139
        const y = 300 + Math.sin(a) * 139
        return (
          <g key={`rune-${String(i)}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <path d={d} fill="none" stroke={WILDS_INK.runeGreen} strokeWidth="3" strokeLinecap="round" />
          </g>
        )
      })}
      {/* Hanging moss vines */}
      {[180, 260, 420, 1180, 1300, 1420].map((x, i) => (
        <path key={`vine-${String(x)}`} d={`M${String(x)} -10 q-14 ${String(80 + i * 10)} 6 ${String(160 + i * 20)} q-10 50 4 ${String(90 + i * 6)}`} fill="none" stroke={WILDS_INK.lime} strokeOpacity="0.7" strokeWidth="5" strokeLinecap="round" />
      ))}
      {/* Moss-covered stones and lime mushrooms on the forest floor */}
      <path d="M-100 760 C300 730 600 770 800 760 C1000 750 1300 730 1700 760 V1000 H-100 Z" fill={WILDS_INK.emeraldDeep} />
      {[
        [260, 800, 150],
        [1340, 810, 170],
        [470, 860, 90],
        [1140, 866, 100],
      ].map(([x, y, w], i) => (
        <Rock key={`moss-${String(x)}`} x={x} y={y} w={w} h={w * 0.5} seed={i + 70} tone={MOSSY_ROCK} moss={WILDS_INK.emerald} />
      ))}
      {[
        [380, 790, 1.3],
        [1230, 800, 1.5],
        [1260, 812, 1],
        [560, 840, 1.1],
      ].map(([x, y, s]) => (
        <Mushroom key={`lime-${String(x)}`} x={x} y={y} s={s} cap={WILDS_INK.lime} stem={WILDS_INK.paper} spots={WILDS_INK.emeraldDeep} glow={WILDS_INK.runeGreen} />
      ))}
      <FogBand id="hollow-fog" y={640} h={200} colour={WILDS_INK.runeGreen} opacity={0.1} />
      <Sparkles seed={14} count={30} area={{ x: 100, y: 200, w: 1400, h: 600 }} colour={WILDS_INK.runeGreen} size={1.8} />
      <Fern x={0} y={910} s={1.8} colour={WILDS_INK.emerald} />
      <Fern x={1600} y={910} s={1.8} flip={-1} colour={WILDS_INK.emerald} />
      <TopShade colour={WILDS_INK.emeraldDeep} id="hollow-top" />
    </svg>
  )
}
