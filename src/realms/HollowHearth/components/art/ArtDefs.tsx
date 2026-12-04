import { artIds } from './artIds'
import type { ArtInks } from './inks'

export interface ArtDefsProps {
  /** Unique per SVG document (the hub and the entrance are on screen together). */
  prefix: string
  inks: ArtInks
}

/**
 * Hand-drawn textures for the village: overlapping fish-scale shingles, rough stone courses,
 * rounded wet cobbles, bricks for chimneys and planks for doors. Static paints, no filters.
 */
export function ArtDefs({ prefix, inks: k }: ArtDefsProps) {
  const id = artIds(prefix)
  return (
    <defs>
      <pattern id={id.shingles} width="18" height="12" patternUnits="userSpaceOnUse">
        <rect width="18" height="12" fill={k.roof} />
        <path d="M0 12 Q4.5 4 9 12 Q13.5 4 18 12 M-9 6 Q-4.5 -2 0 6 Q4.5 -2 9 6 Q13.5 -2 18 6 Q22.5 -2 27 6" fill="none" stroke={k.roofShade} strokeWidth="1.4" />
      </pattern>
      <pattern id={id.stones} width="44" height="22" patternUnits="userSpaceOnUse">
        <rect width="44" height="22" fill={k.stone} />
        <path d="M0 11 H44 M14 0 V11 M36 0 V11 M6 11 V22 M28 11 V22" stroke={k.stoneShade} strokeWidth="1.6" />
        <path d="M2 2 H12 M16 13 H26" stroke={k.trim} strokeOpacity="0.18" strokeWidth="1.2" />
      </pattern>
      <pattern id={id.cobbles} width="34" height="20" patternUnits="userSpaceOnUse">
        <rect width="34" height="20" fill={k.stoneShade} />
        <ellipse cx="8" cy="5" rx="7" ry="4.2" fill={k.stone} />
        <ellipse cx="25" cy="5" rx="8" ry="4.2" fill={k.stone} />
        <ellipse cx="0" cy="15" rx="7" ry="4.2" fill={k.stone} />
        <ellipse cx="17" cy="15" rx="8" ry="4.2" fill={k.stone} />
        <ellipse cx="34" cy="15" rx="7" ry="4.2" fill={k.stone} />
        <path d="M3 3 Q8 1 12 3 M20 3 Q25 1 30 3 M12 13 Q17 11 22 13" fill="none" stroke={k.trim} strokeOpacity="0.25" strokeWidth="1" />
      </pattern>
      <pattern id={id.bricks} width="16" height="10" patternUnits="userSpaceOnUse">
        <rect width="16" height="10" fill={k.stone} />
        <path d="M0 5 H16 M8 0 V5 M0 5 V10 M16 5 V10" stroke={k.stoneShade} strokeWidth="1.2" />
      </pattern>
      <pattern id={id.planks} width="10" height="40" patternUnits="userSpaceOnUse">
        <rect width="10" height="40" fill={k.timber} />
        <path d="M9.5 0 V40" stroke={k.timberShade} strokeWidth="1.2" />
        <path d="M4 6 Q5 14 4 22" fill="none" stroke={k.timberShade} strokeOpacity="0.5" strokeWidth="0.8" />
      </pattern>
      <linearGradient id={id.shade} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={k.wallShade} stopOpacity="0" />
        <stop offset="1" stopColor={k.wallShade} stopOpacity="0.55" />
      </linearGradient>
      <radialGradient id={id.window}>
        <stop offset="0" stopColor={k.litGlow} stopOpacity="0.55" />
        <stop offset="1" stopColor={k.litGlow} stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}
