import { artBox } from '@ui/ParallaxStage'
import grove from '@assets/scenes/realms/whispering-wilds/grove.svg'

import { WILDS_INK } from '../../content/palette'
import { Flower, Glow, Grass, Mushroom, Rock, RuinArch } from '../art/forestKit'

/** Mushroom clusters: the first three breathe softly in full detail. The ring (420, 720) is a curiosity. */
const MUSHROOMS = [
  { x: 560, y: 668, s: 1.1 },
  { x: 1112, y: 676, s: 1.2 },
  { x: 470, y: 772, s: 1.3 },
  { x: 586, y: 676, s: 0.8 },
  { x: 1140, y: 684, s: 0.8 },
  { x: 1180, y: 700, s: 1 },
]
const ROCK = { dark: WILDS_INK.bark, mid: WILDS_INK.rock, light: WILDS_INK.mistLight }

export interface MidLayerProps {
  /** Small loops allowed (full detail, not Still scene). */
  animate: boolean
  grove: boolean
  /** Level 2+: windows light. */
  awake: boolean
  fade: string
}

/** L3: rolling ground, the pond, ruins, the cottage, mushrooms and the hidden grove. Decorative. */
export function MidLayer({ animate, grove: showGrove, awake, fade }: MidLayerProps) {
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 1600 900" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="wilds-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={WILDS_INK.deepTeal} />
            <stop offset="0.35" stopColor={WILDS_INK.forest} />
            <stop offset="1" stopColor={WILDS_INK.bark} />
          </linearGradient>
          <radialGradient id="wilds-pond" cx="0.45" cy="0.4" r="0.6">
            <stop offset="0" stopColor={WILDS_INK.steel} />
            <stop offset="0.6" stopColor={WILDS_INK.deepTeal} />
            <stop offset="1" stopColor={WILDS_INK.midnight} />
          </radialGradient>
        </defs>
        <path d="M-50 600 C250 560 520 600 800 590 C1080 580 1320 548 1650 600 L1650 950 L-50 950 Z" fill="url(#wilds-ground)" />
        <path d="M-50 600 C250 560 520 600 800 590 C1080 580 1320 548 1650 600" fill="none" stroke={WILDS_INK.teal} strokeOpacity="0.5" strokeWidth="3" />
        {/* Ruined arch and broken columns, wrapped in ivy */}
        <RuinArch x={1020} y={640} s={0.85} stone={WILDS_INK.rock} shade={WILDS_INK.bark} ivy={WILDS_INK.moss} />
        <rect x="944" y="590" width="22" height="56" fill={WILDS_INK.rock} />
        <path d="M944 590 l6 -10 l8 6 l8 -8 v12 z" fill={WILDS_INK.rock} />
        <rect x="510" y="600" width="26" height="46" fill={WILDS_INK.rock} opacity="0.85" />
        {/* The cottage whose little door is a curiosity (1240, 560) */}
        <g data-house="cottage">
          <path d="M1188 530 L1240 488 L1296 530 Z" fill={WILDS_INK.bark} />
          <path d="M1190 530 L1240 490" stroke={WILDS_INK.moon} strokeOpacity="0.35" strokeWidth="2" />
          <rect x="1196" y="528" width="96" height="56" fill={WILDS_INK.nightMid} stroke={WILDS_INK.forest} strokeWidth="2" />
          <rect x="1268" y="476" width="12" height="30" fill={WILDS_INK.bark} />
          <g data-windows-lit={String(awake)}>
            <rect x="1262" y="540" width="20" height="16" rx="3" fill={WILDS_INK.elevated} />
            <rect x="1262" y="540" width="20" height="16" rx="3" fill={WILDS_INK.amberLight} opacity={awake ? 1 : 0} style={{ transition: fade }} />
            {awake ? <Glow x={1272} y={548} r={40} colour={WILDS_INK.amberLight} strength={0.5} /> : null}
          </g>
        </g>
        {/* Moonlit pond with reeds and lily pads */}
        <ellipse cx="330" cy="642" rx="176" ry="50" fill="url(#wilds-pond)" stroke={WILDS_INK.teal} strokeWidth="3" />
        <ellipse cx="296" cy="636" rx="34" ry="8" fill={WILDS_INK.ghost} opacity="0.4" />
        <ellipse className={animate ? 'animate-realm-ripple' : ''} cx="330" cy="642" rx="60" ry="16" fill="none" stroke={WILDS_INK.moon} strokeWidth="2" style={{ transformOrigin: '330px 642px' }} />
        {[
          [250, 652],
          [400, 646],
          [430, 660],
        ].map(([x, y]) => (
          <path key={`pad-${String(x)}`} d={`M${String(x)} ${String(y)} a14 6 0 1 1 1 0 z`} fill={WILDS_INK.moss} />
        ))}
        {[160, 176, 492, 508].map((x, i) => (
          <path key={`reed-${String(x)}`} d={`M${String(x)} 650 Q${String(x + 4)} 600 ${String(x - 2 + i)} 570`} stroke={WILDS_INK.forest} strokeWidth="4" fill="none" />
        ))}
        {/* Rocks, flowers and grass along the ground */}
        <Rock x={610} y={690} w={70} h={40} seed={4} tone={ROCK} moss={WILDS_INK.moss} />
        <Rock x={1080} y={700} w={60} h={34} seed={9} tone={ROCK} moss={WILDS_INK.moss} />
        <Rock x={200} y={720} w={90} h={48} seed={2} tone={ROCK} moss={WILDS_INK.moss} />
        {[
          [520, 700],
          [640, 640],
          [1000, 690],
          [1150, 640],
          [250, 700],
        ].map(([x, y], i) => (
          <Flower key={`fl-${String(i)}`} x={x} y={y} s={1} petal={i % 2 ? WILDS_INK.runeLight : WILDS_INK.paper} centre={WILDS_INK.amberLight} stem={WILDS_INK.moss} />
        ))}
        {[480, 560, 700, 960, 1040, 1220, 300].map((x, i) => (
          <Grass key={`gr-${String(x)}`} x={x} y={660 + (i % 3) * 30} h={22} colour={WILDS_INK.moss} seed={x} />
        ))}
        {MUSHROOMS.map((m, i) => (
          <g key={`mush-${String(i)}`} data-mushroom={i} className={animate && i < 3 ? 'animate-realm-glint' : ''}>
            <Mushroom x={m.x} y={m.y} s={m.s} cap={WILDS_INK.teal} stem={WILDS_INK.mistLight} spots={WILDS_INK.cyan} glow={WILDS_INK.cyan} />
          </g>
        ))}
      </svg>
      <img
        src={grove}
        alt=""
        data-grove={String(showGrove)}
        className="absolute"
        style={{ ...artBox(1040, 446, 230, 144), opacity: showGrove ? 1 : 0, transition: fade }}
      />
    </>
  )
}
