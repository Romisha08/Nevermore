import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

// Spec 04 task 1.6. Vitest stubs CSS imports, so the stylesheets are read from disk.
const css = readFileSync(resolve(process.cwd(), 'src/styles/keyframes.css'), 'utf8')
const globalCss = readFileSync(resolve(process.cwd(), 'src/styles/global.css'), 'utf8')
const MARK = '/* ─── Spec 04: playable realms'
const block = css.slice(css.indexOf(MARK))

/** Constant-rate mechanical rotation: the only linear loops (A1, narrowed). */
const ROTATION = new Set(['realm-gear-spin', 'realm-gear-run', 'realm-propeller'])
const HUB_ROTATION = new Set(['realm-gear-spin'])

const KEYFRAMES = [
  'realm-leaf-drift',
  'realm-mote-rise',
  'realm-bob',
  'realm-sway',
  'realm-glint',
  'realm-flame',
  'realm-ripple',
  'realm-page-flutter',
  'realm-pendulum',
  'realm-gear-spin',
  'realm-propeller',
  'realm-beam-breathe',
  'realm-plant-sway',
  'realm-cat-tail',
  'realm-wing-flap',
  'realm-bob-slow',
]

function keyframeBody(name: string): string {
  const start = block.indexOf(`@keyframes ${name} {`)
  if (start < 0) return ''
  let depth = 0
  const open = block.indexOf('{', start)
  for (let i = open; i < block.length; i++) {
    if (block[i] === '{') depth += 1
    if (block[i] === '}') {
      depth -= 1
      if (depth === 0) return block.slice(open + 1, i)
    }
  }
  return ''
}

const classes = [...block.matchAll(/\.animate-(realm-[a-z-]+) \{\s*animation: ([a-z-]+) ([\d.]+)s ([a-z-]+) infinite/g)].map(
  (m) => ({ name: m[1], keyframe: m[2], seconds: Number(m[3]), timing: m[4] }),
)

describe('realm keyframes (design §2.4, A1)', () => {
  it('appends the block after the existing keyframes', () => {
    expect(css.indexOf(MARK)).toBeGreaterThan(css.indexOf('@keyframes sway {'))
  })

  it.each(KEYFRAMES)('%s animates only transform and opacity', (name) => {
    const body = keyframeBody(name)
    expect(body.length).toBeGreaterThan(0)
    const props = [...body.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1])
    expect(props.length).toBeGreaterThan(0)
    for (const p of props) expect(['transform', 'opacity']).toContain(p)
  })

  it('has a class for every keyframe, and every class names a defined keyframe', () => {
    expect(classes.length).toBeGreaterThanOrEqual(KEYFRAMES.length)
    for (const c of classes) expect(KEYFRAMES).toContain(c.keyframe)
  })

  it.each(classes.map((c) => [c.name, c] as const))('%s keeps to its timing and duration range', (_n, c) => {
    if (ROTATION.has(c.name)) {
      expect(c.timing).toBe('linear')
      if (HUB_ROTATION.has(c.name)) {
        expect(c.seconds).toBeGreaterThanOrEqual(60)
        expect(c.seconds).toBeLessThanOrEqual(90)
      } else {
        expect(c.seconds).toBeGreaterThanOrEqual(8)
      }
    } else {
      expect(c.timing).toBe('ease-in-out')
      expect(c.seconds).toBeGreaterThanOrEqual(2)
      expect(c.seconds).toBeLessThanOrEqual(8)
    }
  })

  it('uses linear timing for nothing but mechanical rotation', () => {
    for (const m of block.matchAll(/\.animate-(realm-[a-z-]+) \{[^}]*\blinear\b/g)) expect(ROTATION.has(m[1])).toBe(true)
  })

  it('pauses on a hidden page and stops under Still scene', () => {
    expect(block).toMatch(/\[data-paused='true'\] \[class\*='animate-'\] \{\s*animation-play-state: paused !important;/)
    expect(block).toMatch(/\[data-still='true'\] \[class\*='animate-'\] \{\s*animation: none !important;/)
  })

  it('keeps the global reduced-motion rule that disables all animation', () => {
    expect(globalCss).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*animation-iteration-count: 1 !important/)
  })
})
