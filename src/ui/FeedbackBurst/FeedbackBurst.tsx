import { motion } from 'framer-motion'

export type FeedbackKind = 'fit' | 'notYet' | 'together'
export type FeedbackGlyph = 'flame' | 'star' | 'leaf'

export interface FeedbackBurstProps {
  kind: FeedbackKind
  caption: string
  /** The realm's success glyph (flame, star or leaf). */
  glyph?: FeedbackGlyph
  still: boolean
}

/**
 * Gentle feedback (design §3.8, REQ-R04-02, R04-08). Always text plus a
 * shape: a lit glyph for a fit, a soft "thinking" swirl for not yet. Never a
 * red flash, shake or buzzer. Under Still scene it is an opacity change only.
 */
export function FeedbackBurst({ kind, caption, glyph = 'star', still }: FeedbackBurstProps) {
  return (
    <motion.div
      data-feedback={kind}
      className="pointer-events-none flex items-center gap-space-2 rounded-full border-2 border-lantern-amber-light bg-night-surface px-space-4 py-space-2"
      initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
      animate={still ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: still ? 0.15 : 0.3 }}
    >
      {kind === 'notYet' ? <ThinkingGlyph /> : <SuccessGlyph glyph={glyph} />}
      <span className="font-body text-body text-parchment-light">{caption}</span>
    </motion.div>
  )
}

function SuccessGlyph({ glyph }: { glyph: FeedbackGlyph }) {
  const paths: Record<FeedbackGlyph, string> = {
    flame: 'M12 3c3 4 6 6.5 6 10.5a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2.5 1.2 4 3 4 0-3.5-1.5-6 0-8.5z',
    star: 'M12 2.5l2.8 6.2 6.7.6-5.1 4.4 1.6 6.6L12 16.8 6 20.3l1.6-6.6-5.1-4.4 6.7-.6z',
    leaf: 'M5 19C5 10 11 4 20 4c0 9-6 15-15 15zm0 0 9-9',
  }
  return (
    <svg aria-hidden="true" data-glyph={glyph} viewBox="0 0 24 24" className="h-6 w-6 shrink-0">
      <path d={paths[glyph]} fill="#FFCF7A" stroke="#FFCF7A" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}

function ThinkingGlyph() {
  return (
    <svg aria-hidden="true" data-glyph="thinking" viewBox="0 0 24 24" className="h-6 w-6 shrink-0">
      <path d="M12 4a8 8 0 1 1-7.4 5" fill="none" stroke="#C4A8FF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="2.2" fill="#C4A8FF" />
    </svg>
  )
}
