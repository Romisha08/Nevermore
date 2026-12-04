import { useProgressStore } from '@core/progress'
import { realmRegistry } from '@core/routing/realmRegistry'
import type { RealmId } from '@core/types/realm'

import { ATLAS_STRINGS, kingdomAccessibleName } from '../atlasContent'
import { READING_ORDER } from '../atlasLayout'

import { StatusGlyph } from './StatusGlyph'

export interface KingdomPickerProps {
  onChoose: (id: RealmId) => void
}

/**
 * "Choose a kingdom" (design §5.10): a non-modal list of all six, in reading
 * order, so a child on a small screen can reach any kingdom without panning.
 * Choosing one shows its details and brings it into view; tapping the island
 * then opens it.
 */
export function KingdomPicker({ onChoose }: KingdomPickerProps) {
  const realms = useProgressStore((s) => s.realms)
  return (
    <div
      id="atlas-picker"
      role="region"
      aria-labelledby="atlas-picker-title"
      data-kingdom-picker=""
      className="w-[min(260px,calc(100vw-80px))] rounded-xl border border-parchment-dark bg-parchment-pale p-space-3 shadow-lg"
    >
      <h2 id="atlas-picker-title" className="mb-space-2 font-display text-[18px] text-ink-black">
        {ATLAS_STRINGS.pickerTitle}
      </h2>
      <ul className="m-0 flex list-none flex-col gap-space-1 p-0">
        {READING_ORDER.map((id) => {
          const status = realms[id].visited ? 'visited' : 'unvisited'
          return (
            <li key={id}>
              <button
                type="button"
                data-pick={id}
                aria-label={kingdomAccessibleName(realmRegistry[id].name, status)}
                className="flex min-h-touch-min w-full items-center gap-space-2 rounded-lg px-space-2 text-left font-ui text-[16px] text-ink-black hover:bg-parchment-mid focus:outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-moon-purple"
                onClick={() => {
                  onChoose(id)
                }}
              >
                <StatusGlyph status={status} size={20} />
                <span>{realmRegistry[id].name}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
