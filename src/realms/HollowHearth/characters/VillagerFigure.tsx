import { ExpressionFace, expressionFor } from '@ui/ExpressionRig'
import type { Expression } from '@ui/ExpressionRig'

import { HEARTH_INK as I } from '../content/palette'
import { CAST } from './cast'
import type { VillagerId } from './cast'

export interface VillagerFigureProps {
  id: VillagerId
  /** Feet position in the parent SVG's units. */
  x: number
  y: number
  /** Overall scale (an adult is about 160 units tall at 1). */
  scale?: number
  expression?: Expression
  still?: boolean
  /** Faces left instead of right (the drawing is mirrored). */
  flip?: boolean
}

/**
 * One code-drawn villager (design §7.6): their own proportions, clothes and posture habit, with a
 * face from the shared ExpressionRig. Decorative; the parent names them in words.
 */
export function VillagerFigure({ id, x, y, scale = 1, expression = 'calm', still = false, flip = false }: VillagerFigureProps) {
  const v = CAST[id]
  const p = expressionFor(expression)
  const h = 160 * v.height
  const headR = v.age === 'child' ? 22 : 19
  const lean = v.restLean + p.lean
  const shoulders = h * 0.62
  const transition = still ? undefined : 'transform 0.4s ease-in-out'
  return (
    <g data-villager={id} data-expression={expression} transform={`translate(${String(x)} ${String(y)}) scale(${String(flip ? -scale : scale)} ${String(scale)})`}>
      <ellipse cx="0" cy="2" rx={h * 0.22} ry="5" fill={I.night} opacity="0.4" />
      <g style={{ transformBox: 'view-box', transformOrigin: '0px 0px', transform: `rotate(${String(lean)}deg)`, transition }}>
        {/* Legs and a long coat or dress */}
        <path d={`M${String(-h * 0.08)} 0 V${String(-h * 0.25)} M${String(h * 0.08)} 0 V${String(-h * 0.25)}`} stroke={I.ink} strokeWidth={h * 0.06} strokeLinecap="round" />
        <path d={`M${String(-h * 0.2)} ${String(-h * 0.2)} C${String(-h * 0.18)} ${String(-shoulders)} ${String(h * 0.18)} ${String(-shoulders)} ${String(h * 0.2)} ${String(-h * 0.2)} Z`} fill={v.coat} stroke={I.ink} strokeOpacity="0.5" strokeWidth="2" />
        <path d={`M0 ${String(-shoulders + 4)} V${String(-h * 0.22)}`} stroke={v.trim} strokeWidth="3" opacity="0.8" />
        {/* Arms: lifted for happy and excited, close for worried and lonely */}
        {[-1, 1].map((side) => {
          const up = p.mouth > 0.6 ? -0.35 : p.lean < -3 ? 0.1 : 0
          return (
            <path
              key={`arm-${String(side)}`}
              d={`M${String(side * h * 0.14)} ${String(-shoulders + 8)} Q${String(side * h * 0.26)} ${String(-h * (0.45 - up))} ${String(side * h * (0.2 + Math.abs(up) * 0.2))} ${String(-h * (0.3 + up))}`}
              fill="none"
              stroke={v.coat}
              strokeWidth={h * 0.07}
              strokeLinecap="round"
            />
          )
        })}
        <g style={{ transformBox: 'view-box', transformOrigin: `0px ${String(-shoulders)}px`, transform: `rotate(${String(p.tilt)}deg)`, transition }}>
          <circle cx="0" cy={-shoulders - headR + 2} r={headR} fill={v.skin} />
          <path d={`M${String(-headR)} ${String(-shoulders - headR)} C${String(-headR)} ${String(-shoulders - headR * 2.3)} ${String(headR)} ${String(-shoulders - headR * 2.3)} ${String(headR)} ${String(-shoulders - headR)} C${String(headR * 0.4)} ${String(-shoulders - headR * 1.6)} ${String(-headR * 0.4)} ${String(-shoulders - headR * 1.6)} ${String(-headR)} ${String(-shoulders - headR)} Z`} fill={v.hair} />
          <ExpressionFace expression={expression} cx={0} cy={-shoulders - headR + 2} r={headR} ink={I.ink} still={still} />
          {id === 'tobias' ? <path d={`M${String(-headR - 4)} ${String(-shoulders - headR * 1.7)} H${String(headR + 4)}`} stroke={I.ink} strokeWidth="4" strokeLinecap="round" /> : null}
        </g>
      </g>
    </g>
  )
}
