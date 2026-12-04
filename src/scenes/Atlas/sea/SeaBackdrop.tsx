import { useEffect, useRef, useState } from 'react'

import type { CameraApi } from '../camera/useCamera'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { createSeaRenderer } from './createSeaRenderer'
import type { SeaOptions } from './createSeaRenderer'
import { SeaFallback } from './SeaFallback'

/** The canvas fades in over, and out from, the CSS sea (design §1.3.2). */
export const SEA_FADE_MS = 400
/** Resizes are debounced; until then the browser stretches the last frame. */
export const SEA_RESIZE_MS = 150

type SeaState = 'css' | 'starting' | 'webgl' | 'leaving'

export interface SeaBackdropProps {
  motion: AtlasMotion
  /** The scene camera, so the sea stays attached to the map. */
  camera: Pick<CameraApi, 'onMove'>
  /** Injected by tests. */
  rendererOptions?: SeaOptions
  /** Runs the start-up step; by default after first paint and when the browser is idle. */
  defer?: (start: () => void) => () => void
}

function afterFirstPaint(start: () => void): () => void {
  let idle: number | null = null
  const raf = window.requestAnimationFrame(() => {
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 500 })
    else idle = window.setTimeout(start, 0)
  })
  return () => {
    window.cancelAnimationFrame(raf)
    if (idle === null) return
    if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle)
    else window.clearTimeout(idle)
  }
}

/**
 * The full-viewport sea behind the map (design §1.3). The CSS sea is always
 * there. In full motion and under reduced motion a WebGL canvas is added over
 * it; lite never creates one. Any WebGL failure, or a lost context, simply
 * leaves the CSS sea showing: no message, no error.
 */
export function SeaBackdrop({ motion, camera, rendererOptions, defer = afterFirstPaint }: SeaBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<SeaState>(motion === 'lite' ? 'css' : 'starting')
  const useCanvas = motion !== 'lite'
  const still = motion === 'static'
  const { onMove } = camera
  const optionsRef = useRef(rendererOptions)
  const deferRef = useRef(defer)

  useEffect(() => {
    if (!useCanvas) {
      setState('css')
      return
    }
    setState('starting')
    let disposeRenderer: (() => void) | null = null
    let unsubscribe: (() => void) | null = null
    let resizeTimer: number | null = null
    let fadeTimer: number | null = null
    let onResize: (() => void) | null = null

    const cancelStart = deferRef.current(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      const result = createSeaRenderer(canvas, optionsRef.current)
      if (!result.ok) {
        setState('css')
        return
      }
      const r = result.renderer
      disposeRenderer = () => {
        r.dispose()
      }
      const fit = () => {
        const box = canvas.getBoundingClientRect()
        r.resize(box.width, box.height)
        if (still) r.renderOnce()
      }
      fit()
      unsubscribe = onMove((cam) => {
        r.setCamera(cam.x, cam.y, cam.s)
        // A still sea redraws only when the map itself moves (it never animates).
        if (still) r.renderOnce()
      })
      onResize = () => {
        if (resizeTimer !== null) window.clearTimeout(resizeTimer)
        resizeTimer = window.setTimeout(fit, SEA_RESIZE_MS)
      }
      window.addEventListener('resize', onResize)
      r.onFirstFrame(() => {
        setState('webgl')
      })
      r.onLost(() => {
        setState('leaving')
        fadeTimer = window.setTimeout(() => {
          setState('css')
        }, SEA_FADE_MS)
      })
      if (still) r.renderOnce()
      else r.start()
    })

    return () => {
      cancelStart()
      unsubscribe?.()
      if (onResize) window.removeEventListener('resize', onResize)
      if (resizeTimer !== null) window.clearTimeout(resizeTimer)
      if (fadeTimer !== null) window.clearTimeout(fadeTimer)
      disposeRenderer?.()
    }
  }, [useCanvas, still, onMove])

  const showCanvas = useCanvas && state !== 'css'
  return (
    <div aria-hidden="true" data-sea={state} className="pointer-events-none absolute inset-0 z-base">
      <SeaFallback motion={motion} />
      {showCanvas && (
        <canvas
          // A fresh element per mode: a released context cannot be reused on the same canvas.
          key={still ? 'still' : 'live'}
          ref={canvasRef}
          data-sea-canvas=""
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ opacity: state === 'webgl' ? 1 : 0, transition: `opacity ${SEA_FADE_MS}ms ease-in-out` }}
        />
      )}
    </div>
  )
}
