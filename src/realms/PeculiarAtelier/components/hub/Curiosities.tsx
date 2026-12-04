import type { CSSProperties } from 'react'

import { HUB_INK as I } from '../../content/palette'
import { Layer } from './Backdrop'

export interface CuriositiesProps {
  poke: { id: string; n: number } | null
  still: boolean
}

/** One-off reactions (transform and opacity only). Under Still scene they show their end state. */
const once = (still: boolean, name: string, ms: number, origin: string, count = 1): CSSProperties =>
  still ? {} : { transformBox: 'fill-box', transformOrigin: origin, animation: `${name} ${String(ms)}ms ease-in-out ${String(count)}${count % 2 === 0 ? ' alternate' : ''}` }

/**
 * The five optional curiosities' sprites and their small reactions (design §5.5). The buttons are
 * the shell's hotspots at the same points; these are only the pictures.
 */
export function Curiosities({ poke, still }: CuriositiesProps) {
  const at = (id: string) => (poke?.id === id ? poke.n : 0)
  return (
    <Layer name="curiosities">
      {/* Weather vane (1180, 230) on the tower roof: it spins, and its little bird flaps */}
      <path d="M1180 290 V236" stroke={I.copperDark} strokeWidth="4" />
      <path d="M1150 290 L1180 270 L1210 290 Z" fill={I.stone} />
      <g key={`vane-${String(at('weather-vane'))}`} data-poked={String(at('weather-vane') > 0)} style={at('weather-vane') ? once(still, 'realm-gear-spin', 900, '50% 50%') : undefined}>
        <path d="M1150 232 H1210 M1206 226 L1214 232 L1206 238" fill="none" stroke={I.copper} strokeWidth="3" strokeLinecap="round" />
        <g style={at('weather-vane') ? once(still, 'realm-wing-flap', 300, '50% 100%', 4) : undefined}>
          <path d="M1164 228 C1170 216 1182 216 1186 226 C1180 224 1172 226 1164 228 Z" fill={I.copper} />
        </g>
      </g>
      {/* Bell on a string (400, 330), hung from the scaffold beam: it swings and rings */}
      <g key={`bell-${String(at('bell'))}`} data-poked={String(at('bell') > 0)} style={at('bell') ? once(still, 'realm-sway', 400, '50% 0%', 4) : undefined}>
        <path d="M400 300 V318" stroke={I.cream} strokeWidth="2" />
        <path d="M386 344 C386 326 392 318 400 318 C408 318 414 326 414 344 H418 V348 H382 V344 Z" fill={I.copper} stroke={I.copperDark} strokeWidth="2" />
        <circle cx="400" cy="352" r="4" fill={I.copperDark} />
      </g>
      {at('bell') ? <path key={`ting-${String(at('bell'))}`} d="M424 326 l10 -6 M426 340 l12 0 M376 326 l-10 -6" stroke={I.glow} strokeWidth="2.5" strokeLinecap="round" style={once(still, 'realm-glint', 600, '50% 50%', 2)} /> : null}
      {/* Sketchbook (1230, 640) on a side table: its pages flip and the doodles wiggle */}
      <path d="M1186 672 H1274 M1194 672 V720 M1266 672 V720" stroke={I.woodDark} strokeWidth="6" />
      <rect x="1196" y="638" width="68" height="32" rx="2" fill={I.cream} stroke={I.copperDark} strokeWidth="2" />
      <path d="M1230 638 V670" stroke={I.copperDark} strokeWidth="2" />
      <g key={`book-${String(at('sketchbook'))}`} data-poked={String(at('sketchbook') > 0)}>
        <path d="M1230 640 L1262 636 V666 L1230 670 Z" fill={I.cream} stroke={I.dusk} strokeWidth="1.5" style={at('sketchbook') ? once(still, 'realm-page-flutter', 300, '0% 50%', 6) : undefined} />
        <g style={at('sketchbook') ? once(still, 'realm-sway', 300, '50% 50%', 6) : undefined}>
          <path d="M1204 656 C1208 646 1216 646 1220 656 M1238 652 l6 -6 l6 6 l-6 6 Z" fill="none" stroke={I.plum} strokeWidth="2" />
        </g>
      </g>
      {/* Paint jar (330, 700): a drop of colour rises as a floating blob and pops into glints */}
      <path d="M310 724 V694 H350 V724 C350 732 310 732 310 724 Z" fill={I.glass} fillOpacity="0.6" stroke={I.cream} strokeWidth="2" />
      <path d="M312 704 H348 V724 C348 730 312 730 312 724 Z" fill={I.rose} />
      <rect x="306" y="688" width="48" height="8" rx="3" fill={I.copper} />
      {at('paint-jar') ? (
        <g key={`blob-${String(at('paint-jar'))}`} data-poked="true">
          <ellipse cx="330" cy={still ? 640 : 690} rx="10" ry="12" fill={I.rose} style={still ? undefined : { animation: 'realm-mote-rise 1.4s ease-out 1 both', '--mote-y': '-60px', '--mote-x': '4px', '--mote-glow': '1' } as CSSProperties} />
          {[0, 1, 2].map((k) => (
            <circle key={`glint-${String(k)}`} cx={318 + k * 12} cy={628 - (k % 2) * 10} r="3" fill={I.glow} style={still ? undefined : { animation: `realm-glint 0.4s ease-in-out ${String(1.1 + k * 0.08)}s 2 alternate both` }} />
          ))}
        </g>
      ) : null}
      {/* Balloon crate (1020, 720): a small balloon floats up and away, and a new one fills */}
      <rect x="984" y="716" width="72" height="44" rx="4" fill={I.wood} stroke={I.woodDark} strokeWidth="3" />
      <path d="M984 738 H1056" stroke={I.woodDark} strokeWidth="2" />
      <g key={`balloon-${String(at('balloon-crate'))}`} data-poked={String(at('balloon-crate') > 0)}>
        {at('balloon-crate') && !still ? (
          <g style={{ animation: 'realm-mote-rise 2.4s ease-out 1 both', '--mote-y': '-140px', '--mote-x': '30px', '--mote-glow': '1' } as CSSProperties}>
            <ellipse cx="1020" cy="690" rx="14" ry="18" fill={I.amberLight} stroke={I.copperDark} strokeWidth="2" />
            <path d="M1020 708 V722" stroke={I.cream} strokeWidth="1.5" />
          </g>
        ) : null}
        <g style={at('balloon-crate') ? once(still, 'realm-bob', 1200, '50% 100%') : undefined}>
          <ellipse cx="1012" cy="700" rx="12" ry="15" fill={I.rose} stroke={I.plum} strokeWidth="2" />
          <path d="M1012 715 V722" stroke={I.cream} strokeWidth="1.5" />
          <ellipse cx="1034" cy="704" rx="10" ry="13" fill={I.glass} stroke={I.plum} strokeWidth="2" />
        </g>
      </g>
    </Layer>
  )
}
