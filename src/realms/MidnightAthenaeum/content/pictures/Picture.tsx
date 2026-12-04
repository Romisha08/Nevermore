import type { ReactElement } from 'react'

import { LIBRARY } from './library'

export interface PictureProps {
  name: string
  size?: number
  /** When set, the picture is announced with this name; otherwise it is decorative. */
  label?: string
  className?: string
}

/** One illustration from the shared library, on a 64×64 box. */
export function Picture({ name, size = 64, label, className = '' }: PictureProps) {
  const draw = LIBRARY[name] as (() => ReactElement) | undefined
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <svg {...a11y} data-picture={name} viewBox="0 0 64 64" width={size} height={size} className={`overflow-visible ${className}`}>
      {draw ? draw() : null}
    </svg>
  )
}
