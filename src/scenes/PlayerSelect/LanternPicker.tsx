import { useId, useRef } from 'react'
import type { KeyboardEvent } from 'react'

import { LANTERNS } from '@core/profiles'
import type { LanternId } from '@core/profiles'
import { LanternIcon } from '@ui/LanternIcon'

import { COPY } from './playerSelectCopy'

export interface LanternPickerProps {
  value: LanternId | null
  taken: ReadonlySet<LanternId>
  onChange: (id: LanternId) => void
}

const NEXT: Partial<Record<string, 1 | -1>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/** A radio group of the six lanterns (REQ-P04, P09-03). Taken lanterns are shown but cannot be chosen. */
export function LanternPicker({ value, taken, onChange }: LanternPickerProps) {
  const labelId = useId()
  const refs = useRef(new Map<LanternId, HTMLButtonElement>())
  const free = LANTERNS.filter((l) => !taken.has(l.id))

  function move(event: KeyboardEvent<HTMLButtonElement>) {
    const step = NEXT[event.key]
    let target: LanternId | undefined
    if (step) {
      const at = free.findIndex((l) => l.id === value)
      target = free[(at + step + free.length) % free.length]?.id
    } else if (event.key === 'Home') target = free[0]?.id
    else if (event.key === 'End') target = free[free.length - 1]?.id
    if (!target) return
    event.preventDefault()
    onChange(target)
    refs.current.get(target)?.focus()
  }

  return (
    <div className="flex flex-col items-center gap-space-3">
      <p id={labelId} className="text-center font-body text-body text-parchment-light">
        {COPY.lanternLabel}
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap justify-center gap-space-3">
        {LANTERNS.map((l) => {
          const isTaken = taken.has(l.id)
          const checked = value === l.id
          return (
            <button
              key={l.id}
              ref={(el) => {
                if (el) refs.current.set(l.id, el)
                else refs.current.delete(l.id)
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-disabled={isTaken}
              aria-label={isTaken ? `${l.label}, ${COPY.taken.toLowerCase()}` : l.label}
              tabIndex={checked || (value === null && l.id === free[0]?.id) ? 0 : -1}
              data-lantern-option={l.id}
              onClick={() => {
                if (!isTaken) onChange(l.id)
              }}
              onKeyDown={move}
              className={[
                'flex min-h-touch-comfortable min-w-touch-comfortable flex-col items-center gap-space-1 rounded-xl border-2 p-space-2',
                checked ? 'border-lantern-amber bg-night-elevated' : 'border-transparent bg-night-surface',
                isTaken ? 'cursor-not-allowed opacity-40' : 'hover:border-parchment-dark',
              ].join(' ')}
            >
              <LanternIcon lantern={l.id} size={64} />
              <span className="font-ui text-body-sm text-parchment-light">{isTaken ? COPY.taken : '\u00a0'}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
