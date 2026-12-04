import { ATH_INK as I } from '../../content/palette'
import { Glow, Sparkles } from '../art/libraryKit'
import { TopShade } from './TopShade'

/**
 * The Broken Storybook's room (plum, violet and rose): a round story dais
 * under a starry painted dome. Velvet curtains are drawn back like a little
 * theatre, the giant storybook lies open on the dais, and loose pages
 * flutter in the rose-coloured light.
 */
export function StoryDais({ animate }: { animate: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-location="broken-storybook">
      <defs>
        <radialGradient id="dais-air" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor={I.velvet} />
          <stop offset="0.6" stopColor={I.plum} />
          <stop offset="1" stopColor={I.night} />
        </radialGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="1100" fill="url(#dais-air)" />
      {/* The painted dome: stars and a crescent moon */}
      <path d="M200 420 Q800 -160 1400 420" fill={I.smoky} opacity="0.5" />
      <Sparkles seed={81} count={44} area={{ x: 260, y: 60, w: 1080, h: 320 }} colour={I.amberLight} size={1.6} />
      <path d="M1060 150 a40 40 0 1 1 -10 -60 a32 32 0 1 0 10 60 Z" fill={I.paperMid} opacity="0.8" />
      {/* Velvet curtains drawn back */}
      {[-1, 1].map((side) => {
        const edge = side === -1 ? 0 : 1600
        const inner = side === -1 ? 320 : 1280
        return (
          <g key={`curtain-${String(side)}`}>
            <path d={`M${String(edge)} 0 H${String(inner)} C${String(inner - side * 40)} 300 ${String(inner + side * 60)} 520 ${String(edge + side * -60 + side * 200)} 900 H${String(edge)} Z`} fill={I.velvet} />
            <path d={`M${String(inner)} 0 C${String(inner - side * 40)} 300 ${String(inner + side * 60)} 520 ${String(edge + side * 140)} 900`} fill="none" stroke={I.rose} strokeWidth="4" opacity="0.5" />
            <circle cx={inner - side * 60} cy="520" r="14" fill={I.gold} />
          </g>
        )
      })}
      <path d="M0 0 H1600 V60 Q800 110 0 60 Z" fill={I.velvet} />
      <path d="M0 60 Q800 110 1600 60" fill="none" stroke={I.gold} strokeWidth="5" />
      {/* The round dais with the open storybook */}
      <Glow x={800} y={700} r={420} colour={I.rose} strength={0.45} />
      <ellipse cx="800" cy="800" rx="520" ry="90" fill={I.smoky} />
      <ellipse cx="800" cy="780" rx="500" ry="80" fill={I.velvet} stroke={I.gold} strokeWidth="5" />
      <path d="M800 740 C700 700 540 700 470 730 L490 800 C570 780 700 780 800 810 Z" fill={I.paperMid} />
      <path d="M800 740 C900 700 1060 700 1130 730 L1110 800 C1030 780 900 780 800 810 Z" fill={I.paper} />
      {/* Loose pages fluttering in the air */}
      {[
        [360, 300, -14],
        [1230, 340, 12],
        [480, 520, 8],
        [1130, 560, -10],
      ].map(([x, y, r], i) => (
        <g key={`flutter-${String(x)}`} transform={`translate(${String(x)} ${String(y)}) rotate(${String(r)})`}>
          <g className={animate && i < 3 ? 'animate-realm-page-flutter' : undefined} style={{ animationDelay: `${String(-i * 1.4)}s` }}>
            <rect x="-34" y="-24" width="68" height="48" rx="3" fill={I.paper} opacity="0.85" />
            <path d="M-24 -10 h48 M-24 0 h48 M-24 10 h30" stroke={I.dustyRose} strokeWidth="2" />
          </g>
        </g>
      ))}
      <TopShade colour={I.plum} id="dais-top" />
    </svg>
  )
}
