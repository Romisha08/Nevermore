import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

import type { ArtBox } from '../atlasLayout'

export interface ArtImageProps {
  src: string
  /** Where the image sits, in world units. */
  box: ArtBox
  /** Classes for the wrapper (ambient animation, state). */
  className?: string
  /** Wrapper styles (state opacity, animation timing, custom properties). */
  style?: CSSProperties
  /** Fade in over 300 ms once decoded (design §7.4). Off under reduced motion. */
  fade?: boolean
  /** Stagger for the fade, so lamps seem to be lit one after another. */
  fadeDelayMs?: number
  /** Ask the browser to fetch this first (castle island, roads). */
  priority?: boolean
  onLoaded?: () => void
  /** Marks the element for tests and the DOM budget count. */
  layer?: string
}

const FULL: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none' }

/**
 * One piece of decorative world art in its own box. The wrapper carries state
 * and ambient motion; the image inside only fades in on load, so the two
 * opacity changes never fight.
 */
export function ArtImage({ src, box, className = '', style, fade = true, fadeDelayMs = 0, priority = false, onLoaded, layer }: ArtImageProps) {
  const ref = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    // A cached image can finish before React attaches onLoad.
    const img = ref.current
    if (img?.complete && img.naturalWidth > 0) {
      setLoaded(true)
      onLoaded?.()
    }
    // onLoaded is a notification only; re-running for a new callback identity is not needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  const handleLoad = () => {
    setLoaded(true)
    onLoaded?.()
  }

  return (
    <div
      aria-hidden="true"
      data-layer={layer}
      className={`pointer-events-none absolute ${className}`}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, ...style }}
    >
      <img
        ref={ref}
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={handleLoad}
        className="select-none"
        style={{
          ...FULL,
          opacity: loaded || !fade ? 1 : 0,
          transition: fade ? `opacity 300ms ease-out ${fadeDelayMs}ms` : undefined,
        }}
      />
    </div>
  )
}
