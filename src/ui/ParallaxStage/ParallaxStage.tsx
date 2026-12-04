import { useRef } from 'react'
import type { CSSProperties, ReactNode, Ref } from 'react'

import { useStageParallax } from '@core/realm/hooks/useStageParallax'
import { paletteVariables } from '@core/realm/palette'
import type { DetailLevel, RealmPalette } from '@core/realm/types'

import { HOME_CAMERA, cameraVariables } from './artboard'
import type { Camera } from './artboard'

export interface ParallaxStageProps {
  palette: RealmPalette
  detail: DetailLevel
  still: boolean
  paused: boolean
  /** Starting camera; the shell then animates the --cam-* variables directly. */
  camera?: Camera
  /** Lets the shell write camera variables without re-rendering. */
  cameraRef?: Ref<HTMLDivElement>
  /** Fixed overlays (vignette, light) that do not move with the camera. */
  overlay?: ReactNode
  children: ReactNode
}

/**
 * The realm's 2.5D stage (design §2.2). A perspective container whose
 * artboard is cover-fitted, with a camera transform from CSS variables and
 * pointer parallax for its layers. `preserve-3d` is never set here: only the
 * individual props that need it use it (REQ-R09, design §9.4).
 */
export function ParallaxStage({ palette, detail, still, paused, camera = HOME_CAMERA, cameraRef, overlay, children }: ParallaxStageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  useStageParallax(rootRef, detail === 'full' && !still)
  const rootStyle = {
    ...paletteVariables(palette),
    perspective: detail === 'full' ? '1200px' : undefined,
    containerType: 'size',
  } as CSSProperties
  const artboardStyle = {
    ...cameraVariables(camera),
    width: 'max(100cqw, calc(100cqh * 16 / 9))',
    height: 'max(100cqh, calc(100cqw * 9 / 16))',
    transform:
      'translate(-50%, -50%) scale(var(--cam-zoom, 1)) translate(calc(var(--cam-x, 0) * 1%), calc(var(--cam-y, 0) * 1%))',
  } as CSSProperties
  return (
    <div
      ref={rootRef}
      data-realm-stage=""
      data-detail={detail}
      data-still={String(still)}
      data-paused={String(paused)}
      className="absolute inset-0 z-base overflow-hidden bg-night-deep"
      style={rootStyle}
    >
      <div ref={cameraRef} data-stage-artboard="" className="absolute left-1/2 top-1/2" style={artboardStyle}>
        {children}
      </div>
      {overlay}
    </div>
  )
}
