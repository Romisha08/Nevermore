// ═══════════════════════════════════════════════════════════════════════════
// Lost Forest Paths rules (design §6.1). Pure: the board asks `fits` whether
// a stone belongs in a gap. Every stone is a shape plus a carved mark, never
// a colour alone (REQ-R08). Sizes appear only in "growing" puzzles.
// ═══════════════════════════════════════════════════════════════════════════

export type Shape = 'round' | 'triangle' | 'square' | 'drop'
export type Mark = 'mushroom' | 'leaf' | 'acorn' | 'fern' | 'moon' | 'star' | 'rabbit' | 'duck' | 'deer'
export type Size = 'small' | 'medium' | 'large'

export interface Token {
  shape: Shape
  mark: Mark
  size: Size
}

export type Clue = { footprint: Mark } | { outline: Shape } | { hollow: true }

export type Cell = { kind: 'stone'; token: Token } | { kind: 'gap'; clue?: Clue }

export type PuzzleKind = 'repeat' | 'growing' | 'twoAttr' | 'missing' | 'footprint' | 'shapeClue' | 'oddOneOut'

export interface Stone {
  id: string
  token: Token
}

export interface PathPuzzle {
  id: string
  kind: PuzzleKind
  cells: readonly Cell[]
  /** The loose stones on the moss. */
  stones: readonly Stone[]
  /** Odd one out: what the path's stones share (their mark, or their category). */
  oddBy?: 'mark' | 'category'
}

export const SIZE_ORDER: readonly Size[] = ['small', 'medium', 'large']

const CATEGORY: Record<Mark, 'plant' | 'sky' | 'animal'> = {
  mushroom: 'plant',
  leaf: 'plant',
  acorn: 'plant',
  fern: 'plant',
  moon: 'sky',
  star: 'sky',
  rabbit: 'animal',
  duck: 'animal',
  deer: 'animal',
}

export const sameToken = (a: Token, b: Token) => a.shape === b.shape && a.mark === b.mark && a.size === b.size

export function categoryOf(mark: Mark): 'plant' | 'sky' | 'animal' {
  return CATEGORY[mark]
}

/** Shorthand used by the content: 'leaf' is a medium round leaf stone. */
export function t(mark: Mark, shape: Shape = 'round', size: Size = 'medium'): Token {
  return { shape, mark, size }
}

const known = (cells: readonly Cell[]) => cells.map((c) => (c.kind === 'stone' ? c.token : null))

/** The smallest repeating unit (2 or more) that every visible stone agrees with, or null. */
export function periodOf(cells: readonly Cell[]): number | null {
  const seq = known(cells)
  for (let p = 2; p < seq.length; p++) {
    let ok = true
    for (let i = 0; i < seq.length && ok; i++) {
      const a = seq[i]
      if (!a) continue
      for (let j = i + p; j < seq.length; j += p) {
        const b = seq[j]
        if (b && !sameToken(a, b)) ok = false
      }
    }
    if (ok) return p
  }
  return null
}

/** What a gap in a repeating path must hold: the stone at the same place in the unit. */
export function expectedInPattern(cells: readonly Cell[], gap: number): Token | null {
  const p = periodOf(cells)
  if (p === null) return null
  const seq = known(cells)
  for (let i = gap % p; i < seq.length; i += p) {
    const v = seq[i]
    if (v) return v
  }
  return null
}

/** A three-stone run that grows small, medium, large: the gap takes the missing size. */
export function expectedInRun(cells: readonly Cell[], gap: number): Token | null {
  const first = known(cells).find((v): v is Token => v !== null)
  if (!first || gap >= SIZE_ORDER.length) return null
  return { ...first, size: SIZE_ORDER[gap] }
}

/** Odd one out: the stone whose mark (or category) differs from every stone on the path. */
export function isOddOne(puzzle: PathPuzzle, token: Token): boolean {
  const key = (x: Token) => (puzzle.oddBy === 'category' ? categoryOf(x.mark) : x.mark)
  const path = known(puzzle.cells).filter((v): v is Token => v !== null)
  return path.length > 0 && path.every((p) => key(p) !== key(token))
}

