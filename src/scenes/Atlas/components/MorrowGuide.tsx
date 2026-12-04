import type { ReactNode } from 'react'

import { Button } from '@ui/Button'
import { DialogBox } from '@ui/DialogBox'
import { Morrow } from '@ui/Morrow'

import { ATLAS_STRINGS } from '../atlasContent'
import type { MorrowGuide as Guide } from '../hooks/useMorrowGuide'
import { IDLE_CAPTION, WELCOME_LINES } from '../morrowAtlasDialogue'

import { AUDIO_GUTTER_PX } from './frameLayout'

export interface MorrowGuideProps {
  guide: Guide
  /** `column`: dock on the left. `row`: dock at the bottom (phones, tall windows). */
  mode: 'column' | 'row'
  /** Morrow's size in px; 0 hides the figure (very short screens). */
  morrowSize: number
  /** The kingdom panel slot (it animates in and out). */
  panel?: ReactNode
  /** A kingdom panel is open: it replaces Morrow's card. */
  panelOpen?: boolean
  /** Text size from the desktop type scale. */
  textPx: number
  onHelp: () => void
  /** "Okay!" and "Skip" on the welcome. */
  onEndWelcome: () => void
}

const CARD = 'rounded-xl border border-parchment-dark bg-parchment-pale shadow-lg'

/**
 * Morrow and his card in the dock (design §9.5, §15.1). The dialogue live
 * region stays mounted, so each new line is announced; the idle caption is
 * plain text and announces nothing. Tapping Morrow is the same as "Help".
 */
export function MorrowGuide({ guide, mode, morrowSize, panel, panelOpen = false, textPx, onHelp, onEndWelcome }: MorrowGuideProps) {
  const { state, mood, spoken } = guide
  const welcome = state.kind === 'welcome'
  const lastWelcome = welcome && state.step === WELCOME_LINES.length - 1
  const speaking = spoken !== '' && !panelOpen
  const large = textPx > 16
  const gutter = mode === 'row' ? { paddingRight: AUDIO_GUTTER_PX } : undefined

  return (
    <div data-morrow-guide={state.kind} className={mode === 'column' ? 'flex w-full flex-col items-center gap-space-4' : 'flex w-full items-start gap-space-3'}>
      {morrowSize > 0 && (
        // Pointer convenience only: "Help" is the keyboard and screen-reader equivalent.
        <div aria-hidden="true" data-morrow-tap="" className="shrink-0 cursor-pointer" onClick={onHelp}>
          <Morrow mood={mood} size={morrowSize} />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-space-3 self-stretch">
        <div className={speaking ? '' : 'sr-only'} data-morrow-dialogue="">
          <DialogBox text={spoken} speakerName="Morrow" className={large ? '[&_p+p]:!text-[18px]' : ''} />
        </div>
        {panel}
        {!panelOpen && welcome && (
          <div className="flex flex-wrap items-center justify-end gap-space-2" style={gutter}>
            <Button label={ATLAS_STRINGS.skip} variant="ghost" onClick={onEndWelcome} />
            <Button
              label={lastWelcome ? ATLAS_STRINGS.okay : ATLAS_STRINGS.next}
              onClick={lastWelcome ? onEndWelcome : guide.next}
            />
          </div>
        )}
        {!panelOpen && !welcome && (
          <div data-idle-caption="" className={`${CARD} flex items-center justify-between gap-space-3 px-space-4 py-space-2`} style={gutter}>
            <p className="font-body text-ink-black" style={{ fontSize: textPx }}>
              {IDLE_CAPTION}
            </p>
            <Button label={ATLAS_STRINGS.help} variant="secondary" onClick={onHelp} className="shrink-0" />
          </div>
        )}
      </div>
    </div>
  )
}
