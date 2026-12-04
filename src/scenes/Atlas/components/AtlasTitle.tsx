import { ATLAS_STRINGS } from '../atlasContent'

export interface AtlasTitleProps {
  /** Show the cartouche. Otherwise the heading is visually hidden but still in the DOM. */
  visible: boolean
  /** Where the cartouche sits: heading the dock column, or over the top of the map. */
  placement: 'dock' | 'stage'
  /** Heading size from the desktop type scale (design §9.7). Never below 24 px. */
  headingPx: number
}

/**
 * The page's one h1, "The Enchanted Atlas", as a parchment cartouche. It is
 * first in the DOM. In landscape it heads the dock column, so it belongs to the
 * Atlas rather than floating over open sea; in tall windows it sits over the
 * top of the map; on small screens it is visually hidden so it never covers a
 * kingdom.
 */
export function AtlasTitle({ visible, placement, headingPx }: AtlasTitleProps) {
  if (!visible) {
    return (
      <h1 data-atlas-title="hidden" className="sr-only">
        {ATLAS_STRINGS.heading}
      </h1>
    )
  }
  const wrapper =
    placement === 'dock'
      ? // Clears the corner ornament (9vmin, at most 120 px) so the two never overlap.
        'relative z-overlay flex justify-center px-space-5 pt-[clamp(56px,9vmin,120px)]'
      : 'pointer-events-none absolute left-1/2 top-space-3 z-overlay -translate-x-1/2'
  return (
    <div data-atlas-title={placement} className={wrapper} style={placement === 'dock' ? { gridArea: 'title' } : undefined}>
      <h1
        className="whitespace-nowrap rounded-md border-2 border-parchment-dark bg-parchment-mid px-space-5 py-space-1 font-display text-ink-black shadow-lg"
        style={{ fontSize: Math.max(24, headingPx), lineHeight: 1.3 }}
      >
        {ATLAS_STRINGS.heading}
      </h1>
    </div>
  )
}
