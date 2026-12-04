export type HotspotKind = 'activity' | 'curiosity' | 'character'
export type HotspotState = 'rest' | 'discovered' | 'done'

/** Minimum hit diameter in world units: 44 CSS px on the smallest stage (REQ-R02-03). */
export const HOTSPOT_MIN_DIAMETER = 124

/** The accessible name: the label plus its state, never a threshold or a count (REQ-R02-11). */
export function hotspotName(label: string, kind: HotspotKind, state: HotspotState): string {
  if (kind !== 'activity') return label
  if (state === 'done') return `${label}, lantern lit`
  return label
}
