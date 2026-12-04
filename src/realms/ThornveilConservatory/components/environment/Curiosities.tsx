import type { CSSProperties } from 'react'

import { THORNVEIL_INK as I } from '../../content/palette'
import { Bloom, Fern } from './kit'

export interface CuriositiesProps {
  poke: { id: string; n: number } | null
  still: boolean
}

/** One-off reactions (transform and opacity only). Under Still scene they show their end state. */
const once = (still: boolean, name: string, ms: number, origin: string, count = 1): CSSProperties =>
  still ? {} : { transformBox: 'fill-box', transformOrigin: origin, animation: `${name} ${String(ms)}ms ease-in-out ${String(count)}${count % 2 === 0 ? ' alternate' : ''}` }

/**
 * The five optional curiosities' sprites and their small reactions (design §5.4). The buttons are
 * the shell's hotspots at the same points; these are only the pictures.
 */
export function Curiosities({ poke, still }: CuriositiesProps) {
  const at = (id: string) => (poke?.id === id ? poke.n : 0)
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-curiosities="">
      {/* Fern in a pot (400, 640): its fronds unroll and curl back */}
      <path d="M380 672 L376 642 H424 L420 672 Z" fill={I.barkLight} stroke={I.bark} strokeWidth="2" />
      <rect x={372} y={636} width={56} height={8} rx={2} fill={I.bark} />
      <g key={`fern-${String(at('fern'))}`} data-poked={String(at('fern') > 0)} style={at('fern') ? once(still, 'realm-plant-sway', 700, '50% 100%', 2) : undefined}>
        <Fern x={400} y={638} size={54} fronds={5} fill={I.mossLight} spread={140} />
      </g>
      {/* Butterfly (1000, 300), resting on a tall stalk: its wings open and close */}
      <path d="M1004 360 C1000 340 1004 320 1000 306" fill="none" stroke={I.forest} strokeWidth="3" />
      <g key={`fly-${String(at('butterfly'))}`} data-poked={String(at('butterfly') > 0)} style={at('butterfly') ? once(still, 'realm-bob', 600, '50% 50%', 4) : undefined}>
        <path d="M1000 300 C984 284 972 292 978 304 C972 314 990 316 1000 304 Z" fill={I.lavender} stroke={I.tealDeep} strokeWidth="1" style={at('butterfly') ? once(still, 'realm-wing-flap', 300, '100% 50%', 6) : undefined} />
        <path d="M1000 300 C1016 284 1028 292 1022 304 C1028 314 1010 316 1000 304 Z" fill={I.lavender} stroke={I.tealDeep} strokeWidth="1" style={at('butterfly') ? once(still, 'realm-wing-flap', 300, '0% 50%', 6) : undefined} />
        <ellipse cx={1000} cy={302} rx={2} ry={8} fill={I.night} />
        <circle cx={988} cy={300} r={2.5} fill={I.glow} />
        <circle cx={1012} cy={300} r={2.5} fill={I.glow} />
      </g>
      {/* Fountain (1180, 560): a tiered stone basin; its water arcs higher and sparkles */}
      <ellipse cx={1180} cy={604} rx={64} ry={14} fill={I.stone} stroke={I.stoneDark} strokeWidth="2" />
      <ellipse cx={1180} cy={600} rx={54} ry={9} fill={I.water} />
      <rect x={1172} y={556} width={16} height={46} fill={I.stone} />
      <ellipse cx={1180} cy={556} rx={30} ry={8} fill={I.stone} stroke={I.stoneDark} strokeWidth="2" />
      <ellipse cx={1180} cy={553} rx={24} ry={5} fill={I.water} />
      <g key={`water-${String(at('fountain'))}`} data-poked={String(at('fountain') > 0)} style={at('fountain') ? once(still, 'realm-bob', 750, '50% 100%', 4) : undefined}>
        <path d={at('fountain') ? 'M1180 552 C1176 510 1150 512 1146 552 M1180 552 C1184 510 1210 512 1214 552' : 'M1180 552 C1178 530 1162 530 1158 552 M1180 552 C1182 530 1198 530 1202 552'} fill="none" stroke={I.turquoise} strokeWidth="3" opacity="0.75" />
        {at('fountain') ? [0, 1, 2, 3].map((k) => <circle key={`sp-${String(k)}`} cx={1156 + k * 16} cy={516 + (k % 2) * 10} r={2.5} fill={I.moon} />) : null}
      </g>
      {/* Mossy statue (320, 440): a kind stone child with a book; a flower blooms on its head */}
      <rect x={292} y={482} width={56} height={22} fill={I.stone} stroke={I.stoneDark} strokeWidth="2" />
      <path d="M300 482 C300 452 310 440 320 440 C330 440 340 452 340 482 Z" fill={I.stoneLight} stroke={I.stone} strokeWidth="2" />
      <circle cx={320} cy={428} r={16} fill={I.stoneLight} stroke={I.stone} strokeWidth="2" />
      <path d="M312 428 q3 3 6 0 M322 428 q3 3 6 0 M314 436 q6 5 12 0" fill="none" stroke={I.stoneDark} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M308 466 H332 V476 H308 Z" fill={I.stone} />
      <ellipse cx={306} cy={478} rx={10} ry={4} fill={I.moss} opacity="0.85" />
      <ellipse cx={332} cy={418} rx={8} ry={4} fill={I.moss} opacity="0.85" />
      {at('statue') ? (
        <g key={`statue-${String(at('statue'))}`} data-poked="true" style={once(still, 'realm-bob', 600, '50% 100%', 2)}>
          <path d="M320 412 V402" stroke={I.forest} strokeWidth="2" />
          <Bloom x={320} y={398} r={9} petals={6} fill={I.rose} heart={I.glow} />
        </g>
      ) : null}
      {/* Hanging planter (880, 190), on a chain from the arching branch above: it swings and drops shining water */}
      <g key={`planter-${String(at('planter'))}`} data-poked={String(at('planter') > 0)} style={at('planter') ? once(still, 'realm-sway', 500, '50% 0%', 4) : undefined}>
        <path d="M880 54 V172" stroke={I.iron} strokeWidth="2" strokeDasharray="4 3" />
        <path d="M856 172 H904 C902 196 890 206 880 206 C870 206 858 196 856 172 Z" fill={I.barkLight} stroke={I.gold} strokeWidth="1.5" />
        <path d="M862 176 C858 196 864 214 860 232 M876 180 C872 204 878 222 874 244 M896 178 C900 198 894 216 900 236" fill="none" stroke={I.emerald} strokeWidth="3" strokeLinecap="round" />
        <Bloom x={880} y={170} r={10} petals={5} fill={I.lavender} heart={I.glow} />
      </g>
      {at('planter')
        ? [0, 1, 2].map((k) => (
            <ellipse key={`drop-${String(at('planter'))}-${String(k)}`} cx={866 + k * 14} cy={still ? 236 : 220} rx={2.5} ry={4} fill={I.turquoise} style={still ? undefined : { animation: `realm-mote-rise ${String(900 + k * 150)}ms ease-in reverse` }} />
          ))
        : null}
    </svg>
  )
}
