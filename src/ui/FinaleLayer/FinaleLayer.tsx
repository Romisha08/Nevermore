import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import { motion } from 'framer-motion'

import type { FinaleCaption, FinaleProps } from '@core/realm/types'

import { MAX_FINALE_MS, MIN_CAPTION_MS, captionAt } from './finaleTiming'

export interface FinaleLayerProps {
  Finale: ComponentType<FinaleProps>
  captions: readonly FinaleCaption[]
  still: boolean
  /** The realm’s single live region: every caption is also announced. */
  announce: (text: string) => void
  onDone: () => void
}

/**
 * The realm finale (design §8, REQ-R05-06, R05-11). It takes over input for
 * at most 8 s, shows every beat as a visible caption, and any press skips to
 * the end state. Music and ambience play on unchanged: the finale never
 * touches a volume (REQ-R07-10).
 */
export function FinaleLayer({ Finale, captions, still, onDone, announce }: FinaleLayerProps) {
  const [elapsed, setElapsed] = useState(0)
  const done = useRef(false)
  // The shell passes a new onDone on every render (each announced caption re-renders it). Held in a
  // ref, `finish` stays stable, so the timers below are set once per finale instead of restarting
  // with every render, which kept a finale from ever reaching its 8 s end in the browser.
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    onDoneRef.current()
  }, [])

  useEffect(() => {
    // Captions start at their own times; the last one gets its full 3 s.
    const lastCaption = captions.length > 0 ? captions[captions.length - 1].atMs + MIN_CAPTION_MS : 0
    const end = Math.min(MAX_FINALE_MS, Math.max(lastCaption, 1000))
    const timers = captions.map((c) =>
      setTimeout(() => {
        setElapsed(c.atMs)
      }, c.atMs),
    )
    timers.push(setTimeout(finish, end))
    const skip = (e: Event) => {
      e.stopPropagation()
      finish()
    }
    window.addEventListener('keydown', skip, true)
    window.addEventListener('pointerdown', skip, true)
    return () => {
      for (const t of timers) clearTimeout(t)
      window.removeEventListener('keydown', skip, true)
      window.removeEventListener('pointerdown', skip, true)
    }
  }, [captions, finish])

  const caption = captionAt(captions, elapsed)
  useEffect(() => {
    if (caption) announce(caption)
  }, [caption, announce])
  return (
    <div data-finale="" className="fixed inset-0 z-modal">
      <Finale still={still} onDone={finish} />
      {caption ? (
        <motion.p
          key={caption}
          data-finale-caption=""
          className="absolute bottom-[96px] left-1/2 max-w-[80vw] -translate-x-1/2 rounded-full border-2 border-lantern-amber-light bg-night-surface px-space-5 py-space-2 text-center font-body text-body text-parchment-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: still ? 0.15 : 0.4 }}
        >
          {caption}
        </motion.p>
      ) : null}
      <p className="sr-only">Press any key to skip.</p>
    </div>
  )
}
