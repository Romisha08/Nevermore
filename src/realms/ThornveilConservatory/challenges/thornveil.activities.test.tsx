import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { assertPool, pickContent } from '@core/realm/contentPicker'
import { MAX_LINE_WORDS, findForbidden, findThresholdPhrases, wordCount } from '@core/realm/feedbackCopy'
import { resetRealmAudioForTests } from '@core/realm/hooks/useRealmAudio'
import type { ActivityDefinition, ActivityRun, CharacterApi, Tier } from '@core/realm/types'

import { ALL_SCIENCE_STATEMENTS, ANIMALS, EDUCATOR_REVIEWED, HABITATS, SOILS, WATERS } from '../content/science'
import type { AnimalId } from '../content/science'
import { MOONFLOWER_SETS } from './GrowTheMoonflower/content'
import GrowTheMoonflower from './GrowTheMoonflower/GrowTheMoonflower'
import { GROWTH_STATES, beamOnLeaves, growthState, leanToward, needLevels, roundKind, soilSuits, strayChoices, turnMirror, waterSuits } from './GrowTheMoonflower/rules'
import { HABITAT_SETS } from './PerfectHabitat/content'
import PerfectHabitat from './PerfectHabitat/PerfectHabitat'
import { allHome, domeToClose, habitatsFor, suitableDomes, suits } from './PerfectHabitat/rules'
import { SHADOW_TARGETS } from './ShadowExperiment/content'
import ShadowExperiment from './ShadowExperiment/ShadowExperiment'
import { LAMP_NOTCHES, RAIL_STOPS, SIZE_TOLERANCE_STOPS, compareShadow, cycleLamp, matches, shadowLean, shadowScale, shadowSoftness, shadowStretch, slide } from './ShadowExperiment/rules'

vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

const TIERS: Tier[] = [1, 2, 3]

function fakeRun(overrides: Partial<ActivityRun> = {}): ActivityRun {
  return { phase: 'playing', round: 0, totalRounds: 4, tier: 1, hintStep: 0, seed: 1, tried: false, fit: vi.fn(), notYet: vi.fn(), skipRound: vi.fn(), finishTogether: vi.fn(), ...overrides }
}
const fakeCharacter = (): CharacterApi => ({ say: vi.fn(), react: vi.fn(), look: vi.fn() })
const def = (id: string) => ({ id }) as ActivityDefinition
const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}
const el = (selector: string) => {
  const found = document.querySelector<HTMLElement>(selector)
  if (!found) throw new Error(`nothing matches ${selector}`)
  return found
}
const kind = (line: string) => {
  expect(findForbidden(line), line).toEqual([])
  expect(findThresholdPhrases(line), line).toEqual([])
  expect(wordCount(line), line).toBeLessThanOrEqual(MAX_LINE_WORDS)
}

beforeEach(() => {
  vi.useFakeTimers()
  resetRealmAudioForTests()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('science statements (Phase 5 extra acceptance, REQ-R19)', () => {
  it('live in one data file that is honestly marked as not yet reviewed by an educator', () => {
    expect(EDUCATOR_REVIEWED).toBe(false)
  })

  it.each(ALL_SCIENCE_STATEMENTS.map((s) => [s]))('"%s" is kind and short', (s) => {
    kind(s)
  })

  it('no activity file holds its own science sentence: the facts come only from science.ts', () => {
    const dir = resolve(import.meta.dirname)
    const files = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? files(join(d, n)) : [join(d, n)]))
    const sources = files(dir).filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\./.test(f))
    for (const f of sources) {
      const text = readFileSync(f, 'utf8')
      expect(text, f).not.toMatch(/['"`][A-Z][^'"`]*\b(needs|lives|holds water|lets the water|too soggy|too hard|shadow is|bigger shadow|smaller shadow)\b[^'"`]*\.['"`]/)
    }
  })
})

