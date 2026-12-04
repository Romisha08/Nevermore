import { lanternText } from './lanternText'
import type { LanternState } from './lanternText'

export interface ProgressLanternsProps {
  /** One state per activity, in tray order. */
  lanterns: readonly LanternState[]
}

/**
 * The quiet progress indicator (REQ-R02-06): three small lanterns. Dim when
 * untried, outlined once opened, lit with a flame shape once complete. No
 * numbers, bars or "remaining" counts are ever shown.
 */
export function ProgressLanterns({ lanterns }: ProgressLanternsProps) {
  return (
    <div data-lanterns="" data-avoid-bubble="" className="flex items-center gap-space-2">
      <p className="sr-only">{lanternText(lanterns)}</p>
      {lanterns.map((state, i) => (
        <Lantern key={`lantern-${String(i)}`} state={state} />
      ))}
    </div>
  )
}

function Lantern({ state }: { state: LanternState }) {
  const frame = state === 'dim' ? '#6B5F8A' : '#FFCF7A'
  return (
    <svg aria-hidden="true" data-lantern={state} viewBox="0 0 24 32" className="h-8 w-6">
      <path d="M8 3h8M12 1v2" stroke={frame} strokeWidth="1.6" strokeLinecap="round" />
      <rect
        x="5"
        y="6"
        width="14"
        height="20"
        rx="4"
        fill={state === 'lit' ? '#2E2654' : '#1A1430'}
        stroke={frame}
        strokeWidth={state === 'dim' ? 1.2 : 2}
        strokeDasharray={state === 'dim' ? '2 2' : undefined}
      />
      {state === 'lit' ? <path d="M12 10c2 3 3.5 4.5 3.5 7a3.5 3.5 0 0 1-7 0c0-2 1-3 2-4 0 1.5.8 2.5 1.5 2.5 0-2.5-.8-4 0-5.5z" fill="#FFCF7A" /> : null}
      <path d="M7 28h10" stroke={frame} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
