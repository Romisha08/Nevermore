import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ExpressionFace } from './ExpressionFace'
import { EMOTIONS, EXPRESSIONS, expressionFor, mouthPath } from './expressions'

// The shared ExpressionRig (Spec 04 design §6.16, §7.6): a tested table from feelings to numbers.

describe('ExpressionRig table', () => {
  it('covers the seven feelings and a calm resting face', () => {
    expect([...EMOTIONS].sort()).toEqual(['excited', 'frustrated', 'happy', 'lonely', 'sad', 'surprised', 'worried'])
    expect(Object.keys(EXPRESSIONS).sort()).toEqual([...EMOTIONS, 'calm'].sort())
  })

  it('keeps every value in its readable range', () => {
    for (const [name, p] of Object.entries(EXPRESSIONS)) {
      expect(Math.abs(p.brow), name).toBeLessThanOrEqual(25)
      expect(p.lid, name).toBeGreaterThanOrEqual(0.2)
      expect(p.lid, name).toBeLessThanOrEqual(1)
      expect(Math.abs(p.mouth), name).toBeLessThanOrEqual(1)
      expect(p.mouthOpen, name).toBeGreaterThanOrEqual(0)
      expect(p.mouthOpen, name).toBeLessThanOrEqual(1)
      expect(Math.abs(p.tilt), name).toBeLessThanOrEqual(10)
      expect(Math.abs(p.lean), name).toBeLessThanOrEqual(10)
    }
  })

  it('maps each feeling the way faces usually show it', () => {
    expect(expressionFor('happy').mouth).toBeGreaterThan(0.5)
    expect(expressionFor('excited').mouthOpen).toBeGreaterThan(0.5)
    expect(expressionFor('surprised').browLift).toBeGreaterThan(expressionFor('calm').browLift)
    expect(expressionFor('surprised').mouthOpen).toBeGreaterThan(0.5)
    for (const e of ['sad', 'worried', 'lonely'] as const) expect(expressionFor(e).brow, e).toBeGreaterThan(0)
    expect(expressionFor('frustrated').brow).toBeLessThan(0)
    for (const e of ['sad', 'lonely', 'frustrated'] as const) expect(expressionFor(e).mouth, e).toBeLessThan(0)
    for (const e of ['sad', 'lonely'] as const) expect(expressionFor(e).lean, e).toBeLessThan(0)
  })

  it('gives every feeling its own face, so no two can be confused', () => {
    const keys = Object.values(EXPRESSIONS).map((p) => [p.brow, p.browLift, p.lid, p.mouth, p.mouthOpen].join(','))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('draws a closed mouth as a curve and an open one as a closed shape', () => {
    expect(mouthPath(0, 0, 10, 1, 0)).not.toMatch(/Z$/)
    expect(mouthPath(0, 0, 10, 1, 0.8)).toMatch(/Z$/)
  })
})

describe('ExpressionFace', () => {
  it('draws two eyes with brows and a mouth, marked with its expression', () => {
    const { container } = render(
      <svg>
        <ExpressionFace expression="worried" cx={20} cy={20} r={15} ink="#1C1424" />
      </svg>,
    )
    expect(container.querySelector('[data-expression="worried"]')).not.toBeNull()
    expect(container.querySelectorAll('[data-part="eye"]')).toHaveLength(2)
    expect(container.querySelectorAll('[data-part="brow"]')).toHaveLength(2)
    expect(container.querySelector('[data-part="mouth"]')).not.toBeNull()
  })
})
