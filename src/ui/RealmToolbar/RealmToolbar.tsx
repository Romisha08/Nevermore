import type { ReactNode, Ref } from 'react'

export interface BackToAtlasProps {
  onBack: () => void
  ref?: Ref<HTMLButtonElement>
}

export interface RealmToolbarProps {
  still: boolean
  onToggleStill: () => void
  /** Extra controls, for example "Watch the finale again". Never a sound control. */
  children?: ReactNode
}

export const TOOLBAR_BUTTON =
  'flex min-h-touch-min min-w-touch-min items-center gap-space-2 rounded-full border-2 border-moon-purple bg-night-elevated/90 px-space-4 font-ui text-body-sm font-semibold text-parchment-light hover:bg-night-surface'

/** Always visible, first in the focus order (REQ-R02-05, R08-04). */
export function BackToAtlas({ onBack, ref }: BackToAtlasProps) {
  return (
    <button ref={ref} type="button" data-back-to-atlas="" data-avoid-bubble="" onClick={onBack} className={TOOLBAR_BUTTON}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4">
        <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>Back to the Atlas</span>
    </button>
  )
}

/**
 * The realm's other controls (REQ-R02-09): the Still scene toggle and any
 * realm extras. No sound controls: the global AudioControls stays the only
 * one, and its bottom-right corner stays clear.
 */
export function RealmToolbar({ still, onToggleStill, children }: RealmToolbarProps) {
  return (
    <div data-realm-toolbar="" data-avoid-bubble="" className="flex flex-wrap items-center gap-space-2">
      <button type="button" data-still-toggle="" aria-pressed={still} onClick={onToggleStill} className={TOOLBAR_BUTTON}>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4">
          {still ? (
            <path d="M5 4v8l7-4z" fill="currentColor" />
          ) : (
            <path d="M5 4v8M11 4v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
        <span>Still scene</span>
      </button>
      {children}
    </div>
  )
}
