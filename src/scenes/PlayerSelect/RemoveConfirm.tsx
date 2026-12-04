import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent } from 'react'

import type { ProfileRecord } from '@core/profiles'

import { COPY, removeText, removeTitle } from './playerSelectCopy'

export interface RemoveConfirmProps {
  profile: ProfileRecord
  onConfirm: () => void
  onCancel: () => void
}

const BUTTON = 'min-h-touch-min min-w-touch-min rounded-full px-space-5 font-ui text-body font-semibold'

/**
 * Confirmation before an explorer is erased (REQ-P06-04). Manages its own
 * focus because the shared Modal has no focus trap: focus starts on "Keep
 * explorer", Tab stays inside, Escape cancels.
 */
export function RemoveConfirm({ profile, onConfirm, onCancel }: RemoveConfirmProps) {
  const titleId = useId()
  const textId = useId()
  const keep = useRef<HTMLButtonElement>(null)
  const remove = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    keep.current?.focus()
  }, [])

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCancel()
    } else if (event.key === 'Tab') {
      event.preventDefault()
      const next = document.activeElement === keep.current ? remove.current : keep.current
      next?.focus()
    }
  }

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center bg-night-deep/80 px-space-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
        onKeyDown={onKeyDown}
        className="flex w-full max-w-[460px] flex-col gap-space-4 rounded-2xl border-2 border-parchment-dark bg-parchment-pale p-space-6 text-ink-black"
      >
        <h2 id={titleId} className="font-display text-heading">
          {removeTitle(profile.name)}
        </h2>
        <p id={textId} className="font-body text-body">
          {removeText(profile.name)}
        </p>
        <div className="flex flex-wrap justify-end gap-space-3">
          <button ref={keep} type="button" onClick={onCancel} className={`${BUTTON} bg-lantern-amber text-ink-black`}>
            {COPY.keep}
          </button>
          <button ref={remove} type="button" onClick={onConfirm} className={`${BUTTON} bg-night-elevated text-parchment-light`}>
            {COPY.removeConfirm}
          </button>
        </div>
      </div>
    </div>
  )
}
