import { useId, useRef, useState } from 'react'
import type { FormEvent, Ref } from 'react'

import { Button } from '@ui/Button'

import { COPY, parentQuestion } from './playerSelectCopy'

export interface ParentCheckProps {
  onPass: () => void
  onBack: () => void
  /** Injected by tests; defaults to Math.random */
  random?: () => number
  headingRef?: Ref<HTMLHeadingElement>
}

function draw(random: () => number): [number, number] {
  return [6 + Math.floor(random() * 4), 6 + Math.floor(random() * 4)]
}

/**
 * A simple grown-up question before removal controls appear (REQ-P06-01,
 * P06-02). No time or attempt limit. A deterrent for young children, not a
 * security control (REQ-P06-08).
 */
export function ParentCheck({ onPass, onBack, random = Math.random, headingRef }: ParentCheckProps) {
  const inputId = useId()
  const [[a, b], setPair] = useState(() => draw(random))
  const [answer, setAnswer] = useState('')
  const [missed, setMissed] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  function submit(event?: FormEvent) {
    event?.preventDefault()
    if (Number(answer.trim()) === a * b && answer.trim() !== '') {
      onPass()
      return
    }
    setMissed(true)
    setPair(draw(random))
    setAnswer('')
    input.current?.focus()
  }

  return (
    <form onSubmit={submit} noValidate className="flex w-full max-w-[480px] flex-col items-center gap-space-4">
      <h2 ref={headingRef} tabIndex={-1} className="font-display text-heading text-lantern-amber-light">
        {COPY.grownUps}
      </h2>
      <label htmlFor={inputId} className="font-body text-body text-parchment-light">
        {parentQuestion(a, b)}
      </label>
      <input
        ref={input}
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={answer}
        maxLength={3}
        onChange={(e) => {
          setAnswer(e.target.value)
        }}
        className="min-h-touch-comfortable w-[140px] rounded-xl border-2 border-parchment-dark bg-parchment-pale px-space-4 text-center font-ui text-[22px] text-ink-black"
      />
      <p className="min-h-[1.6em] font-body text-body text-parchment-mid">{missed ? COPY.parentMiss : ''}</p>
      <div className="flex flex-wrap justify-center gap-space-4">
        <Button label={COPY.back} variant="ghost" onClick={onBack} />
        <Button label={COPY.parentContinue} variant="secondary" onClick={() => { submit() }} />
      </div>
    </form>
  )
}
