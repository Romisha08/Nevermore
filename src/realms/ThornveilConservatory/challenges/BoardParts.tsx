import { THORNVEIL_INK as I } from '../content/palette'
import type { NeedId } from '../content/science'

// Small shared pictures for the Thornveil close-ups. Decorative (aria-hidden); every control that
// uses one also carries its words.

/** A numbered marker for the wordless demo: 1 on the piece, 2 on where it goes (still under Still). */
export function DemoBadge({ step }: { step: 1 | 2 }) {
  return (
    <span
      aria-hidden="true"
      data-demo-step={step}
      className="pointer-events-none absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full font-ui text-body-sm font-extrabold"
      style={{ background: I.amberLight, color: I.night, boxShadow: `0 0 0 3px ${I.gold}` }}
    >
      {step}
    </span>
  )
}

/** The three need glyphs (design §6.10): a soil heap, a droplet and a sun-moon. */
export function NeedGlyph({ need, size = 28, level = 1 }: { need: NeedId; size?: number; level?: 0 | 0.5 | 1 }) {
  const fill = level === 1 ? I.amberLight : level === 0.5 ? I.gold : I.stone
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" data-need-glyph={need} data-level={level}>
      {need === 'soil' ? <path d="M3 26 C6 14 12 10 16 10 C20 10 26 14 29 26 Z" fill={fill} stroke={I.bark} strokeWidth="1.5" /> : null}
      {need === 'water' ? <path d="M16 4 C22 13 25 17 25 21 A9 9 0 0 1 7 21 C7 17 10 13 16 4 Z" fill={fill} stroke={I.tealDeep} strokeWidth="1.5" /> : null}
      {need === 'light' ? (
        <g>
          <circle cx="16" cy="16" r="8" fill={fill} stroke={I.tealDeep} strokeWidth="1.5" />
          <path d="M19 10 A7 7 0 1 0 19 22 A5 6 0 1 1 19 10 Z" fill={I.night} opacity={level === 1 ? 0.35 : 0.2} />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={`ray-${String(a)}`} d="M16 2 V5" stroke={fill} strokeWidth="2" strokeLinecap="round" transform={`rotate(${String(a)} 16 16)`} />
          ))}
        </g>
      ) : null}
    </svg>
  )
}
