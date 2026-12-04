import type { Ref } from 'react'

import type { LanternState } from '@ui/ProgressLanterns'

export interface TrayItem {
  id: string
  title: string
  hook: string
  state: LanternState
}

export interface ActivityTrayProps {
  items: readonly TrayItem[]
  onOpen: (id: string, opener: HTMLButtonElement) => void
  /** Lets the shell return focus to the button that opened an activity. */
  registerButton?: (id: string, el: HTMLButtonElement | null) => void
  ref?: Ref<HTMLElement>
}

/**
 * The always-visible activity list (REQ-R02-04): every activity reachable
 * without finding its spot in the scene. All three are offered exactly the
 * same way (REQ-R02-11); a lit lantern only marks what the child has done.
 */
export function ActivityTray({ items, onOpen, registerButton, ref }: ActivityTrayProps) {
  return (
    <nav ref={ref} aria-label="Things to do here" data-avoid-bubble="" className="flex flex-wrap items-stretch gap-space-2">
      {items.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            registerButton?.(item.id, el)
          }}
          type="button"
          data-tray={item.id}
          aria-label={item.state === 'lit' ? `${item.title}, lantern lit. ${item.hook}` : `${item.title}. ${item.hook}`}
          onClick={(e) => {
            onOpen(item.id, e.currentTarget)
          }}
          className="flex min-h-touch-min min-w-touch-min items-center gap-space-2 rounded-full border-2 border-moon-purple bg-night-elevated/90 px-space-4 font-ui text-body-sm font-semibold text-parchment-light hover:bg-night-surface"
        >
          <TrayGlyph state={item.state} />
          <span>{item.title}</span>
        </button>
      ))}
    </nav>
  )
}

function TrayGlyph({ state }: { state: LanternState }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0">
      <circle cx="8" cy="8" r="6" fill="none" stroke="#FFCF7A" strokeWidth="1.5" strokeDasharray={state === 'dim' ? '2 2' : undefined} />
      {state === 'lit' ? <circle cx="8" cy="8" r="3.2" fill="#FFCF7A" /> : null}
    </svg>
  )
}
