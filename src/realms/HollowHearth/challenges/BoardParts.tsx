import type { Emotion } from '@ui/ExpressionRig'
import { ExpressionFace } from '@ui/ExpressionRig'

import { HEARTH_INK as I } from '../content/palette'
import { FEELINGS } from '../content/feelings'
import type { FeelingGlyph } from '../content/feelings'

// Small shared pictures for the Hollow Hearth close-ups. Decorative (aria-hidden); every control
// that uses one also carries its words.

/** The shape that goes with each feeling, so a feeling never relies on colour (design §6.16). */
export function GlyphShape({ glyph, size = 18 }: { glyph: FeelingGlyph; size?: number }) {
  const s = I.candle
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" data-glyph={glyph}>
      {glyph === 'sun' ? (
        <g fill="none" stroke={s} strokeWidth="2" strokeLinecap="round">
          <circle cx="10" cy="10" r="4" fill={s} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={`ray-${String(a)}`} d="M10 1.5 V4" transform={`rotate(${String(a)} 10 10)`} />
          ))}
        </g>
      ) : null}
      {glyph === 'drop' ? <path d="M10 2 C14 8 16 11 16 13 A6 6 0 0 1 4 13 C4 11 6 8 10 2 Z" fill={s} /> : null}
      {glyph === 'wave' ? <path d="M2 10 Q5 5 8 10 T14 10 T20 10" fill="none" stroke={s} strokeWidth="2.2" strokeLinecap="round" /> : null}
      {glyph === 'star' ? <path d="M10 1.5 L12.4 7.2 L18.5 7.6 L13.8 11.5 L15.3 17.5 L10 14.2 L4.7 17.5 L6.2 11.5 L1.5 7.6 L7.6 7.2 Z" fill={s} /> : null}
      {glyph === 'zigzag' ? <path d="M2 14 L6 6 L10 14 L14 6 L18 14" fill="none" stroke={s} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" /> : null}
      {glyph === 'burst' ? (
        <g fill={s}>
          <rect x="8.8" y="2" width="2.4" height="10" rx="1.2" />
          <circle cx="10" cy="16" r="1.8" />
        </g>
      ) : null}
      {glyph === 'crescent' ? <path d="M13 2.5 A7.5 7.5 0 1 0 13 17.5 A6 6 0 1 1 13 2.5 Z" fill={s} /> : null}
    </svg>
  )
}

/** A feeling token's picture: a small face with that feeling, and its glyph. */
export function FeelingFace({ feeling, size = 40 }: { feeling: Emotion; size?: number }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-space-1">
      <svg width={size} height={size} viewBox="0 0 40 40" data-feeling-face={feeling}>
        <circle cx="20" cy="20" r="17" fill={I.parchmentMid} stroke={I.glow} strokeWidth="2" />
        <ExpressionFace expression={feeling} cx={20} cy={21} r={15} ink={I.ink} still />
      </svg>
      <GlyphShape glyph={FEELINGS[feeling].glyph} />
    </span>
  )
}

/** A numbered marker for the wordless demo: 1 on the first thing, 2 on the next. */
export function DemoBadge({ step }: { step: 1 | 2 }) {
  return (
    <span
      aria-hidden="true"
      data-demo-step={step}
      className="pointer-events-none absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full font-ui text-body-sm font-extrabold"
      style={{ background: I.amberLight, color: I.night, boxShadow: `0 0 0 3px ${I.glow}` }}
    >
      {step}
    </span>
  )
}

/** The heart-lantern a chosen feeling is placed on: it glows with that feeling's shape. */
export function HeartLantern({ feeling }: { feeling: Emotion | null }) {
  return (
    <span aria-hidden="true" data-heart-lantern={feeling ?? ''} className="relative flex h-16 w-14 items-center justify-center">
      <svg viewBox="0 0 56 64" className="absolute inset-0 h-full w-full">
        {feeling ? <circle cx="28" cy="36" r="26" fill={I.glow} opacity="0.35" /> : null}
        <path d="M18 10 H38 L42 18 V50 C42 56 14 56 14 50 V18 Z" fill={I.night} stroke={I.glow} strokeWidth="2.5" />
        <path d="M28 26 C24 20 16 24 20 31 L28 40 L36 31 C40 24 32 20 28 26 Z" fill={feeling ? I.candle : I.stone} />
      </svg>
      {feeling ? (
        <span className="relative mt-space-2">
          <GlyphShape glyph={FEELINGS[feeling].glyph} size={14} />
        </span>
      ) : null}
    </span>
  )
}
