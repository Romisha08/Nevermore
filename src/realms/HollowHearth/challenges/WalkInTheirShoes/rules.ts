import type { ShoesSituation, Side } from './content'

// Walk in Their Shoes (design §6.17). Pure. Nothing is judged: a round is done once both sides
// have been visited (a thought chosen in each) and one kind response has been watched.

export type SideKey = 'a' | 'b'

export interface ShoesProgress {
  /** The thought chosen in each pair of shoes, by index. */
  thought: Partial<Record<SideKey, number>>
  /** The chosen response, once watched. */
  response: string | null
}

export const START: ShoesProgress = { thought: {}, response: null }

export function sideOf(s: ShoesSituation, key: SideKey): Side {
  return key === 'a' ? s.a : s.b
}

export function visited(p: ShoesProgress, key: SideKey): boolean {
  return p.thought[key] !== undefined
}

/** Responses appear once both sides have been visited. */
export function canRespond(p: ShoesProgress): boolean {
  return visited(p, 'a') && visited(p, 'b')
}

export function roundDone(p: ShoesProgress): boolean {
  return canRespond(p) && p.response !== null
}

/** Which shoes a nudge points at: the first side not yet visited. */
export function nextSide(p: ShoesProgress): SideKey | null {
  if (!visited(p, 'a')) return 'a'
  if (!visited(p, 'b')) return 'b'
  return null
}