/** Does `token` belong in gap `gap` of `puzzle`? */
export function fits(puzzle: PathPuzzle, gap: number, token: Token): boolean {
  const cell = puzzle.cells[gap]
  if (cell.kind !== 'gap') return false
  switch (puzzle.kind) {
    case 'repeat':
    case 'growing':
    case 'twoAttr': {
      const want = expectedInPattern(puzzle.cells, gap)
      return want !== null && sameToken(want, token)
    }
    case 'missing': {
      const want = expectedInRun(puzzle.cells, gap)
      return want !== null && sameToken(want, token)
    }
    case 'footprint':
      return cell.clue !== undefined && 'footprint' in cell.clue && cell.clue.footprint === token.mark
    case 'shapeClue':
      return cell.clue !== undefined && 'outline' in cell.clue && cell.clue.outline === token.shape
    case 'oddOneOut':
      return isOddOne(puzzle, token)
  }
}

export const gapIndexes = (p: PathPuzzle) => p.cells.flatMap((c, i) => (c.kind === 'gap' ? [i] : []))

/** True when some choice of distinct loose stones fills every gap. */
export function isSolvable(puzzle: PathPuzzle): boolean {
  const gaps = gapIndexes(puzzle)
  const used = new Set<string>()
  const place = (k: number): boolean => {
    if (k === gaps.length) return true
    for (const s of puzzle.stones) {
      if (used.has(s.id) || !fits(puzzle, gaps[k], s.token)) continue
      used.add(s.id)
      if (place(k + 1)) return true
      used.delete(s.id)
    }
    return false
  }
  return place(0)
}

/** Loose stones that fit no gap: the hint ladder takes up to two of them away. */
export function distractors(puzzle: PathPuzzle): Stone[] {
  const gaps = gapIndexes(puzzle)
  return puzzle.stones.filter((s) => !gaps.some((g) => fits(puzzle, g, s.token)))
}

// ─── Words ──────────────────────────────────────────────────────────────────

export function tokenName(token: Token): string {
  const size = token.size === 'medium' ? '' : `${token.size} `
  const shape = token.shape === 'round' ? '' : `${token.shape} `
  return `${size}${shape}${token.mark}`
}

function clueName(clue: Clue | undefined): string {
  if (!clue) return ''
  if ('footprint' in clue) return `, ${clue.footprint} footprints`
  if ('outline' in clue) return `, ${clue.outline} outline`
  return ''
}

/** "Gap 2 of 5, after leaf, before leaf", "Stone 1 of 5, leaf" (design §6.1). */
export function cellLabel(puzzle: PathPuzzle, index: number): string {
  const cell = puzzle.cells[index]
  const n = puzzle.cells.length
  if (cell.kind === 'gap' && cell.clue && 'hollow' in cell.clue) return 'The hollow beside the path'
  if (cell.kind === 'stone') return `Stone ${String(index + 1)} of ${String(n)}, ${tokenName(cell.token)}`
  const before = puzzle.cells[index - 1] as Cell | undefined
  const after = puzzle.cells[index + 1] as Cell | undefined
  const near = [
    before?.kind === 'stone' ? `after ${tokenName(before.token)}` : '',
    after?.kind === 'stone' ? `before ${tokenName(after.token)}` : '',
  ].filter(Boolean)
  return [`Gap ${String(index + 1)} of ${String(n)}${clueName(cell.clue)}`, ...near].join(', ')
}

/** The path read aloud: "The pattern so far: mushroom, leaf, mushroom." */
export function patternText(puzzle: PathPuzzle): string {
  const words = puzzle.cells
    .filter((c) => !(c.kind === 'gap' && c.clue && 'hollow' in c.clue))
    .map((c) => (c.kind === 'stone' ? tokenName(c.token) : 'gap'))
  return `The pattern so far: ${words.join(', ')}.`
}
