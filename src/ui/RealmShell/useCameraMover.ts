import { useCallback, useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { animate } from 'framer-motion'

import { cameraVariables } from '@ui/ParallaxStage'
import type { Camera } from '@ui/ParallaxStage'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Moves the stage camera by writing --cam-* variables (design §8, the Spec 03
 * approved pattern: Framer's imperative animate() for one-off moves). No
 * React state, so a move never re-renders the scene. Under Still scene the
 * camera jumps and the board's opacity fade carries the change.
 */
export function useCameraMover(ref: RefObject<HTMLElement | null>, start: Camera, still: boolean) {
  const current = useRef(start)
  const anim = useRef<{ stop: () => void } | null>(null)

  const write = useCallback(
    (c: Camera) => {
      current.current = c
      const el = ref.current
      if (!el) return
      for (const [k, v] of Object.entries(cameraVariables(c))) el.style.setProperty(k, v)
    },
    [ref],
  )

  const moveTo = useCallback(
    (target: Camera, ms: number) => {
      anim.current?.stop()
      if (still || ms <= 0) {
        write(target)
        return
      }
      const from = current.current
      anim.current = animate(0, 1, {
        duration: ms / 1000,
        ease: 'easeInOut',
        onUpdate: (t: number) => {
          write({ x: lerp(from.x, target.x, t), y: lerp(from.y, target.y, t), zoom: lerp(from.zoom, target.zoom, t) })
        },
      })
    },
    [still, write],
  )

  useEffect(
    () => () => {
      anim.current?.stop()
    },
    [],
  )
  return moveTo
}
