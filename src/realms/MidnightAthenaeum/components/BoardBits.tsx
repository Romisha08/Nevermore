import { ATH_INK as I } from '../content/palette'

/** A numbered marker for "Show me how" (1 = this one, 2 = there). Shape and number, not colour. */
export function DemoBadge({ step }: { step: 1 | 2 }) {
  return (
    <span
      aria-hidden="true"
      data-demo={step}
      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-lantern-amber-light bg-night-deep font-ui text-body-sm font-bold text-lantern-amber-light"
    >
      {step}
    </span>
  )
}

/**
 * The little shelf above a board: one book lands on it, glowing, for every
 * finished round. Decorative; the round dots in the frame carry the meaning.
 */
export function ShelfProgress({ filled, total, colour }: { filled: number; total: number; colour: string }) {
  return (
    <svg aria-hidden="true" data-shelf-progress={filled} viewBox={`0 0 ${String(total * 26 + 16)} 40`} className="h-10 w-44">
      <rect x="0" y="32" width={total * 26 + 16} height="6" rx="2" fill={I.woodLight} />
      <rect x="0" y="36" width={total * 26 + 16} height="2" fill={I.woodDark} />
      {Array.from({ length: total }, (_, i) => {
        const on = i < filled
        return (
          <g key={`shelf-${String(i)}`} transform={`translate(${String(10 + i * 26)} 0)`}>
            {on ? <circle cx="9" cy="18" r="14" fill={colour} opacity="0.25" /> : null}
            <rect x="0" y={on ? 6 : 22} width="18" height={on ? 26 : 10} rx="2" fill={on ? colour : I.woodDark} stroke={on ? I.gold : I.wood} strokeWidth="1.5" />
            {on ? <path d="M4 12 h10 M4 26 h10" stroke={I.gold} strokeWidth="1.4" /> : null}
          </g>
        )
      })}
    </svg>
  )
}
