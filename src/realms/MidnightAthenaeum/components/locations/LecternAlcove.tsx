import { ATH_INK as I } from '../../content/palette'
import { archPath } from '../art/arch'
import { Bookcase, Candle, Glow } from '../art/libraryKit'
import { TopShade } from './TopShade'

const FRIEZE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/**
 * The Letter Hunt's room (warm amber and burgundy): a candlelit reading
 * alcove under a carved arch. An alphabet frieze runs round the arch, curved
 * shelves of red and gold books close in on both sides, a hanging lantern
 * glows over the carved lectern, and candles stand on the window ledge.
 */
export function LecternAlcove({ animate }: { animate: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-location="letter-hunt">
      <defs>
        <radialGradient id="alcove-air" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor={I.ember} />
          <stop offset="0.5" stopColor={I.burgundy} />
          <stop offset="1" stopColor={I.woodDark} />
        </radialGradient>
      </defs>
      <rect x="-100" y="-100" width="1800" height="1100" fill="url(#alcove-air)" />
      {/* The deep arch with its alphabet frieze */}
      <path d={`${archPath(800, 900, 1000, 860)} Z`} fill={I.woodDark} opacity="0.55" />
      <path d={archPath(800, 900, 1000, 860)} fill="none" stroke={I.gold} strokeWidth="14" />
      <path d={archPath(800, 900, 1060, 900)} fill="none" stroke={I.wood} strokeWidth="26" />
      {Array.from(FRIEZE).map((_, i) => {
        const t = i / (FRIEZE.length - 1)
        const angle = Math.PI * (1 - t)
        return <circle key={`fr-${String(i)}`} cx={800 + Math.cos(angle) * 520} cy={420 - Math.sin(angle) * 380} r="9" fill={i % 2 ? I.honey : I.amberLight} opacity="0.75" />
      })}
      {/* A tall window behind, with a warm moon */}
      <path d={`${archPath(800, 520, 240, 340)} Z`} fill={I.plum} stroke={I.gold} strokeWidth="6" />
      <circle cx="840" cy="300" r="40" fill={I.honey} opacity="0.7" />
      <path d="M800 180 V520 M680 380 H920" stroke={I.woodDark} strokeWidth="8" />
      <rect x="660" y="520" width="280" height="20" fill={I.woodLight} />
      {[700, 760, 840, 900].map((x, i) => (
        <Candle key={`ledge-${String(x)}`} x={x} y={518} s={1.1} animate={animate && i % 2 === 0} />
      ))}
      {/* Curved shelves of red and gold books */}
      <Bookcase x={60} y={120} w={300} h={700} rows={7} seed={61} gaps={0} glowRows={[2]} />
      <Bookcase x={1240} y={120} w={300} h={700} rows={7} seed={62} gaps={0} glowRows={[4]} />
      {/* The hanging lantern */}
      <path d="M800 0 V150" stroke={I.gold} strokeWidth="4" />
      <Glow x={800} y={190} r={180} colour={I.glow} strength={0.7} />
      <path d="M770 160 H830 L842 220 H758 Z" fill={I.amberLight} opacity="0.85" stroke={I.gold} strokeWidth="5" />
      <path d="M758 220 H842 L828 236 H772 Z" fill={I.gold} />
      {/* The carved lectern the book rests on */}
      <path d="M700 900 L740 690 H860 L900 900 Z" fill={I.wood} />
      <path d="M640 690 H960 L930 640 H670 Z" fill={I.woodLight} stroke={I.gold} strokeWidth="3" />
      <path d="M760 700 L740 900 M840 700 L860 900" stroke={I.gold} strokeWidth="2" opacity="0.5" />
      <TopShade colour={I.woodDark} id="alcove-top" />
    </svg>
  )
}
