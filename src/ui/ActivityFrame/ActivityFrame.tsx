import type { ReactNode, Ref } from 'react'

import { DIFFERENT_LINE, EXIT_LINE, SHOW_ME_LINE, TOGETHER_LINES } from '@core/realm/feedbackCopy'

export interface ActivityFrameProps {
  id: string
  title: string
  instruction: string
  /** 0-based. Shown as dots; the activity never counts down. */
  round: number
  totalRounds: number
  canTryDifferent: boolean
  canFinishTogether: boolean
  onShowMe: () => void
  onTryDifferent: () => void
  onTogether: () => void
  onExit: () => void
  headingRef?: Ref<HTMLHeadingElement>
  /** Optional demo or feedback shown under the instruction. */
  status?: ReactNode
  children: ReactNode
}

const CONTROL =
  'flex min-h-touch-min min-w-touch-min items-center justify-center rounded-full border-2 border-moon-purple bg-night-elevated/95 px-space-4 font-ui text-body-sm font-semibold text-parchment-light hover:bg-night-surface'

/**
 * The close-up HUD around an activity (design §3.8, REQ-R03-02). Title, round
 * dots, a short instruction, Show me how, Try a different one (after a try),
 * Let's do this one together (hint step 4) and a way back. No timer.
 */
export function ActivityFrame({
  id,
  title,
  instruction,
  round,
  totalRounds,
  canTryDifferent,
  canFinishTogether,
  onShowMe,
  onTryDifferent,
  onTogether,
  onExit,
  headingRef,
  status,
  children,
}: ActivityFrameProps) {
  const headingId = `activity-${id}-title`
  return (
    <section role="region" aria-labelledby={headingId} data-activity-frame={id} className="absolute inset-0 z-overlay flex flex-col">
      <div data-activity-bar="" data-avoid-bubble="" className="flex flex-wrap items-center gap-space-3 bg-night-deep/80 px-space-4 py-space-2">
        <h2 id={headingId} ref={headingRef} tabIndex={-1} className="font-display text-heading text-parchment-light">
          {title}
        </h2>
        <RoundDots round={round} total={totalRounds} />
        <div className="ml-auto flex flex-wrap gap-space-2">
          <button type="button" className={CONTROL} onClick={onShowMe}>
            {SHOW_ME_LINE}
          </button>
          {canTryDifferent ? (
            <button type="button" className={CONTROL} onClick={onTryDifferent}>
              {DIFFERENT_LINE}
            </button>
          ) : null}
          {canFinishTogether ? (
            <button type="button" className={CONTROL} onClick={onTogether}>
              {TOGETHER_LINES[0]}
            </button>
          ) : null}
          <button type="button" className={CONTROL} onClick={onExit}>
            {EXIT_LINE}
          </button>
        </div>
      </div>
      <p data-activity-instruction="" className="self-center px-space-4 pt-space-3 text-center font-body text-body text-parchment-light">
        {instruction}
      </p>
      {status ? <div className="flex justify-center pt-space-2">{status}</div> : null}
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-space-4">{children}</div>
    </section>
  )
}

function RoundDots({ round, total }: { round: number; total: number }) {
  return (
    <div aria-label={`Round ${String(round + 1)}`} role="img" className="flex gap-space-1">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={`dot-${String(i)}`}
          aria-hidden="true"
          className={`h-3 w-3 rounded-full border-2 border-lantern-amber-light ${i < round ? 'bg-lantern-amber-light' : ''} ${i === round ? 'ring-2 ring-moon-purple-light' : ''}`}
        />
      ))}
    </div>
  )
}
