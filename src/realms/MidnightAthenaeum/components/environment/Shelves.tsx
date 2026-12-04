import { ATH_INK as I } from '../../content/palette'
import { archPath } from '../art/arch'
import { ringBand, ringPath, ringY } from '../art/ring'
import { CurvedShelves, Pillar, ShelfCandle } from '../art/roundKit'
import { Doorway } from './Doorway'

/** The far ring's bays, either side of the central doorway. */
const FAR_BAYS: readonly (readonly [number, number])[] = [
  [300, 440],
  [460, 600],
  [620, 712],
  [888, 980],
  [1000, 1140],
  [1160, 1300],
]

/**
 * L2: the far ring of the round library. Curved shelves climb either side of
 * the grand central doorway, under a balcony rail lit by candles, with the
 * scholar statue in its niche above the door. Decorative.
 */
export function FarShelves({ glyphs, doorOpen, animate }: { glyphs: boolean; doorOpen: boolean; animate: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      {/* The upper gallery: a band of dim shelves and a carved rail */}
      <path d={ringBand(280, 1320, 236, 300)} fill={I.stoneShadow} />
      <CurvedShelves x1={300} x2={1300} top={240} bottom={296} rows={1} seed={20} gaps={0.3} far />
      <path d={ringPath(280, 1320, 302)} stroke={I.wood} strokeWidth="12" fill="none" />
      <path d={ringPath(280, 1320, 296)} stroke={I.gold} strokeWidth="2" opacity="0.5" fill="none" />
      {FAR_BAYS.map(([x1, x2], i) => (
        <CurvedShelves key={`far-${String(x1)}`} x1={x1} x2={x2} top={312} bottom={650} rows={6} seed={22 + i} gaps={0.28} far />
      ))}
      {[290, 450, 610, 990, 1150, 1310].map((x) => (
        <Pillar key={`fp-${String(x)}`} x={x} top={304} bottom={656} w={20} far />
      ))}
      {[370, 530, 1070, 1230].map((x, i) => (
        <ShelfCandle key={`fc-${String(x)}`} x={x} y={ringY(x, 312) - 2} s={0.8} flicker={animate && i === 1} />
      ))}
      <Doorway open={doorOpen} />
      {glyphs ? <GoldGlyphs seed={3} area={{ x: 320, y: 330, w: 960, h: 280 }} /> : null}
    </svg>
  )
}

export interface MidShelvesProps {
  /** Letter Hunt done: a row refills with glowing books. */
  refilled: boolean
  glyphs: boolean
  animate: boolean
  fade: string
}

/**
 * L3: the near ring, towering curved bookcases on both sides with warm
 * candles on their shelves, and the little hidden door low on the left. The
 * dormant library has gaps on its shelves. Decorative.
 */
export function MidShelves({ refilled, glyphs, animate, fade }: MidShelvesProps) {
  const gaps = refilled ? 0.1 : 0.32
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-shelf-refilled={String(refilled)}>
      <g style={{ transition: fade }}>
        <CurvedShelves x1={150} x2={270} top={150} bottom={690} rows={8} seed={31} gaps={gaps} glowRows={refilled ? [4] : []} />
        <CurvedShelves x1={1330} x2={1450} top={150} bottom={690} rows={8} seed={32} gaps={gaps} glowRows={refilled ? [3] : []} />
        <CurvedShelves x1={290} x2={420} top={210} bottom={690} rows={7} seed={33} gaps={gaps} glowRows={refilled ? [2] : []} />
        <CurvedShelves x1={1180} x2={1310} top={210} bottom={690} rows={7} seed={34} gaps={gaps} glowRows={refilled ? [5] : []} />
      </g>
      {[140, 280, 430, 1170, 1320, 1460].map((x) => (
        <Pillar key={`mp-${String(x)}`} x={x} top={x < 300 || x > 1300 ? 140 : 200} bottom={700} w={24} />
      ))}
      {[
        [210, 420, true],
        [355, 560, false],
        [1245, 560, false],
        [1390, 420, animate],
        [210, 625, false],
        [1390, 625, false],
      ].map(([x, y, flicker]) => (
        <ShelfCandle key={`mc-${String(x)}-${String(y)}`} x={Number(x)} y={ringY(Number(x), Number(y))} flicker={Boolean(flicker) && animate} />
      ))}
      {/* The hidden door's frame (the door itself is a curiosity) */}
      <path d={`${archPath(380, 500, 44, 64)} Z`} fill={I.woodDark} stroke={I.gold} strokeWidth="2" />
      {glyphs ? <GoldGlyphs seed={9} area={{ x: 160, y: 200, w: 1280, h: 420 }} /> : null}
    </svg>
  )
}

/** Small gold letter shapes tucked on the shelves: the missing words have come home. */
function GoldGlyphs({ seed, area }: { seed: number; area: { x: number; y: number; w: number; h: number } }) {
  const marks = ['M0 10 L5 0 L10 10 M2 6 h6', 'M0 0 V10 h6 a3 3 0 0 0 0 -5 h-6', 'M8 1 a5 5 0 1 0 0 8', 'M0 10 V0 l5 6 l5 -6 V10']
  return (
    <g data-gold-glyphs="">
      {Array.from({ length: 10 }, (_, i) => {
        const x = area.x + ((i * 97 + seed * 31) % area.w)
        const y = area.y + ((i * 53 + seed * 17) % area.h)
        return <path key={`glyph-${String(i)}`} d={marks[i % marks.length]} transform={`translate(${String(x)} ${String(y)}) scale(1.6)`} fill="none" stroke={I.glow} strokeWidth="1.6" strokeLinecap="round" />
      })}
    </g>
  )
}
