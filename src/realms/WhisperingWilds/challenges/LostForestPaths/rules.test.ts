import { describe, expect, it } from 'vitest'

import { assertPool } from '@core/realm/contentPicker'

import { PATH_PUZZLES } from './content'
import { cellLabel, distractors, expectedInPattern, fits, gapIndexes, isOddOne, isSolvable, patternText, periodOf, t } from './rules'
import type { PathPuzzle } from './rules'

const ALL: PathPuzzle[] = [...PATH_PUZZLES[1], ...PATH_PUZZLES[2], ...PATH_PUZZLES[3]]

describe('Lost Forest Paths content (design §6.1)', () => {
  it('has at least 6 puzzles per tier with unique ids', () => {
    expect(() => {
      assertPool(PATH_PUZZLES, 'lost-forest-paths')
    }).not.toThrow()
  })

  it.each(ALL.map((p) => [p.id, p] as const))('%s: at most 3 gaps and 5 loose stones, and it can be solved', (_id, p) => {
    expect(gapIndexes(p).length).toBeGreaterThanOrEqual(1)
    expect(gapIndexes(p).length).toBeLessThanOrEqual(3)
    expect(p.stones.length).toBeLessThanOrEqual(5)
    expect(isSolvable(p)).toBe(true)
  })

  it.each(ALL.filter((p) => ['repeat', 'growing', 'twoAttr'].includes(p.kind)).map((p) => [p.id, p] as const))(
    '%s: the visible stones show a repeating unit of 2 or more, and every gap has a clear answer',
    (_id, p) => {
      expect(periodOf(p.cells)).toBeGreaterThanOrEqual(2)
      for (const g of gapIndexes(p)) expect(expectedInPattern(p.cells, g)).not.toBeNull()
    },
  )

  it.each(ALL.filter((p) => p.kind === 'oddOneOut').map((p) => [p.id, p] as const))('%s: exactly one loose stone is the odd one out', (_id, p) => {
    expect(p.stones.filter((s) => isOddOne(p, s.token))).toHaveLength(1)
  })

  it.each(ALL.filter((p) => p.kind === 'footprint').map((p) => [p.id, p] as const))('%s: each footprint takes only its own animal', (_id, p) => {
    for (const g of gapIndexes(p)) expect(p.stones.filter((s) => fits(p, g, s.token))).toHaveLength(1)
  })
})

describe('Lost Forest Paths rules', () => {
  const ab: PathPuzzle = PATH_PUZZLES[1][0]

  it('continues an AB pattern', () => {
    expect(fits(ab, 4, t('mushroom'))).toBe(true)
    expect(fits(ab, 4, t('leaf'))).toBe(false)
    expect(fits(ab, 0, t('mushroom'))).toBe(false)
  })

  it('finds the missing size in a growing run', () => {
    const run = PATH_PUZZLES[1].find((p) => p.kind === 'missing')
    if (!run) throw new Error('no run')
    expect(fits(run, 1, t('leaf'))).toBe(true)
    expect(fits(run, 1, t('leaf', 'round', 'large'))).toBe(false)
  })

  it('matches outlines by shape only', () => {
    const p = PATH_PUZZLES[2].find((x) => x.id === 't2-outlines')
    if (!p) throw new Error('no outlines')
    expect(fits(p, 1, t('star', 'triangle'))).toBe(true)
    expect(fits(p, 1, t('star', 'square'))).toBe(false)
  })

  it('never lists a fitting stone as a distractor', () => {
    for (const p of ALL) for (const d of distractors(p)) for (const g of gapIndexes(p)) expect(fits(p, g, d.token)).toBe(false)
  })

  it('names gaps by their neighbours, and reads the pattern as text', () => {
    expect(cellLabel(ab, 4)).toBe('Gap 5 of 5, after leaf')
    expect(cellLabel(ab, 0)).toBe('Stone 1 of 5, mushroom')
    expect(patternText(ab)).toBe('The pattern so far: mushroom, leaf, mushroom, leaf, gap.')
  })
})
