import type { CSSProperties } from 'react'

import { ATH_INK as I } from '../../content/palette'
import { Picture } from '../../content/pictures/Picture'
import type { Backdrop, StoryPage } from './content'

const SKY: Record<Backdrop, [string, string, string]> = {
  day: [I.mistLight, I.paperMid, I.mossLight],
  night: [I.night, I.smoky, I.moss],
  room: [I.paperMid, I.honey, I.woodLight],
  garden: [I.mistLight, I.paper, I.moss],
  snow: [I.moon, I.ghost, I.ghost],
}

export interface StoryPanelProps {
  page: StoryPage
  /** While the book reads this page, its picture comes to life a little. */
  playing?: boolean
  still: boolean
  width?: number
}

/**
 * One storybook page: a small painted backdrop with pictures from the shared
 * library. Decorative; the page button carries the caption as its name.
 */
export function StoryPanel({ page, playing = false, still, width = 112 }: StoryPanelProps) {
  const [top, mid, ground] = SKY[page.backdrop]
  const id = `sky-${page.id}`
  return (
    <svg aria-hidden="true" data-story-panel={page.id} viewBox="0 0 96 72" width={width} height={(width * 72) / 96} className="rounded-md">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
      </defs>
      <rect width="96" height="72" fill={`url(#${id})`} />
      {page.backdrop === 'room' ? <path d="M0 58 H96 V72 H0 Z" fill={ground} opacity="0.8" /> : <path d="M0 60 Q48 52 96 60 V72 H0 Z" fill={ground} />}
      {page.backdrop === 'night' ? <circle cx="12" cy="10" r="1.2" fill={I.ghost} /> : null}
      {page.parts.map(([name, x, y, s], i) => {
        const size = 56 * s
        return (
          <g key={`${name}-${String(i)}`} transform={`translate(${String(x - size / 2)} ${String(y - size / 2)})`}>
            <g className={playing && !still ? 'animate-realm-bob' : undefined} style={{ '--bob': '-3px' } as CSSProperties}>
              <Picture name={name} size={size} />
            </g>
          </g>
        )
      })}
      <rect x="1" y="1" width="94" height="70" rx="3" fill="none" stroke={I.gold} strokeWidth="2" />
    </svg>
  )
}
