import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'

import { SpeechBubble, bubbleWidth, placeBubble } from '@ui/SpeechBubble'
import type { BubblePlacement, Rect } from '@ui/SpeechBubble'

import type { SpokenLine } from './useSpeech'

export interface BubbleHostProps {
  line: SpokenLine | null
  speaker: string
  accent: string
  anchorRef: RefObject<HTMLElement | null>
  onDismiss: () => void
}

const BUBBLE_HEIGHT = 112

function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
}

/**
 * Places the speech bubble next to the speaker, clear of everything marked
 * `data-avoid-bubble` (board, hotspots, toolbar, tray, frame) and of the
 * AudioControls corner (design §3.12).
 */
export function BubbleHost({ line, speaker, accent, anchorRef, onDismiss }: BubbleHostProps) {
  const [placement, setPlacement] = useState<BubblePlacement | null>(null)
  const viewport = { width: window.innerWidth, height: window.innerHeight }
  const size = { width: bubbleWidth(viewport), height: BUBBLE_HEIGHT }

  useLayoutEffect(() => {
    if (!line) {
      setPlacement(null)
      return
    }
    const anchor = anchorRef.current
    const avoid = [...document.querySelectorAll('[data-avoid-bubble]')].filter((el) => el !== anchor).map(rectOf)
    const bar = document.querySelector('[data-activity-bar]')
    const dockTop = bar ? bar.getBoundingClientRect().bottom : 72
    const anchorRect = anchor ? rectOf(anchor) : { x: viewport.width / 2, y: viewport.height / 2, width: 0, height: 0 }
    setPlacement(placeBubble(anchorRect, size, avoid, viewport, dockTop))
    // Re-placed only when a new line arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line?.n])

  if (!line || !placement) return null
  return <SpeechBubble speaker={speaker} text={line.text} placement={placement} size={size} accent={accent} onDismiss={onDismiss} />
}
