import { useEffect } from 'react'
import { motion } from 'framer-motion'

import type { BubblePlacement, Size } from './placeBubble'

export interface SpeechBubbleProps {
  speaker: string
  text: string
  placement: BubblePlacement
  size: Size
  /** Realm accent for the border (decorative; text never uses it). */
  accent: string
  onDismiss: () => void
}

/**
 * A realm character's speech (design §3.12, REQ-R03-11 to R03-14). Solid dark
 * fill, a thin accent border, parchment text, one line at a time. It stays
 * until replaced or dismissed (no timer), never moves focus, and is
 * dismissed by its button, a tap on it, or Escape. Its text reaches assistive
 * technology through the realm's one live region, so it is hidden here.
 */
export function SpeechBubble({ speaker, text, placement, size, accent, onDismiss }: SpeechBubbleProps) {
  useEffect(() => {
    // Capture phase on document: runs before the shell's Escape (exit) handler on window.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onDismiss()
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
    }
  }, [onDismiss])

  return (
    <motion.div
      data-speech-bubble={placement.side}
      className="fixed z-overlay flex items-start gap-space-2 rounded-xl border-2 bg-night-surface p-space-3 shadow-lg"
      style={{ left: placement.x, top: placement.y, width: placement.width, minHeight: size.height, borderColor: accent }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      onClick={onDismiss}
    >
      <div aria-hidden="true" className="min-w-0 flex-1">
        <p className="mb-space-1 font-ui text-body-sm font-bold text-lantern-amber-light">{speaker}</p>
        <p className="font-body text-body leading-normal text-parchment-light">{text}</p>
      </div>
      <button
        type="button"
        aria-label="Hide message"
        onClick={(e) => {
          e.stopPropagation()
          onDismiss()
        }}
        className="flex h-touch-min w-touch-min shrink-0 items-center justify-center rounded-full text-parchment-light hover:bg-night-elevated"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4">
          <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </motion.div>
  )
}
