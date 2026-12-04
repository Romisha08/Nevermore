import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { findForbidden, findThresholdPhrases } from '@core/realm/feedbackCopy'

import { ProgressLanterns } from './ProgressLanterns'
import { lanternText } from './lanternText'
import type { LanternState } from './lanternText'

afterEach(() => {
  cleanup()
})

const ALL: LanternState[][] = []
for (const a of ['dim', 'outlined', 'lit'] as const)
  for (const b of ['dim', 'outlined', 'lit'] as const) for (const c of ['dim', 'outlined', 'lit'] as const) ALL.push([a, b, c])

describe('ProgressLanterns (REQ-R02-06, R02-11)', () => {
  it('describes only what is lit', () => {
    expect(lanternText(['dim', 'dim', 'dim'])).toBe('No lanterns are lit.')
    expect(lanternText(['lit', 'outlined', 'dim'])).toBe('One lantern is lit.')
    expect(lanternText(['lit', 'lit', 'dim'])).toBe('Two lanterns are lit.')
    expect(lanternText(['lit', 'lit', 'lit'])).toBe('Three lanterns are lit.')
  })

  it.each(ALL.map((l) => [l.join(' '), l] as const))('%s: matches the state, with no numbers, threshold or forbidden words', (_name, lanterns) => {
    const { container } = render(<ProgressLanterns lanterns={lanterns} />)
    const text = container.textContent ?? ''
    expect(text).toBe(lanternText(lanterns))
    expect(text).not.toMatch(/\d/)
    expect(findThresholdPhrases(text)).toEqual([])
    expect(findForbidden(text)).toEqual([])
    const shown = [...container.querySelectorAll<SVGElement>('[data-lantern]')].map((el) => el.dataset.lantern)
    expect(shown).toEqual(lanterns)
  })

  it('shows a lit lantern by a flame shape, not colour alone', () => {
    const { container } = render(<ProgressLanterns lanterns={['lit', 'dim', 'outlined']} />)
    const [lit, dim, outlined] = [...container.querySelectorAll('[data-lantern]')]
    expect(lit.querySelectorAll('path')).toHaveLength(3)
    expect(outlined.querySelectorAll('path')).toHaveLength(2)
    expect(dim.querySelector('rect')?.getAttribute('stroke-dasharray')).toBe('2 2')
  })
})
