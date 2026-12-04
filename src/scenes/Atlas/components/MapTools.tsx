import type { ReactNode } from 'react'

import type { RealmId } from '@core/types/realm'

import { ATLAS_STRINGS } from '../atlasContent'

import { KingdomPicker } from './KingdomPicker'

export interface MapToolsProps {
  pickerOpen: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
  onTogglePicker: () => void
  onChoose: (id: RealmId) => void
}

const TOOL =
  'flex h-touch-min w-touch-min items-center justify-center rounded-full border-2 border-parchment-dark bg-night-elevated text-parchment-light shadow-lg ' +
  'hover:bg-night-surface active:scale-[0.96] motion-reduce:active:scale-100 focus:outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-moon-purple-light'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      {children}
    </svg>
  )
}

/**
 * Map tools (design §5.10), shown only where pan and zoom are offered (small
 * screens): zoom in, zoom out, "Show the whole map", and "Kingdoms". Each is a
 * 44 × 44 px button at the top right of the stage. Reaching any kingdom never
 * needs more than a tap.
 */
export function MapTools({ pickerOpen, onZoomIn, onZoomOut, onReset, onTogglePicker, onChoose }: MapToolsProps) {
  return (
    <div data-map-tools="" className="absolute right-space-2 top-space-2 z-overlay flex items-start gap-space-2">
      {pickerOpen && <KingdomPicker onChoose={onChoose} />}
      <div className="flex flex-col gap-space-2">
        <button type="button" aria-label={ATLAS_STRINGS.zoomIn} className={TOOL} onClick={onZoomIn}>
          <Icon>
            <path d="M12 5v14M5 12h14" />
          </Icon>
        </button>
        <button type="button" aria-label={ATLAS_STRINGS.zoomOut} className={TOOL} onClick={onZoomOut}>
          <Icon>
            <path d="M5 12h14" />
          </Icon>
        </button>
        <button type="button" aria-label={ATLAS_STRINGS.wholeMap} className={TOOL} onClick={onReset}>
          <Icon>
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </Icon>
        </button>
        <button
          type="button"
          aria-label={ATLAS_STRINGS.kingdoms}
          aria-expanded={pickerOpen}
          aria-controls="atlas-picker"
          className={TOOL}
          onClick={onTogglePicker}
        >
          <Icon>
            <path d="M5 7h14M5 12h14M5 17h14" />
          </Icon>
        </button>
      </div>
    </div>
  )
}
