import type { CSSProperties } from 'react'

import seaShimmer from '@assets/scenes/atlas/sea-shimmer.svg'

import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { SEA_PALETTE, withAlpha } from './seaPalette'

const { deep, mid, purpleLight, mistLight } = SEA_PALETTE

/** Base: night-mid toward the middle, night-deep at the edges (matches the shader). */
const BASE: CSSProperties = {
  background: `radial-gradient(ellipse 75% 70% at 50% 45%, ${mid} 0%, ${withAlpha(mid, 0.55)} 45%, ${deep} 90%)`,
}

/** Moonlight on the water from the upper right, fading toward the castle. */
const MOON_GLINT: CSSProperties = {
  background: `radial-gradient(ellipse 45% 38% at 82% 12%, ${withAlpha(purpleLight, 0.16)} 0%, ${withAlpha(mistLight, 0.06)} 45%, ${withAlpha(purpleLight, 0)} 75%)`,
}

const VIGNETTE: CSSProperties = {
  background: `radial-gradient(ellipse at 50% 50%, ${withAlpha(deep, 0)} 55%, ${withAlpha(deep, 0.7)} 100%)`,
}

/** A tiled glint layer, oversized by one tile so its drift never shows an edge. */
function shimmer(opacity: number): CSSProperties {
  return {
    inset: '-512px',
    opacity,
    backgroundImage: `url("${seaShimmer}")`,
    backgroundRepeat: 'repeat',
    backgroundSize: '512px 512px',
  }
}

export interface SeaFallbackProps {
  motion: AtlasMotion
}

/**
 * The complete CSS sea (design §1.3.2). Always mounted under the WebGL canvas,
 * so there is never a bare frame and a WebGL failure changes nothing visible
 * except a gentler swell. Full: two shimmer layers drift (90–120 s) and the
 * moon glint pulses. Lite and reduced motion: one still layer.
 */
export function SeaFallback({ motion }: SeaFallbackProps) {
  const moving = motion === 'full'
  return (
    <div aria-hidden="true" data-sea-css={moving ? 'full' : 'still'} className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={BASE} />
      <div data-sea-layer="shimmer" className={`absolute ${moving ? 'animate-sea-shimmer-a' : ''}`} style={shimmer(0.55)} />
      {moving && <div data-sea-layer="shimmer" className="absolute animate-sea-shimmer-b" style={shimmer(0.35)} />}
      <div data-sea-layer="moon" className={`absolute inset-0 ${moving ? 'animate-glow-pulse' : ''}`} style={MOON_GLINT} />
      <div className="absolute inset-0" style={VIGNETTE} />
    </div>
  )
}
