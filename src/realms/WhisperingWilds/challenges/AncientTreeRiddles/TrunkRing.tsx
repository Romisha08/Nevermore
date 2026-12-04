import { WILDS_INK } from '../../content/palette'

const SYMBOLS = ['M12 4l2 6h-4z', 'M7 12a5 5 0 1 0 10 0', 'M6 7l12 10M18 7 6 17', 'M12 5v14M7 10l5-5 5 5']

/** The four carved runes on the trunk ring; one glows green per solved riddle. Decorative. */
export function TrunkRing({ lit }: { lit: number }) {
  return (
    <svg aria-hidden="true" data-trunk-ring={lit} viewBox="0 0 120 120" className="h-24 w-24">
      <circle cx="60" cy="60" r="56" fill={WILDS_INK.bark} />
      <circle cx="60" cy="60" r="52" fill={WILDS_INK.emeraldDeep} stroke={WILDS_INK.emerald} strokeWidth="3" />
      <circle cx="60" cy="60" r="20" fill={WILDS_INK.forest} stroke={WILDS_INK.lime} strokeOpacity="0.6" strokeWidth="2" />
      {SYMBOLS.map((d, i) => {
        const angle = (i / SYMBOLS.length) * Math.PI * 2 - Math.PI / 2
        const x = 60 + Math.cos(angle) * 34 - 12
        const y = 60 + Math.sin(angle) * 34 - 12
        const on = i < lit
        return (
          <g key={`sym-${String(i)}`} data-symbol-lit={String(on)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <circle cx="12" cy="12" r="12" fill={on ? WILDS_INK.runeGreen : WILDS_INK.emeraldDeep} opacity={on ? 0.3 : 1} />
            <path d={d} fill="none" stroke={on ? WILDS_INK.runeGreen : WILDS_INK.lime} strokeOpacity={on ? 1 : 0.45} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )
      })}
    </svg>
  )
}
