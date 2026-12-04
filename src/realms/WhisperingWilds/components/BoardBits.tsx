import { WILDS_INK } from '../content/palette'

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

/** One lit stretch of path per finished round. Decorative; the round dots carry the meaning. */
export function PathProgress({ lit, total }: { lit: number; total: number }) {
  return (
    <svg aria-hidden="true" data-path-progress={lit} viewBox={`0 0 ${String(total * 40)} 12`} className="h-3 w-40">
      {Array.from({ length: total }, (_, i) => (
        <rect
          key={`seg-${String(i)}`}
          x={i * 40 + 2}
          y="2"
          width="36"
          height="8"
          rx="4"
          fill={i < lit ? WILDS_INK.cyan : WILDS_INK.midnight}
          stroke={WILDS_INK.steel}
          strokeWidth="1"
        />
      ))}
    </svg>
  )
}

/**
 * The way the path runs, drawn above the stones: a small START headstone,
 * golden pawprints, then the Whispering Tree. Decorative; the instruction
 * says the same in words.
 */
export function TrailDirection() {
  return (
    <svg aria-hidden="true" data-trail-direction="" viewBox="0 0 360 44" className="h-11 w-80 max-w-full">
      <path d="M8 42 V18 Q8 10 14 7 L20 2 L26 7 Q32 10 32 18 V42 Z" fill={WILDS_INK.steel} stroke={WILDS_INK.cyan} strokeWidth="1.5" />
      <text x="20" y="27" textAnchor="middle" fontSize="7" fontWeight="700" className="font-ui" fill={WILDS_INK.gold}>
        START
      </text>
      {[64, 104, 144, 184, 224, 264].map((x, i) => (
        <g key={x} transform={`translate(${String(x)} ${String(i % 2 ? 18 : 28)}) rotate(90)`} opacity="0.85">
          <ellipse cx="0" cy="2" rx="3.4" ry="4.4" fill={WILDS_INK.gold} />
          {[-3.4, 0, 3.4].map((dx) => (
            <circle key={dx} cx={dx} cy="-5" r="1.5" fill={WILDS_INK.gold} />
          ))}
        </g>
      ))}
      <path d="M290 22 l10 -6 v12 z" fill={WILDS_INK.amberLight} />
      <path d="M326 42 V26 M326 30 C316 24 312 14 318 8 C324 2 334 4 336 12 C340 22 332 26 326 30" fill={WILDS_INK.forest} stroke={WILDS_INK.cyan} strokeWidth="1.5" />
    </svg>
  )
}
