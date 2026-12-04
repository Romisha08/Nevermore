import type { Ref } from 'react'

import type { ProfileRecord } from '@core/profiles'
import { Button } from '@ui/Button'
import { LanternIcon } from '@ui/LanternIcon'

import { CARD_CLASS } from './cardStyles'
import { COPY, removeButtonLabel } from './playerSelectCopy'

export interface GrownUpsPanelProps {
  profiles: readonly ProfileRecord[]
  onRemove: (profile: ProfileRecord) => void
  onDone: () => void
  headingRef?: Ref<HTMLHeadingElement>
}

/** Shown only after the parent check (REQ-P06-03). Cards here are not choosable. */
export function GrownUpsPanel({ profiles, onRemove, onDone, headingRef }: GrownUpsPanelProps) {
  return (
    <section className="flex w-full flex-col items-center gap-space-5" aria-labelledby="grown-ups-heading">
      <h2 id="grown-ups-heading" ref={headingRef} tabIndex={-1} className="font-display text-heading text-lantern-amber-light">
        {COPY.grownUps}
      </h2>
      <p className="font-body text-body text-parchment-light">{COPY.grownUpsText}</p>
      <ul aria-label={COPY.explorers} className="flex flex-wrap justify-center gap-space-5">
        {profiles.map((p) => (
          <li key={p.id} className="flex flex-col items-center gap-space-3">
            <div className={CARD_CLASS}>
              <LanternIcon lantern={p.lantern} size={80} />
              <span className="w-full break-words text-center">{p.name}</span>
            </div>
            <button
              type="button"
              aria-label={removeButtonLabel(p.name)}
              onClick={() => {
                onRemove(p)
              }}
              className="min-h-touch-min min-w-touch-min rounded-full border-2 border-parchment-dark bg-night-elevated px-space-4 font-ui text-body font-semibold text-parchment-light hover:bg-night-surface"
            >
              {COPY.remove}
            </button>
          </li>
        ))}
      </ul>
      <Button label={COPY.done} variant="secondary" onClick={onDone} />
    </section>
  )
}
