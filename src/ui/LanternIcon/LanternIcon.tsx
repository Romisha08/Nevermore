import { useId } from 'react'
import type { ReactNode } from 'react'

import { lanternFor } from '@core/profiles/lanterns'
import type { LanternId } from '@core/profiles/types'
import { COLOR_INK_BLACK, COLOR_NIGHT_ELEVATED, COLOR_PARCHMENT_DARK, COLOR_PARCHMENT_LIGHT, COLOR_PARCHMENT_PALE } from '@core/tokens'

export interface LanternIconProps {
  /** Which explorer lantern to draw; null draws an unlit lantern with a plus (a new explorer) */
  lantern: LanternId | null
  /** Height in px; the width is 0.8 × height */
  size?: number
  /** When given, the drawing is an image with this name; otherwise it is decorative */
  label?: string
}

const FRAME = COLOR_PARCHMENT_DARK
const INK = COLOR_INK_BLACK

/** Each emblem is drawn inside the glass (x 19–45, y 23–61), centred near (32, 42). */
function emblem(id: LanternId, glass: string): ReactNode {
  switch (id) {
    case 'moon':
      return <path d="M37 33 A10 10 0 1 0 37 51 A9 9 0 0 1 37 33 Z" fill={INK} />
    case 'star':
      return (
        <polygon
          points="32,31.5 34.6,38.4 41.9,38.6 36.2,43.2 38.2,50.3 32,46.3 25.8,50.3 27.8,43.2 22.1,38.6 29.4,38.4"
          fill={INK}
          strokeLinejoin="round"
        />
      )
    case 'drop':
      return (
        <>
          <path d="M32 30 C32 30 23.5 40.5 23.5 46 A8.5 8.5 0 0 0 40.5 46 C40.5 40.5 32 30 32 30 Z" fill={INK} />
          <circle cx="28.4" cy="46.2" r="1.7" fill={glass} />
        </>
      )
    case 'leaf':
      return (
        <>
          <path d="M23 52 C22 40 30 32 42 31 C42 43 35 52 23 52 Z" fill={INK} />
          <path d="M24.5 50.5 C30 44.5 34.5 39.5 39.5 34" stroke={glass} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M30 44.5 L29.5 40 M34 40 L33.6 36.6 M33 41.8 L37.4 42" stroke={glass} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </>
      )
    case 'key':
      return (
        <>
          <path
            d="M26.5 34 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0 -11 0 Z M29.8 34 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 Z"
            fill={INK}
            fillRule="evenodd"
          />
          <rect x="30.6" y="39" width="2.8" height="15" rx="1" fill={INK} />
          <rect x="33.2" y="47" width="4.8" height="2.4" rx="0.6" fill={INK} />
          <rect x="33.2" y="51.4" width="3.6" height="2.4" rx="0.6" fill={INK} />
        </>
      )
    case 'feather':
      return (
        <>
          <path d="M39 30 C30 31 24.5 39 25 49 C25.2 51 26 52.5 27 53 C35 50 40.5 41 39 30 Z" fill={INK} />
          <path d="M38 31.5 L26.5 52.5" stroke={glass} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M33.5 38 L37 39 M30.5 43.5 L34.5 45 M28.5 48 L31.5 49.2" stroke={glass} strokeWidth="1.1" fill="none" strokeLinecap="round" />
          <path d="M27 52.5 L24 57" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )
  }
}

/**
 * An explorer's lantern (Spec 05 design §7): a small Victorian lantern whose
 * glass glows in the lantern's colour, with its emblem drawn inside, so
 * lanterns differ by picture as well as colour.
 */
export function LanternIcon({ lantern, size = 64, label }: LanternIconProps) {
  const glowId = useId()
  const lit = lantern !== null
  const glass = lit ? lanternFor(lantern).colour : COLOR_NIGHT_ELEVATED
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const }
  return (
    <svg viewBox="0 0 64 80" width={size * 0.8} height={size} focusable="false" {...a11y} data-lantern={lantern ?? 'new'}>
      <defs>
        <radialGradient id={glowId} cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor={lit ? COLOR_PARCHMENT_PALE : glass} stopOpacity={lit ? 0.9 : 1} />
          <stop offset="48%" stopColor={glass} />
          <stop offset="100%" stopColor={glass} stopOpacity={0.8} />
        </radialGradient>
      </defs>
      {lit && <ellipse cx="32" cy="43" rx="30" ry="33" fill={glass} opacity="0.16" />}
      <circle cx="32" cy="6" r="4" fill="none" stroke={FRAME} strokeWidth="2.5" />
      <path d="M18 19 L32 9.5 L46 19 Z" fill={FRAME} />
      <rect x="16" y="18" width="32" height="5" rx="2" fill={FRAME} />
      <rect x="19" y="23" width="26" height="38" rx="6" fill={`url(#${glowId})`} stroke={FRAME} strokeWidth="2.5" />
      {lit && <path d="M23 28 Q22 40 23 55" stroke={COLOR_PARCHMENT_PALE} strokeOpacity="0.5" strokeWidth="2" fill="none" strokeLinecap="round" />}
      {lit ? (
        emblem(lantern, glass)
      ) : (
        <path d="M32 34 V50 M24 42 H40" stroke={COLOR_PARCHMENT_LIGHT} strokeWidth="3.5" strokeLinecap="round" />
      )}
      <rect x="15" y="61" width="34" height="6" rx="2" fill={FRAME} />
      <path d="M21 67 H43 L39 73 H25 Z" fill={FRAME} />
    </svg>
  )
}
