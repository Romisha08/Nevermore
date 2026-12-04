import { explorerAccessibleName } from '@core/profiles'
import type { ProfileRecord } from '@core/profiles'
import { LanternIcon } from '@ui/LanternIcon'
import { useAudio } from '@/hooks/useAudio'

import { CARD_CLASS, CARD_INTERACTIVE as INTERACTIVE } from './cardStyles'
import { COPY } from './playerSelectCopy'

export interface ExplorerCardProps {
  profile: ProfileRecord
  onChoose: (profile: ProfileRecord) => void
}

/** One explorer: their lantern and name. Choosing it continues their progress (REQ-P02-02). */
export function ExplorerCard({ profile, onChoose }: ExplorerCardProps) {
  const { playSfx } = useAudio()
  return (
    <button
      type="button"
      className={`${CARD_CLASS} ${INTERACTIVE}`}
      aria-label={explorerAccessibleName(profile.name, profile.lantern)}
      data-explorer={profile.id}
      onClick={() => {
        playSfx('ui.button-click')
        onChoose(profile)
      }}
    >
      <LanternIcon lantern={profile.lantern} size={96} />
      <span className="w-full break-words text-center">{profile.name}</span>
    </button>
  )
}

export interface NewExplorerCardProps {
  onClick: () => void
}

export function NewExplorerCard({ onClick }: NewExplorerCardProps) {
  const { playSfx } = useAudio()
  return (
    <button
      type="button"
      className={`${CARD_CLASS} border-dashed ${INTERACTIVE}`}
      onClick={() => {
        playSfx('ui.button-click')
        onClick()
      }}
    >
      <LanternIcon lantern={null} size={96} />
      <span className="w-full text-center">{COPY.newExplorer}</span>
    </button>
  )
}
