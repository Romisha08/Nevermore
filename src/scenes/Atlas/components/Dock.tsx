import type { ReactNode } from 'react'

import { COMPASS_SIZE, FRAME_GUTTER } from './frameLayout'

export interface DockProps {
  position: 'left' | 'bottom'
  /** Large screens show the compass rose in the dock's foot, so the dock keeps that space clear. */
  reserveCompass: boolean
  children: ReactNode
}

/**
 * The dock (design §9.1, §9.2, §9.6): a fixed-size area beside or below the
 * map for Morrow and the kingdom panel. It is transparent; only its cards
 * have a background, so the sea shows through. It never overlaps the stage,
 * and if its content is taller than the dock (large browser text), it scrolls.
 */
export function Dock({ position, reserveCompass, children }: DockProps) {
  const column = position === 'left'
  const paddingBottom = column && reserveCompass ? `calc(${COMPASS_SIZE} + 2 * ${FRAME_GUTTER})` : undefined
  return (
    <aside
      data-atlas-dock=""
      data-dock-position={position}
      className={[
        'relative z-overlay flex min-h-0 overflow-y-auto overscroll-contain',
        column ? 'flex-col justify-center px-space-5 py-space-5' : 'flex-col justify-start px-space-2 py-space-2',
      ].join(' ')}
      style={{ gridArea: 'dock', paddingBottom }}
    >
      {children}
    </aside>
  )
}