describe('Grow the Moonflower (design §6.10)', () => {
  it('has at least six sets per tier, each with exactly one suitable ground and one suitable amount', () => {
    expect(() => {
      assertPool(MOONFLOWER_SETS, 'grow-the-moonflower')
    }).not.toThrow()
    for (const t of TIERS)
      for (const s of MOONFLOWER_SETS[t]) {
        expect(s.soils.filter(soilSuits), s.id).toHaveLength(1)
        expect(s.waters.filter(waterSuits), s.id).toHaveLength(1)
        expect(s.waters, s.id).toHaveLength(3)
        expect(s.mirrorStart, s.id).not.toBe(s.mirrorTarget)
      }
  })

  it('tiers rise as designed: more grounds and a near-fit at tier 2, a half-lit need at tier 3', () => {
    for (const s of MOONFLOWER_SETS[1]) {
      expect(s.soils).toHaveLength(3)
      expect(s.soils).not.toContain('wet-mud')
      expect(s.subtle).toBe(false)
    }
    for (const s of MOONFLOWER_SETS[2]) {
      expect(s.soils).toHaveLength(4)
      expect(s.soils).toContain('wet-mud')
      expect(s.waters).toEqual(expect.arrayContaining(['cup', 'splash']))
    }
    for (const s of MOONFLOWER_SETS[3]) {
      expect(s.soils).toHaveLength(5)
      expect(s.subtle).toBe(true)
      expect(Object.values(needLevels(s))).toContain(0.5)
      expect(Math.abs(s.mirrorStart - s.mirrorTarget)).toBeGreaterThanOrEqual(2)
    }
  })

  it('rounds are soil, water, light and the care check, and no plant ever dies', () => {
    expect([0, 1, 2, 3].map(roundKind)).toEqual(['soil', 'water', 'light', 'care'])
    for (let round = 0; round < 4; round++) {
      expect(growthState(round, false)).toBe(round)
      expect(growthState(round, true)).toBe(round + 1)
      // Each round starts exactly where the last one ended: a "not yet" never takes growth away.
      if (round > 0) expect(growthState(round, false)).toBe(growthState(round - 1, true))
    }
    expect(growthState(3, true)).toBe(GROWTH_STATES - 1)
  })

  it('the mirror turns in five steps and the plant leans toward the beam', () => {
    expect(turnMirror(0, -1)).toBe(0)
    expect(turnMirror(4, 1)).toBe(4)
    expect(leanToward(0)).toBeLessThan(0)
    expect(leanToward(4)).toBeGreaterThan(0)
    expect(beamOnLeaves(MOONFLOWER_SETS[1][0], MOONFLOWER_SETS[1][0].mirrorTarget)).toBe(true)
    expect(strayChoices(['rich-soil', 'sand', 'pebbles', 'gravel'] as const, soilSuits)).toEqual(['sand', 'pebbles'])
  })

  it('a ground that does not suit gets a kind reaction, its reason, and leaves; rich soil grows a sprout', async () => {
    const run = fakeRun({ seed: 7 })
    const announce = vi.fn()
    render(<GrowTheMoonflower definition={def('grow-the-moonflower')} run={run} character={fakeCharacter()} announce={announce} demoRequest={0} still={false} />)
    const set = pickContent(MOONFLOWER_SETS, 1, 7, new Set())
    const poor = set.soils.find((s) => !soilSuits(s))
    if (!poor) throw new Error('no poor soil')
    fireEvent.click(el(`[data-choice="${poor}"]`))
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(announce).toHaveBeenCalledWith(expect.stringContaining(SOILS[poor].why))
    expect(el('[data-roots]')).toHaveAttribute('data-roots', 'wandering')
    expect(el('[data-plant-state]')).toHaveAttribute('data-plant-state', '0')
    await flush(1300)
    expect(document.querySelector(`[data-choice="${poor}"]`)).toBeNull()
    fireEvent.click(el('[data-choice="rich-soil"]'))
    expect(el('[data-plant-state]')).toHaveAttribute('data-plant-state', '1')
    await flush(1000)
    expect(run.fit).toHaveBeenCalledTimes(1)
  })

  it('round 2 waters with a cup; a splash droops it and it recovers, never shrinking', async () => {
    const run = fakeRun({ round: 1, tier: 2, seed: 3 })
    render(<GrowTheMoonflower definition={def('grow-the-moonflower')} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    fireEvent.click(el('[data-choice="splash"]'))
    expect(run.notYet).toHaveBeenCalled()
    expect(el('[data-plant-state]')).toHaveAttribute('data-plant-state', '1')
    expect(el('[data-plant-state]')).toHaveAttribute('data-droop', 'true')
    await flush(10)
    expect(el('[data-plant-state]')).toHaveAttribute('data-droop', 'false')
    fireEvent.click(el('[data-choice="cup"]'))
    await flush(10)
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(el('[data-plant-state]')).toHaveAttribute('data-plant-state', '2')
  })

  it('round 3 turns the mirror with the arrow keys until the beam reaches the leaves', async () => {
    const run = fakeRun({ round: 2, tier: 3, seed: 11 })
    render(<GrowTheMoonflower definition={def('grow-the-moonflower')} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    const set = pickContent(MOONFLOWER_SETS, 3, 11, new Set())
    const group = el('[data-mirror]')
    for (let k = 0; k < 5 && vi.mocked(run.fit).mock.calls.length === 0; k++) {
      fireEvent.keyDown(group, { key: set.mirrorTarget > set.mirrorStart ? 'ArrowRight' : 'ArrowLeft' })
      await flush(10)
    }
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(run.notYet).not.toHaveBeenCalled()
    expect(el('[data-beam-on]')).toHaveAttribute('data-beam-on', 'true')
  })

  it('round 4 restores the dim need; hint step 2 pulses it and step 3 removes two choices', () => {
    const run = fakeRun({ round: 3, tier: 3, seed: 5, hintStep: 3 })
    const character = fakeCharacter()
    render(<GrowTheMoonflower definition={def('grow-the-moonflower')} run={run} character={character} announce={vi.fn()} demoRequest={0} still />)
    const set = pickContent(MOONFLOWER_SETS, 3, 5, new Set())
    expect(el(`[data-need="${set.missing}"]`)).toHaveAttribute('data-pulse', 'true')
    expect(el(`[data-need="${set.missing}"]`)).toHaveAttribute('data-level', '0.5')
    expect(document.querySelectorAll('[data-choice^="care-"]')).toHaveLength(1)
    expect(character.react).toHaveBeenCalledWith('point')
    fireEvent.click(el(`[data-choice="care-${set.missing}"]`))
    expect(el('[data-plant-state]')).toHaveAttribute('data-plant-state', '4')
  })

  it('under Still scene nothing loops', () => {
    const { container } = render(<GrowTheMoonflower definition={def('grow-the-moonflower')} run={fakeRun({ hintStep: 2 })} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    expect(container.innerHTML).not.toMatch(/animate-/)
  })
})

describe('The Perfect Habitat (design §6.11)', () => {
  it('has at least six sets per tier; every animal has a suitable dome in its set', () => {
    expect(() => {
      assertPool(HABITAT_SETS, 'perfect-habitat')
    }).not.toThrow()
    for (const t of TIERS)
      for (const s of HABITAT_SETS[t]) for (const a of s.animals) expect(suitableDomes(s, a).length, `${s.id} ${a}`).toBeGreaterThan(0)
  })

  it('tiers follow the design: 2 clear fits, then 3 animals, then 4 with more than one fit', () => {
    const t1: AnimalId[] = ['fish', 'bird', 'frog', 'polar-bear', 'penguin']
    const t2: AnimalId[] = ['bee', 'rabbit', 'duck', 'owl', 'camel']
    const t3: AnimalId[] = ['seal', 'frog', 'squirrel', 'heron', 'ant']
    for (const s of HABITAT_SETS[1]) {
      expect(s.animals).toHaveLength(2)
      for (const a of s.animals) {
        expect(t1).toContain(a)
        expect(suitableDomes(s, a), `${s.id} ${a} is a clear fit`).toHaveLength(1)
      }
    }
    for (const s of HABITAT_SETS[2]) {
      expect(s.animals).toHaveLength(3)
      for (const a of s.animals) expect(t2).toContain(a)
    }
    for (const s of HABITAT_SETS[3]) {
      expect(s.animals).toHaveLength(4)
      for (const a of s.animals) expect(t3).toContain(a)
      expect(s.animals.some((a) => suitableDomes(s, a).length > 1), s.id).toBe(true)
    }
  })

  it('animals with several habitats accept any of them (habitatsFor)', () => {
    expect(habitatsFor('seal')).toEqual(['water', 'ice'])
    expect(habitatsFor('frog')).toEqual(['water', 'meadow'])
    expect(suits('seal', 'ice') && suits('seal', 'water')).toBe(true)
    expect(suits('fish', 'treetop')).toBe(false)
    for (const a of Object.keys(ANIMALS) as AnimalId[]) for (const h of habitatsFor(a)) expect(HABITATS[h]).toBeDefined()
    const s = HABITAT_SETS[1][0]
    expect(allHome(s, { fish: 'water', bird: 'treetop' })).toBe(true)
    expect(allHome(s, { fish: 'water' })).toBe(false)
    const closing = domeToClose(s, 'fish', ['fish', 'bird'])
    expect(closing && suits('fish', closing)).toBe(false)
  })

  it('plays a round: a leaf reveals a creature; a dome that does not suit gives its reason; a suitable one settles it', async () => {
    const run = fakeRun({ seed: 2 })
    render(<PerfectHabitat definition={def('perfect-habitat')} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still={false} />)
    const set = pickContent(HABITAT_SETS, 1, 2, new Set())
    for (const animal of set.animals) {
      fireEvent.click(el('[data-leaf]'))
      expect(el(`[data-stone-animal="${animal}"]`)).toBeInTheDocument()
      const wrong = set.domes.find((d) => !suits(animal, d))
      if (wrong) {
        fireEvent.click(el(`[data-dome="${wrong}"]`))
        expect(el('[data-habitat-caption]')).toHaveTextContent(ANIMALS[animal].needs)
        expect(el(`[data-stone-animal="${animal}"]`)).toBeInTheDocument()
      }
      fireEvent.click(el(`[data-dome="${suitableDomes(set, animal)[0]}"]`))
      expect(document.querySelector(`[data-resident="${animal}"]`)).not.toBeNull()
    }
    expect(run.notYet).toHaveBeenCalledTimes(set.animals.length)
    await flush(1100)
    expect(run.fit).toHaveBeenCalledTimes(1)
  })

  it('hint step 2 pulses the suitable domes; step 3 closes one that does not suit', () => {
    const run = fakeRun({ tier: 3, seed: 4, hintStep: 3 })
    render(<PerfectHabitat definition={def('perfect-habitat')} run={run} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    const set = pickContent(HABITAT_SETS, 3, 4, new Set())
    fireEvent.click(el('[data-leaf]'))
    const animal = set.animals[0]
    for (const d of suitableDomes(set, animal)) expect(el(`[data-dome="${d}"]`)).toHaveAttribute('data-highlight', 'true')
    const closed = document.querySelectorAll('[data-closed="true"]')
    expect(closed).toHaveLength(1)
    expect(suits(animal, (closed[0] as HTMLElement).dataset.dome as never)).toBe(false)
  })

  it('every dome has a name and a shape badge, and Still runs no loops', () => {
    const { container } = render(<PerfectHabitat definition={def('perfect-habitat')} run={fakeRun({ tier: 3 })} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    for (const d of Array.from(document.querySelectorAll<HTMLElement>('[data-dome]'))) {
      expect(d.getAttribute('aria-label')).toBeTruthy()
      expect(d.querySelector('[data-badge]')).not.toBeNull()
    }
    expect(container.innerHTML).not.toMatch(/animate-/)
  })
})

describe('The Shadow Experiment (design §6.12): the geometry is monotonic', () => {
  it('nearer the lamp is larger and softer; nearer the wall is smaller and sharper', () => {
    for (let stop = 0; stop < RAIL_STOPS - 1; stop++) {
      expect(shadowScale(stop)).toBeGreaterThan(shadowScale(stop + 1))
      expect(shadowSoftness(stop)).toBeGreaterThan(shadowSoftness(stop + 1))
    }
  })

  it('a higher lamp is shorter; a lower lamp is longer and leans away', () => {
    for (let lamp = 0; lamp < LAMP_NOTCHES - 1; lamp++) {
      expect(shadowStretch(lamp + 1)).toBeLessThan(shadowStretch(lamp))
      expect(shadowLean(lamp + 1)).toBeLessThan(shadowLean(lamp))
    }
    expect(shadowLean(LAMP_NOTCHES - 1)).toBe(0)
  })

  it('compares shape, then size within the tolerance, then the lamp', () => {
    const t = { object: 'star', turn: 0, stop: 2, lamp: 1 } as const
    expect(SIZE_TOLERANCE_STOPS).toBe(0)
    expect(compareShadow({ ...t, stop: 1 }, t)).toBe('bigger')
    expect(compareShadow({ ...t, stop: 3 }, t)).toBe('smaller')
    expect(compareShadow({ ...t, object: 'hat' }, t)).toBe('shape')
    expect(compareShadow({ ...t, turn: 1 }, t)).toBe('shape')
    expect(compareShadow({ ...t, lamp: 0 }, t)).toBe('lamp')
    expect(matches(t, t)).toBe(true)
    expect(slide({ ...t, stop: 0 }, -1).stop).toBe(0)
    expect(cycleLamp({ ...t, lamp: 2 }).lamp).toBe(0)
  })

  it('has six targets per tier, each solvable with the tier’s controls and not solved at the start', () => {
    expect(() => {
      assertPool(SHADOW_TARGETS, 'shadow-experiment')
    }).not.toThrow()
    for (const t of TIERS)
      for (const item of SHADOW_TARGETS[t]) {
        expect(matches(item.start, item.target), item.id).toBe(false)
        if (t === 1) expect({ ...item.start, stop: item.target.stop }, item.id).toEqual(item.target)
        if (t === 2) expect(item.start.stop, item.id).toBe(item.target.stop)
        if (t === 3) expect([item.start.object, item.start.turn], item.id).toEqual([item.target.object, item.target.turn])
      }
  })

  it('tier 1: sliding with the arrow keys locks the shadow into the outline and fills the notebook', async () => {
    const run = fakeRun({ seed: 9 })
    const announce = vi.fn()
    render(<ShadowExperiment definition={def('shadow-experiment')} run={run} character={fakeCharacter()} announce={announce} demoRequest={0} still />)
    const item = pickContent(SHADOW_TARGETS, 1, 9, new Set())
    const board = el('[data-activity-view="shadow-experiment"]')
    fireEvent.click(el('[data-check]'))
    expect(run.notYet).toHaveBeenCalledTimes(1)
    expect(el('[data-shadow-caption]').textContent).toMatch(/^Almost!/)
    const key = item.target.stop > item.start.stop ? 'ArrowRight' : 'ArrowLeft'
    for (let k = 0; k < RAIL_STOPS && vi.mocked(run.fit).mock.calls.length === 0; k++) {
      fireEvent.keyDown(board, { key })
      await flush(10)
    }
    expect(run.fit).toHaveBeenCalledTimes(1)
    expect(el('[data-target-outline]')).toHaveAttribute('data-target-outline', 'matched')
    expect(el('[data-notebook]').textContent).toMatch(/shadow/)
    expect(announce).toHaveBeenCalledWith(expect.stringMatching(/^The shadow is (bigger|smaller) than the outline\.$/))
  })

  it('tier 2: choosing and turning an object; tier 3: the L key moves the lamp', async () => {
    const run2 = fakeRun({ tier: 2, seed: 1 })
    const { unmount } = render(<ShadowExperiment definition={def('shadow-experiment')} run={run2} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    const item2 = pickContent(SHADOW_TARGETS, 2, 1, new Set())
    fireEvent.click(el(`[data-shelf="${item2.target.object}"]`))
    for (let k = 0; k < 4 && vi.mocked(run2.fit).mock.calls.length === 0; k++) {
      if (k > 0 || item2.target.turn !== 0) fireEvent.click(el('[data-turn-object]'))
      await flush(10)
    }
    expect(run2.fit).toHaveBeenCalledTimes(1)
    unmount()
    const run3 = fakeRun({ tier: 3, seed: 2, hintStep: 3 })
    render(<ShadowExperiment definition={def('shadow-experiment')} run={run3} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    const item3 = pickContent(SHADOW_TARGETS, 3, 2, new Set())
    expect(document.querySelector('[data-object-on-rail="ghost"]')).not.toBeNull()
    expect(document.querySelector('[data-wall-flower]')).not.toBeNull()
    const board = el('[data-activity-view="shadow-experiment"]')
    for (let k = 0; k < 3 && Number(el('[data-lamp]').getAttribute('data-lamp')) !== item3.target.lamp; k++) fireEvent.keyDown(board, { key: 'l' })
    for (let k = 0; k < RAIL_STOPS && vi.mocked(run3.fit).mock.calls.length === 0; k++) {
      fireEvent.keyDown(board, { key: item3.target.stop > Number(el('[data-object-on-rail]:not([data-object-on-rail="ghost"])').dataset.stop) ? 'ArrowRight' : 'ArrowLeft' })
      await flush(10)
    }
    expect(run3.fit).toHaveBeenCalledTimes(1)
  })

  it('the outline is dotted until it fills (a shape cue), and Still runs no loops', () => {
    const { container } = render(<ShadowExperiment definition={def('shadow-experiment')} run={fakeRun()} character={fakeCharacter()} announce={vi.fn()} demoRequest={0} still />)
    expect(el('[data-target-outline]').getAttribute('stroke-dasharray')).toBeTruthy()
    expect(container.innerHTML).not.toMatch(/animate-/)
  })
})

describe('every water fact names a real amount', () => {
  it('exactly one amount suits', () => {
    expect(Object.values(WATERS).filter((w) => w.suits)).toHaveLength(1)
    expect(Object.values(SOILS).filter((s) => s.suits)).toHaveLength(1)
  })
})
