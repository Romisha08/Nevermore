import { WILDS_INK } from '../../content/palette'
import { Conifer, Fern, FogBand, Glow, Lantern, Rock, Sparkles, TwistedTrunk } from '../art/forestKit'
import { TopShade } from './TopShade'

const BLUE_ROCK = { dark: WILDS_INK.midnight, mid: WILDS_INK.steel, light: WILDS_INK.cyan }
const BLUE_BARK = { dark: WILDS_INK.midnight, mid: WILDS_INK.nightBlue, light: WILDS_INK.steel }

/**
 * Lost Forest Paths' location (moonlit blue and teal): a midnight glade under
 * a great moon, a ruined spire in the haze, a ring of blue standing stones
 * where the stone path is mended, and cool lanterns. Decorative.
 */
export function MoonlitGlade() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-location="lost-forest-paths">
      <defs>
        <linearGradient id="glade-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={WILDS_INK.midnight} />
          <stop offset="0.55" stopColor={WILDS_INK.nightBlue} />
          <stop offset="1" stopColor={WILDS_INK.deepTeal} />
        </linearGradient>
        <radialGradient id="glade-floor" cx="0.5" cy="0.25" r="0.75">
          <stop offset="0" stopColor={WILDS_INK.deepTeal} />
          <stop offset="0.6" stopColor={WILDS_INK.midnight} />
          <stop offset="1" stopColor={WILDS_INK.night} />
        </radialGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="1100" fill="url(#glade-sky)" />
      <Sparkles seed={2} count={40} area={{ x: 0, y: 0, w: 1600, h: 360 }} colour={WILDS_INK.ghost} size={1.4} />
      {/* The great moon */}
      <Glow x={1190} y={170} r={260} colour={WILDS_INK.cyan} strength={0.55} />
      <circle cx="1190" cy="170" r="84" fill={WILDS_INK.ghost} />
      <circle cx="1214" cy="150" r="16" fill={WILDS_INK.mistLight} />
      <circle cx="1170" cy="196" r="11" fill={WILDS_INK.mistLight} />
      {/* A ruined gothic spire in the haze */}
      <path d="M760 520 V300 L800 200 L840 300 V520 Z" fill={WILDS_INK.nightBlue} />
      <path d="M784 330 Q800 300 816 330 V400 H784 Z" fill={WILDS_INK.cyan} opacity="0.35" />
      <path d="M700 520 V380 Q700 350 730 340 V520 Z M900 520 V380 Q900 350 870 340 V520 Z" fill={WILDS_INK.nightBlue} />
      {/* Navy conifers in two rows */}
      {[60, 170, 280, 1300, 1420, 1530].map((x, i) => (
        <Conifer key={`far-${String(x)}`} x={x} base={560} h={260 + (i % 3) * 40} w={120} colour={WILDS_INK.nightBlue} rim={WILDS_INK.cyan} />
      ))}
      <FogBand id="glade-fog-a" y={430} h={170} colour={WILDS_INK.cyan} opacity={0.18} />
      <path d="M-100 560 C300 520 600 560 800 552 C1000 544 1300 520 1700 560 V1000 H-100 Z" fill="url(#glade-floor)" />
      {/* The ring of standing stones around the mending place */}
      {[
        [470, 600, 0.9],
        [600, 572, 0.75],
        [1000, 572, 0.75],
        [1130, 600, 0.9],
      ].map(([x, y, s]) => (
        <g key={`stand-${String(x)}`}>
          <Glow x={x} y={y - 70 * s} r={80 * s} colour={WILDS_INK.cyan} strength={0.45} />
          <path d={`M${String(x - 26 * s)} ${String(y)} V${String(y - 130 * s)} Q${String(x)} ${String(y - 160 * s)} ${String(x + 26 * s)} ${String(y - 130 * s)} V${String(y)} Z`} fill={WILDS_INK.steel} stroke={WILDS_INK.midnight} strokeWidth="3" />
          <path d={`M${String(x - 26 * s)} ${String(y - 130 * s)} Q${String(x)} ${String(y - 160 * s)} ${String(x + 4 * s)} ${String(y - 148 * s)}`} stroke={WILDS_INK.ghost} strokeOpacity="0.6" strokeWidth="2.5" fill="none" />
          <path d={`M${String(x - 8 * s)} ${String(y - 80 * s)} l8 -14 l8 14 l-8 14 z`} fill="none" stroke={WILDS_INK.cyan} strokeWidth="3" />
        </g>
      ))}
      {/* Twisted trunks framing the glade, with a pale cyan rim */}
      <TwistedTrunk x={130} base={900} top={-60} width={240} lean={50} tone={BLUE_BARK} rim={WILDS_INK.cyan} />
      <TwistedTrunk x={1470} base={900} top={-60} width={240} lean={-50} tone={BLUE_BARK} rim={WILDS_INK.cyan} />
      {/* Cool lanterns on posts */}
      <Lantern x={300} y={520} s={1.4} glass={WILDS_INK.cyan} frame={WILDS_INK.midnight} lit post />
      <Lantern x={1300} y={520} s={1.4} glass={WILDS_INK.cyan} frame={WILDS_INK.midnight} lit post />
      {/* Glowing blue stones and fog over the ground */}
      {[
        [390, 760, 70],
        [1210, 770, 80],
        [560, 840, 50],
        [1060, 850, 56],
      ].map(([x, y, w], i) => (
        <g key={`blue-${String(x)}`}>
          <Glow x={x} y={y - w * 0.3} r={w} colour={WILDS_INK.cyan} strength={0.35} />
          <Rock x={x} y={y} w={w} h={w * 0.55} seed={i + 40} tone={BLUE_ROCK} />
        </g>
      ))}
      <FogBand id="glade-fog-b" y={700} h={160} colour={WILDS_INK.mistLight} opacity={0.12} />
      <Fern x={0} y={910} s={1.8} colour={WILDS_INK.deepTeal} />
      <Fern x={1600} y={910} s={1.8} flip={-1} colour={WILDS_INK.deepTeal} />
      <TopShade colour={WILDS_INK.midnight} id="glade-top" />
    </svg>
  )
}
