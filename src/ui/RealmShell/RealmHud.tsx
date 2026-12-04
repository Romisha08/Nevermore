import type { ReactNode } from 'react'

import { ActivityTray } from '@ui/ActivityTray'
import type { TrayItem } from '@ui/ActivityTray'
import { ProgressLanterns } from '@ui/ProgressLanterns'
import { BackToAtlas, RealmToolbar, TOOLBAR_BUTTON } from '@ui/RealmToolbar'

export interface RealmHudProps {
  name: string
  items: readonly TrayItem[]
  still: boolean
  blocked: boolean
  finaleSeen: boolean
  onBack: () => void
  onToggleStill: () => void
  onOpen: (id: string, from: HTMLElement) => void
  onReplayFinale: () => void
  /** Rendered between the tray and the toolbar, so the focus order follows REQ-R08-04. */
  stage: ReactNode
  /** An activity close-up is open: its own frame takes the screen below the top row. */
  activityOpen?: boolean
  /** A realm's one optional toolbar control (REQ-R13-25), after the finale button. */
  toolbarExtra?: ReactNode
}

/**
 * The realm's small HUD (design §3.6). Focus order: Back, the tray, the scene
 * (activities, character, curiosities), then the toolbar. The bottom-right
 * corner stays free for the global AudioControls (REQ-R02-08).
 */
export function RealmHud({ name, items, still, blocked, finaleSeen, onBack, onToggleStill, onOpen, onReplayFinale, stage, activityOpen = false, toolbarExtra = null }: RealmHudProps) {
  return (
    <>
      <div className="pointer-events-none absolute left-space-4 top-space-3 z-overlay flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-space-3">
        <div className="pointer-events-auto">
          <BackToAtlas onBack={onBack} />
        </div>
        {/* Narrow screens: the name stops short of the lanterns, which wrap to the same row. */}
        <h1 className={`max-w-[min(420px,calc(100vw-9rem))] truncate font-display text-heading text-parchment-light ${activityOpen ? 'opacity-0' : ''}`}>{name}</h1>
      </div>
      {/* While an activity is open the tray is inert and hidden, so it never shows under the board. */}
      <div inert={blocked} className={`absolute bottom-space-4 left-space-4 right-[84px] z-overlay ${activityOpen ? 'invisible' : ''}`}>
        <ActivityTray items={items} onOpen={onOpen} />
      </div>
      {stage}
      {/* Never wider than the space beside Back; on narrow screens the lanterns wrap below the toolbar. */}
      <div className="absolute right-space-4 top-space-3 z-overlay flex max-w-[calc(100%-14rem)] flex-wrap-reverse items-center justify-end gap-space-3">
        {/* Faded (not hidden) during an activity: screen readers still hear the lanterns. */}
        <div className={activityOpen ? 'opacity-0' : ''}>
          <ProgressLanterns lanterns={items.map((i) => i.state)} />
        </div>
        <RealmToolbar still={still} onToggleStill={onToggleStill}>
          {finaleSeen ? (
            <button type="button" inert={blocked} className={TOOLBAR_BUTTON} onClick={onReplayFinale}>
              Watch the finale again
            </button>
          ) : null}
          {toolbarExtra}
        </RealmToolbar>
      </div>
    </>
  )
}
