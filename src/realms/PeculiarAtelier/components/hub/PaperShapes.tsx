import type { CSSProperties } from 'react'

import { HUB_INK as I } from '../../content/palette'
import { Layer } from './Backdrop'

const SHAPES = [
  { x: 360, y: 140, c: I.rose },
  { x: 520, y: 220, c: I.cream },
  { x: 680, y: 120, c: I.amber },
  { x: 980, y: 200, c: I.glass },
  { x: 1120, y: 120, c: I.rose },
  { x: 1260, y: 230, c: I.cream },
  { x: 860, y: 90, c: I.copper },
  { x: 440, y: 300, c: I.glass },
] as const

/** Level 3 (design §5.5): confetti-like paper shapes drift, slow and soft (8 s, transform only). */
export function PaperShapes({ count, animate }: { count: number; animate: boolean }) {
  return (
    <Layer name="paper-shapes">
      {SHAPES.slice(0, count).map((s, k) => (
        <g key={`paper-${String(k)}`} data-paper-shape={k} className={animate ? 'animate-realm-leaf-drift' : undefined} style={{ '--drift-x': `${String(k % 2 ? 20 : -18)}px`, '--drift-y': '30px', '--drift-turn': `${String(k % 2 ? 30 : -26)}deg`, animationDelay: `${String(-k * 0.9)}s` } as CSSProperties}>
          {k % 3 === 0 ? <path d={`M${String(s.x)} ${String(s.y)} l10 -14 l10 14 Z`} fill={s.c} /> : k % 3 === 1 ? <rect x={s.x} y={s.y} width="14" height="10" rx="2" fill={s.c} transform={`rotate(18 ${String(s.x)} ${String(s.y)})`} /> : <path d={`M${String(s.x)} ${String(s.y)} c6 -10 16 -10 16 0 c0 10 -16 10 -16 0 Z`} fill={s.c} />}
        </g>
      ))}
    </Layer>
  )
}
