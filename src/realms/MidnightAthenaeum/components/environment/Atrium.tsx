import { ATH_INK as I } from '../../content/palette'
import { archPath } from '../art/arch'
import { Glow, Sparkles } from '../art/libraryKit'

const SIGIL = { x: 800, y: 140, r: 100 }

/** One arm of the sigil: a leaf-and-scroll flourish pointing up from the centre. */
const ARM = 'M0 -18 C-14 -34 -30 -40 -22 -62 C-34 -66 -40 -84 -26 -96 C-18 -88 -10 -88 -6 -100 L0 -112 L6 -100 C10 -88 18 -88 26 -96 C40 -84 34 -66 22 -62 C30 -40 14 -34 0 -18 Z'

/**
 * L0: the inside of the great dome. Carved ribs rise to the crown, and at its
 * heart hangs the round stained-glass sigil, glowing turquoise. It is dimmer
 * while the library sleeps and blazes, ringed in gold, once the stories wake
 * (`lit`). Decorative.
 */
export function StainedGlass({ lit, fade }: { lit: boolean; fade: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="ath-dome" cx="0.5" cy="0.2" r="0.8">
          <stop offset="0" stopColor={I.teal} />
          <stop offset="0.45" stopColor={I.tealDeep} />
          <stop offset="1" stopColor={I.stoneShadow} />
        </radialGradient>
        <radialGradient id="ath-sigil-glass" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={I.sigil} stopOpacity={lit ? 0.75 : 0.5} />
          <stop offset="0.7" stopColor={I.teal} />
          <stop offset="1" stopColor={I.tealDeep} />
        </radialGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="1100" fill="url(#ath-dome)" />
      {/* Ribs of the dome, converging on the crown */}
      {Array.from({ length: 13 }, (_, i) => {
        const x = -160 + i * 160
        return <path key={`rib-${String(i)}`} d={`M800 -260 Q${String(800 + (x - 800) * 0.55)} 40 ${String(x)} 520`} fill="none" stroke={I.stone} strokeWidth={i === 6 ? 0 : 14} opacity="0.55" />
      })}
      {[90, 300].map((y) => (
        <path key={`ring-${String(y)}`} d={`M-100 ${String(y + 120)} Q800 ${String(y - 120)} 1700 ${String(y + 120)}`} fill="none" stroke={I.stone} strokeWidth="10" opacity="0.45" />
      ))}
      <Sparkles seed={5} count={26} area={{ x: 420, y: 0, w: 760, h: 380 }} colour={I.sigil} size={1.3} />
      {/* The sigil window */}
      <Glow x={SIGIL.x} y={SIGIL.y} r={SIGIL.r * 2.6} colour={I.sigil} strength={lit ? 0.75 : 0.5} />
      <g data-glass-lit={String(lit)} style={{ transition: fade }}>
        <circle cx={SIGIL.x} cy={SIGIL.y} r={SIGIL.r + 22} fill={I.stone} />
        <circle cx={SIGIL.x} cy={SIGIL.y} r={SIGIL.r + 22} fill="none" stroke={lit ? I.gold : I.stoneLight} strokeWidth="5" />
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={`bead-${String(i)}`} cx={SIGIL.x + Math.cos((i / 24) * Math.PI * 2) * (SIGIL.r + 11)} cy={SIGIL.y + Math.sin((i / 24) * Math.PI * 2) * (SIGIL.r + 11)} r="3" fill={lit ? I.glow : I.stoneLight} />
        ))}
        <circle cx={SIGIL.x} cy={SIGIL.y} r={SIGIL.r} fill="url(#ath-sigil-glass)" />
        <g transform={`translate(${String(SIGIL.x)} ${String(SIGIL.y)}) scale(0.86)`} fill={I.sigil} stroke={I.ghost} strokeOpacity="0.35" strokeWidth="1.5" opacity={lit ? 1 : 0.85}>
          {[0, 90, 180, 270].map((a) => (
            <path key={`arm-${String(a)}`} d={ARM} transform={`rotate(${String(a)})`} />
          ))}
          {[45, 135, 225, 315].map((a) => (
            <path key={`leaf-${String(a)}`} d="M0 -30 C-10 -44 -8 -58 0 -66 C8 -58 10 -44 0 -30 Z" transform={`rotate(${String(a)})`} opacity="0.8" />
          ))}
          <circle r="16" fill={lit ? I.ghost : I.seaGlass} />
          <circle r="8" fill={I.sigil} />
        </g>
        {/* Leading between the glass panes */}
        <circle cx={SIGIL.x} cy={SIGIL.y} r={SIGIL.r} fill="none" stroke={I.tealDeep} strokeWidth="4" />
      </g>
    </svg>
  )
}

/**
 * L1: two great carved pointed arches frame the dome, resting on the ring of
 * pillars, and two small books drift high up in the turquoise air. Decorative.
 */
export function AtriumTop({ animate }: { animate: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      {/* The outer arch, a broad carved band */}
      <path d={`M-100 -100 H1700 V520 H-100 Z ${archPath(800, 520, 1240, 640)} Z`} fill={I.stoneShadow} fillRule="evenodd" opacity="0.92" />
      <path d={archPath(800, 520, 1240, 640)} fill="none" stroke={I.wood} strokeWidth="34" />
      <path d={archPath(800, 520, 1240, 640)} fill="none" stroke={I.gold} strokeWidth="3" opacity="0.6" transform="translate(0 -14)" />
      <path d={archPath(800, 520, 1180, 600)} fill="none" stroke={I.woodLight} strokeWidth="4" opacity="0.5" />
      {/* Carved rosettes along the arch */}
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8
        const angle = Math.PI * (1 - t)
        return <circle key={`ros-${String(i)}`} cx={800 + Math.cos(angle) * 600} cy={190 - Math.sin(angle) * 260} r="9" fill={I.gold} opacity="0.55" />
      })}
      {/* Two small books drifting high in the dome */}
      {[
        [1170, 190, 0.8, 12],
        [640, 96, 0.55, -10],
      ].map(([x, y, s, r], i) => (
        <g key={`sky-book-${String(x)}`} transform={`translate(${String(x)} ${String(y)}) rotate(${String(r)}) scale(${String(s)})`} opacity="0.85">
          <g className={animate && i === 0 ? 'animate-realm-bob-slow' : undefined}>
            <Glow x={0} y={0} r={60} colour={I.glow} strength={0.4} />
            <path d="M0 -6 C-14 -16 -36 -16 -48 -8 V14 C-36 6 -14 6 0 16 Z" fill={I.ivory} />
            <path d="M0 -6 C14 -16 36 -16 48 -8 V14 C36 6 14 6 0 16 Z" fill={I.paperMid} />
            <path d="M-50 -8 V18 C-36 10 -14 10 0 20 C14 10 36 10 50 18 V-8" fill="none" stroke={I.ember} strokeWidth="4" />
          </g>
        </g>
      ))}
    </svg>
  )
}
