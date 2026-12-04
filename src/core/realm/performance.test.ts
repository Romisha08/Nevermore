import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

import { describe, expect, it } from 'vitest'

import * as detail from '@/scenes/Atlas/detailLevel'
import * as monitor from '@/scenes/Atlas/hooks/useFrameMonitor'
import * as random from '@/scenes/Opening/seededRandom'

import * as adapter from './performance'

const SRC = resolve(process.cwd(), 'src')

function files(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...files(p))
    else if (/\.(ts|tsx)$/.test(name)) out.push(p)
  }
  return out
}

describe('shared-utilities adapter (design §3.11, REQ-R10-09)', () => {
  it('re-exports the existing functions themselves, not copies', () => {
    expect(adapter.getDetailLevel).toBe(detail.getDetailLevel)
    expect(adapter.downgradeToLite).toBe(detail.downgradeToLite)
    expect(adapter.subscribeDetail).toBe(detail.subscribeDetail)
    expect(adapter.resetDetailForTests).toBe(detail.resetDetailForTests)
    expect(adapter.useFrameMonitor).toBe(monitor.useFrameMonitor)
    expect(adapter.seededRandom).toBe(random.seededRandom)
  })

  it('src/core reaches src/scenes only through this one file (REQ-R10-10)', () => {
    const offenders = files(join(SRC, 'core'))
      .filter((f) => !f.endsWith(`${sep}performance.ts`) && !/\.test\.tsx?$/.test(f))
      .filter((f) => /from\s+['"](@\/scenes\/|\.\.\/\.\.\/scenes\/)/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(SRC, f))
    // The router is the one existing exception: it has always imported the scenes it routes to.
    expect(offenders).toEqual([`core${sep}routing${sep}routes.tsx`])
  })

  it('no realm module carries its own seeded generator or detail-level logic', () => {
    for (const f of files(join(SRC, 'core', 'realm')).filter((x) => !/\.test\.tsx?$/.test(x))) {
      const text = readFileSync(f, 'utf8')
      expect(text, f).not.toMatch(/0x6d2b79f5/i)
      expect(text, f).not.toMatch(/deviceMemory|hardwareConcurrency/)
    }
  })
})
