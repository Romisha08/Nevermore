import { COLOUR_ART, COLOURS } from '../../content/colours'
import type { ColourId, PatternId } from '../../content/colours'
import { HUB_INK as I } from '../../content/palette'

/** The light ink a pattern is drawn in: cream on dark colours, plum on light ones. */
function inkOn(colour: ColourId): string {
  const light: readonly ColourId[] = ['white', 'cream', 'yellow', 'mint', 'light-blue', 'peach', 'pink', 'lavender']
  return light.includes(colour) ? I.plum : I.cream
}

export interface PatternDefProps {
  id: string
  colour: ColourId
  /** Tile size in user units. */
  size?: number
}

/**
 * An SVG pattern fill: the colour, its own pattern (spots, stripes, stars, waves, dots, checks,
 * zigzag or rings) and, for deep shades, a darker band, so a colour is always also a shape.
 */
export function PatternDef({ id, colour, size = 16 }: PatternDefProps) {
  const info = COLOURS[colour]
  const ink = inkOn(colour)
  const s = size
  return (
    <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse" data-pattern={info.pattern}>
      <rect width={s} height={s} fill={COLOUR_ART[colour]} />
      <PatternMark pattern={info.pattern} size={s} ink={ink} />
      {info.deep ? <rect y={s * 0.82} width={s} height={s * 0.18} fill={I.night} opacity={0.35} /> : null}
    </pattern>
  )
}

export function PatternMark({ pattern, size: s, ink }: { pattern: PatternId; size: number; ink: string }) {
  const o = 0.55
  switch (pattern) {
    case 'spots':
      return <circle cx={s / 2} cy={s / 2} r={s * 0.18} fill={ink} opacity={o} />
    case 'stripes':
      return <path d={`M0 ${String(s * 0.25)} H${String(s)} M0 ${String(s * 0.75)} H${String(s)}`} stroke={ink} strokeWidth={s * 0.12} opacity={o} />
    case 'stars':
      return (
        <path
          d={`M${String(s / 2)} ${String(s * 0.2)} L${String(s * 0.58)} ${String(s * 0.42)} L${String(s * 0.8)} ${String(s * 0.45)} L${String(s * 0.62)} ${String(s * 0.6)} L${String(s * 0.68)} ${String(s * 0.82)} L${String(s / 2)} ${String(s * 0.68)} L${String(s * 0.32)} ${String(s * 0.82)} L${String(s * 0.38)} ${String(s * 0.6)} L${String(s * 0.2)} ${String(s * 0.45)} L${String(s * 0.42)} ${String(s * 0.42)} Z`}
          fill={ink}
          opacity={o}
        />
      )
    case 'waves':
      return <path d={`M0 ${String(s / 2)} Q${String(s / 4)} ${String(s * 0.25)} ${String(s / 2)} ${String(s / 2)} T${String(s)} ${String(s / 2)}`} fill="none" stroke={ink} strokeWidth={s * 0.1} opacity={o} />
    case 'dots':
      return (
        <g fill={ink} opacity={o}>
          <circle cx={s * 0.25} cy={s * 0.25} r={s * 0.08} />
          <circle cx={s * 0.75} cy={s * 0.75} r={s * 0.08} />
        </g>
      )
    case 'checks':
      return (
        <g fill={ink} opacity={o * 0.7}>
          <rect width={s / 2} height={s / 2} />
          <rect x={s / 2} y={s / 2} width={s / 2} height={s / 2} />
        </g>
      )
    case 'zigzag':
      return <path d={`M0 ${String(s * 0.6)} L${String(s / 4)} ${String(s * 0.35)} L${String(s / 2)} ${String(s * 0.6)} L${String(s * 0.75)} ${String(s * 0.35)} L${String(s)} ${String(s * 0.6)}`} fill="none" stroke={ink} strokeWidth={s * 0.1} opacity={o} />
    case 'rings':
      return <circle cx={s / 2} cy={s / 2} r={s * 0.26} fill="none" stroke={ink} strokeWidth={s * 0.08} opacity={o} />
  }
}

/** A small swatch: the colour and its pattern, for buttons and name plates. Decorative. */
export function Swatch({ colour, size = 28, uid }: { colour: ColourId; size?: number; uid: string }) {
  const pid = `swatch-${uid}-${colour}`
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" data-swatch={colour}>
      <defs>
        <PatternDef id={pid} colour={colour} size={12} />
      </defs>
      <circle cx="16" cy="16" r="14" fill={`url(#${pid})`} stroke={I.cream} strokeWidth="2" />
    </svg>
  )
}
