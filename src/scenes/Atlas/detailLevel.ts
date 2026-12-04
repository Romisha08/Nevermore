// ═══════════════════════════════════════════════════════════════════════════
// Full or lite detail (design §11.4). Lite is chosen once per page session and
// never goes back to full. Reduced motion is reported separately: it produces
// the static form, not lite.
// ═══════════════════════════════════════════════════════════════════════════

export type DetailLevel = 'full' | 'lite'

export interface DetailSignals {
  /** navigator.deviceMemory in GB, when the browser reports it. */
  deviceMemory?: number
  /** navigator.hardwareConcurrency. */
  hardwareConcurrency?: number
  /** navigator.connection.saveData. */
  saveData?: boolean
  /** The query string, for the QA override. */
  search?: string
}

/** The signals that mark a weak device (design §11.4). Pure, so it can be tested. */
export function decideDetail(signals: DetailSignals): DetailLevel {
  const params = new URLSearchParams(signals.search ?? '')
  const override = params.get('atlasDetail')
  if (override === 'lite') return 'lite'
  if (override === 'full') return 'full'
  if (signals.saveData === true) return 'lite'
  if (signals.deviceMemory !== undefined && signals.deviceMemory <= 2) return 'lite'
  if (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency <= 2) return 'lite'
  return 'full'
}

interface NavigatorExtras {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

export function readSignals(): DetailSignals {
  if (typeof navigator === 'undefined') return {}
  const nav = navigator as Navigator & NavigatorExtras
  return {
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    saveData: nav.connection?.saveData,
    search: typeof window === 'undefined' ? '' : window.location.search,
  }
}

let current: DetailLevel | null = null
let forced = false
const listeners = new Set<() => void>()

function emit(): void {
  for (const l of listeners) l()
}

/** The detail level for this session. Decided on first use. */
export function getDetailLevel(): DetailLevel {
  if (current === null) {
    current = decideDetail(readSignals())
    const override = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search).get('atlasDetail')
    forced = override === 'lite' || override === 'full'
  }
  return current
}

/** One-way downgrade (frame monitor, WebGL failure). Ignored when QA forced full. */
export function downgradeToLite(): void {
  getDetailLevel()
  if (current === 'lite' || forced) return
  current = 'lite'
  emit()
}

export function subscribeDetail(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** For tests only. */
export function resetDetailForTests(): void {
  current = null
  forced = false
  listeners.clear()
}
