import { describe, expect, it } from 'vitest'

import {
  ALL_FEEDBACK_LINES,
  MAX_LINE_WORDS,
  findForbidden,
  findThresholdPhrases,
  lineForHint,
  wordCount,
} from './feedbackCopy'

describe('feedbackCopy (REQ-R04-01, R04-06, R02-11)', () => {
  it.each(ALL_FEEDBACK_LINES)('%j is kind, short and threshold-free', (line) => {
    expect(findForbidden(line)).toEqual([])
    expect(findThresholdPhrases(line)).toEqual([])
    expect(wordCount(line)).toBeLessThanOrEqual(MAX_LINE_WORDS)
  })

  it.each([
    'That was wrong.',
    'You failed this one.',
    'A mistake!',
    'Bad try',
    'Don\u2019t lose it',
    'You lost.',
    'Game over',
    'Hurry up!',
    'Be quick',
    "Time's up",
    'No! Not that.',
  ])('flags %j', (text) => {
    expect(findForbidden(text).length).toBeGreaterThan(0)
  })

  it('allows "lost" as an adjective for story objects', () => {
    expect(findForbidden('Help me find the lost paths.')).toEqual([])
  })

  it.each(['2 of 3 lanterns', 'Just one more to go!', 'Almost there', 'Finish them all', 'Two remaining'])(
    'flags threshold wording %j',
    (text) => {
      expect(findThresholdPhrases(text).length).toBeGreaterThan(0)
    },
  )

  it('gives a line for every hint step', () => {
    for (const step of [1, 2, 3, 4] as const) expect(lineForHint(step, 3).length).toBeGreaterThan(0)
  })
})
