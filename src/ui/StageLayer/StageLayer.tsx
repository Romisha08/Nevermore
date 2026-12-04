import type { CSSProperties, ReactNode } from 'react'

import { PARALLAX_MAX_PX } from '@core/realm/hooks/useStageParallax'

export interface StageLayerProps {
  /** 0 (far, still) to 1 (near, most parallax). Fixed overlays use 0. */
  depth: number
  /** An SVG layer on the 1600×900 artboard. Omit to draw the layer in code with children. */
  src?: string
  /** Name for tests and art reviews, for example "l3-mid". */
  name: string
  children?: ReactNode
  className?: string
}

/**
 * One depth layer of a realm (design §4.1). Decorative, so hidden from
 * assistive technology; interactive things are separate buttons. Parallax
 * comes from the stage's --px and --py variables, scaled by depth.
 */
export function StageLayer({ depth, src, name, children, className = '' }: StageLayerProps) {
  const shift = depth * PARALLAX_MAX_PX
  const style = {
    transform: `translate3d(calc(var(--px, 0) * ${-shift}px), calc(var(--py, 0) * ${-shift * 0.6}px), 0)`,
  } as CSSProperties
  return (
    <div
      aria-hidden="true"
      data-layer={name}
      data-depth={depth}
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={depth > 0 ? style : undefined}
    >
      {src ? <img src={src} alt="" draggable={false} className="h-full w-full select-none object-cover" /> : null}
      {children}
    </div>
  )
}
