import { expressionFor, mouthPath } from './expressions'
import type { Expression } from './expressions'

export interface ExpressionFaceProps {
  expression: Expression
  /** Face centre and radius in the parent SVG's units. */
  cx: number
  cy: number
  r: number
  /** Ink for the eyes, brows and mouth. */
  ink: string
  /** Under Still scene the face changes without its small 0.3 s ease. */
  still?: boolean
}

/**
 * The features of a code-drawn face from the shared ExpressionRig table: eyebrows, eyelids and
 * mouth. Decorative (the parent is aria-hidden); the feeling is always also named in words.
 */
export function ExpressionFace({ expression, cx, cy, r, ink, still = false }: ExpressionFaceProps) {
  const p = expressionFor(expression)
  const eyeY = cy - r * 0.12
  const eyeDx = r * 0.36
  const eyeRy = Math.max(r * 0.05, r * 0.13 * p.lid)
  const browY = eyeY - r * (0.28 + p.browLift)
  const browW = r * 0.3
  const ease = still ? undefined : 'all 0.3s ease-in-out'
  return (
    <g data-expression={expression} style={{ transition: ease }}>
      {[-1, 1].map((side) => {
        const ex = cx + side * eyeDx
        // Inner ends lift for a positive brow angle (sad, worried) and drop for a negative one.
        const inner = -side * browW * 0.5
        const lift = Math.tan((p.brow * Math.PI) / 180) * browW * 0.5
        return (
          <g key={`eye-${String(side)}`} data-part="eye">
            <ellipse cx={ex} cy={eyeY} rx={r * 0.1} ry={eyeRy} fill={ink} />
            <path
              data-part="brow"
              d={`M${String(ex + inner)} ${String(browY - lift)} L${String(ex - inner)} ${String(browY + lift)}`}
              stroke={ink}
              strokeWidth={Math.max(1.5, r * 0.07)}
              strokeLinecap="round"
            />
          </g>
        )
      })}
      <path data-part="mouth" d={mouthPath(cx, cy + r * 0.38, r * 0.5, p.mouth, p.mouthOpen)} fill={p.mouthOpen > 0.05 ? ink : 'none'} stroke={ink} strokeWidth={Math.max(1.5, r * 0.06)} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}
