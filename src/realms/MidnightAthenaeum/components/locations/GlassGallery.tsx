import { ATH_INK as I } from '../../content/palette'
import { archPath } from '../art/arch'
import { Glow, Sparkles } from '../art/libraryKit'
import { TopShade } from './TopShade'

/**
 * Words Come Alive's room (cool teal and silver): the moonlit glass gallery.
 * Tall arched windows pour moonlight over a long reading desk lined with
 * bell jars, and hanging glass globes glow sea-green.
 */
export function GlassGallery({ animate }: { animate: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-location="words-come-alive">
      <defs>
        <linearGradient id="gallery-air" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={I.tealDeep} />
          <stop offset="0.6" stopColor={I.teal} />
          <stop offset="1" stopColor={I.tealDeep} />
        </linearGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="1100" fill="url(#gallery-air)" />
      <Sparkles seed={71} count={30} area={{ x: 0, y: 0, w: 1600, h: 360 }} colour={I.moon} size={1.3} />
      {/* Five tall arched windows full of moonlight */}
      {[240, 520, 800, 1080, 1360].map((x, i) => (
        <g key={`win-${String(x)}`}>
          <path d={`${archPath(x, 640, 180, 520)} Z`} fill={I.mist} opacity={i === 2 ? 0.5 : 0.32} />
          <path d={archPath(x, 640, 180, 520)} fill="none" stroke={I.moon} strokeWidth="8" opacity="0.7" />
          <path d={`M${String(x)} 140 V640 M${String(x - 90)} 400 H${String(x + 90)}`} stroke={I.tealDeep} strokeWidth="6" />
          <path d={`M${String(x - 70)} 640 L${String(x - 200)} 900 H${String(x + 120)} L${String(x + 70)} 640 Z`} fill={I.moon} opacity="0.06" />
        </g>
      ))}
      {/* Hanging glass globes */}
      {[380, 660, 940, 1220].map((x, i) => (
        <g key={`globe-${String(x)}`}>
          <path d={`M${String(x)} 0 V${String(120 + (i % 2) * 40)}`} stroke={I.moon} strokeWidth="2" />
          <Glow x={x} y={150 + (i % 2) * 40} r={70} colour={I.seaGlass} strength={0.55} />
          <circle cx={x} cy={150 + (i % 2) * 40} r="22" fill={I.seaGlass} opacity="0.5" stroke={I.moon} strokeWidth="2" className={animate && i % 2 === 0 ? 'animate-realm-glint' : undefined} />
        </g>
      ))}
      {/* The long reading desk with bell jars at each end */}
      <rect x="120" y="730" width="1360" height="34" rx="6" fill={I.wood} />
      <path d="M120 730 H1480" stroke={I.moon} strokeWidth="3" opacity="0.6" />
      <path d="M200 764 V900 M1400 764 V900 M800 764 V900" stroke={I.woodDark} strokeWidth="22" />
      {[190, 300, 1300, 1410].map((x) => (
        <g key={`jar-${String(x)}`}>
          <rect x={x - 34} y="718" width="68" height="12" rx="3" fill={I.woodLight} />
          <path d={`M${String(x - 30)} 718 V650 a30 30 0 0 1 60 0 V718 Z`} fill={I.seaGlass} opacity="0.18" stroke={I.moon} strokeWidth="2" />
          <circle cx={x} cy="684" r="10" fill={I.mossLight} opacity="0.6" />
        </g>
      ))}
      <TopShade colour={I.tealDeep} id="gallery-top" />
    </svg>
  )
}
