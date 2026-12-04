import type { CSSProperties } from 'react'

import { ATH_INK as I } from '../../content/palette'
import { CurvedShelves, Pillar, ShelfCandle } from '../art/roundKit'
import { ringY } from '../art/ring'

/**
 * L5: the nearest ring, towering curved bookcases at the very edges that
 * frame the room, with warm candles in their shelves. Decorative.
 */
export function NearCases() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <CurvedShelves x1={-60} x2={120} top={40} bottom={760} rows={9} seed={41} gaps={0.06} />
      <CurvedShelves x1={1480} x2={1660} top={40} bottom={760} rows={9} seed={42} gaps={0.06} />
      <Pillar x={130} top={30} bottom={780} w={30} />
      <Pillar x={1470} top={30} bottom={780} w={30} />
      {[
        [60, 300],
        [40, 540],
        [1540, 300],
        [1560, 540],
      ].map(([x, y]) => (
        <ShelfCandle key={`nc-${String(x)}-${String(y)}`} x={x} y={ringY(x, y)} s={1.2} />
      ))}
    </svg>
  )
}

/** L6: just a few old manuscripts in the bottom corners, kept clear of the books. Decorative. */
export function ForegroundStacks() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      {[
        [70, 862, 150, I.burgundy],
        [100, 838, 130, I.teal],
        [1480, 858, 160, I.plum],
        [1460, 832, 130, I.ember],
        [1500, 808, 110, I.wood],
      ].map(([x, y, w, c]) => (
        <g key={`fs-${String(x)}-${String(y)}`}>
          <rect x={Number(x) - Number(w) / 2} y={Number(y)} width={Number(w)} height="22" rx="3" fill={String(c)} />
          <rect x={Number(x) - Number(w) / 2} y={Number(y) + 4} width={Number(w)} height="2.5" fill={I.gold} opacity="0.7" />
        </g>
      ))}
      <g transform="translate(180 860) rotate(-8)">
        <path d="M0 0 c-16 -9 -36 -9 -50 -2 v18 c14 -7 34 -7 50 2 Z" fill={I.paperDark} />
        <path d="M0 0 c16 -9 36 -9 50 -2 v18 c-14 -7 -34 -7 -50 2 Z" fill={I.paperMid} />
      </g>
    </svg>
  )
}

/** Level 3: paper birds made of pages circling the dome. */
export function PageBirds({ animate }: { animate: boolean }) {
  const birds = [
    [560, 300],
    [700, 240],
    [900, 230],
    [1050, 290],
    [620, 380],
    [1000, 370],
  ]
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" data-page-birds={birds.length}>
      {birds.map(([x, y], i) => (
        <g key={`bird-${String(x)}`} transform={`translate(${String(x)} ${String(y)})`}>
          <g className={animate ? 'animate-realm-bob-slow' : undefined} style={{ '--bob': '-14px', animationDelay: `${String(-i * 1.1)}s` } as CSSProperties}>
            <path d="M0 0 L-22 -10 L-4 4 Z" fill={I.paper} className={animate ? 'animate-realm-wing-flap' : undefined} style={{ transformOrigin: '0 0', transformBox: 'view-box' }} />
            <path d="M0 0 L22 -10 L4 4 Z" fill={I.paperMid} />
            <path d="M-4 4 L0 0 L4 4 L0 8 Z" fill={I.gold} />
          </g>
        </g>
      ))}
    </svg>
  )
}
