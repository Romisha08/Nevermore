import { useId, useState } from 'react'
import type { FormEvent, Ref } from 'react'

import { LANTERNS, MAX_NAME_LENGTH, checkName, useProfileStore } from '@core/profiles'
import type { LanternId, NameCheck, ProfileRecord } from '@core/profiles'
import { Button } from '@ui/Button'

import { LanternPicker } from './LanternPicker'
import { COPY } from './playerSelectCopy'

const HINTS: Record<Exclude<NameCheck, 'ok'>, string> = {
  empty: COPY.hintEmpty,
  'too-long': COPY.hintTooLong,
  characters: COPY.hintCharacters,
  taken: COPY.hintTaken,
}

export interface CreateExplorerFormProps {
  /** Shows the "We found an adventure" wording (REQ-P08-01) */
  migrating: boolean
  profiles: readonly ProfileRecord[]
  onCreated: (profile: ProfileRecord) => void
  /** Shown only when there are explorers to go back to */
  onBack?: () => void
  headingRef?: Ref<HTMLHeadingElement>
}

/** Name or nickname plus a lantern (REQ-P03, P04). */
export function CreateExplorerForm({ migrating, profiles, onCreated, onBack, headingRef }: CreateExplorerFormProps) {
  const inputId = useId()
  const hintId = useId()
  const taken = new Set<LanternId>(profiles.map((p) => p.lantern))
  const [name, setName] = useState('')
  const [lantern, setLantern] = useState<LanternId | null>(() => LANTERNS.find((l) => !taken.has(l.id))?.id ?? null)
  const check = checkName(name, profiles.map((p) => p.name))
  const ready = check === 'ok' && lantern !== null && !taken.has(lantern)

  function submit(event?: FormEvent) {
    event?.preventDefault()
    if (!ready) return
    const result = useProfileStore.getState().createProfile(name, lantern)
    if (result.ok) onCreated(result.profile)
  }

  return (
    <form onSubmit={submit} noValidate className="flex w-full max-w-[640px] flex-col items-center gap-space-5">
      <h2 ref={headingRef} tabIndex={-1} className="text-center font-display text-heading text-lantern-amber-light">
        {migrating ? COPY.migrateHeading : COPY.createHeading}
      </h2>
      {migrating && <p className="font-body text-body text-parchment-light">{COPY.migrateText}</p>}
      <div className="flex w-full max-w-[420px] flex-col gap-space-2">
        <label htmlFor={inputId} className="font-body text-body text-parchment-light">
          {COPY.nameLabel}
        </label>
        <input
          id={inputId}
          type="text"
          value={name}
          maxLength={MAX_NAME_LENGTH + 10}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          aria-describedby={hintId}
          onChange={(e) => {
            setName(e.target.value)
          }}
          className="min-h-touch-comfortable rounded-xl border-2 border-parchment-dark bg-parchment-pale px-space-4 font-ui text-[22px] text-ink-black"
        />
        <p id={hintId} className="min-h-[1.6em] font-body text-body text-parchment-mid">
          {check === 'ok' ? '' : HINTS[check]}
        </p>
      </div>
      <LanternPicker value={lantern} taken={taken} onChange={setLantern} />
      <div className="flex flex-wrap items-center justify-center gap-space-4">
        {onBack && <Button label={COPY.back} variant="ghost" onClick={onBack} />}
        <Button label={COPY.submit} disabled={!ready} onClick={() => { submit() }} className="min-h-touch-comfortable text-heading" />
      </div>
    </form>
  )
}
