import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

import { createElement } from 'react'
import type { ReactNode } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { activateProfile } from '@core/profiles'
import { freshDevice, mustCreate } from '@core/profiles/profileTestKit'

// Howler and Framer Motion are mocked: no real audio or animation in jsdom.
vi.mock('howler', () => {
  class FakeHowl {
    play() {
      return 1
    }
    stop() {}
    unload() {}
    fade() {
      return this
    }
    volume() {
      return 1
    }
    on() {
      return this
    }
    once() {
      return this
    }
    playing() {
      return false
    }
  }
  return { Howl: FakeHowl, Howler: { volume: () => 1, mute: () => undefined } }
})
vi.mock('framer-motion', () => {
  const MOTION = new Set(['animate', 'initial', 'transition', 'exit', 'variants', 'onAnimationComplete'])
  const stubs = new Map<string, (p: Record<string, unknown>) => ReactNode>()
  const stubFor = (tag: string) => {
    let s = stubs.get(tag)
    if (!s) {
      s = (props: Record<string, unknown>) => {
        const dom: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(props)) if (k !== 'children' && !MOTION.has(k)) dom[k] = v
        return createElement(tag, dom, props.children as ReactNode)
      }
      stubs.set(tag, s)
    }
    return s
  }
  return {
    AnimatePresence: ({ children }: { children: ReactNode }) => children,
    motion: new Proxy({}, { get: (_t, tag: string) => stubFor(tag) }),
    useReducedMotion: () => false,
    animate: () => ({ stop: () => undefined }),
  }
})

const { appRoutes } = await import('./routes')
// Warm the lazy Atlas chunk: under a full parallel run, transforming its module
// graph can take longer than findByRole's 1 s wait. The route still loads it lazily.
await import('@/scenes/Atlas')

function App() {
  return useRoutes(appRoutes)
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

// Spec 05 (approved P6): the Atlas and kingdoms are behind the explorer gate, so choose one first.
beforeEach(async () => {
  await freshDevice()
  await activateProfile(mustCreate('Ada', 'moon'))
})

afterEach(() => {
  cleanup()
})

describe('routes (Spec 03)', () => {
  it('renders the Enchanted Atlas at /atlas, not the legacy stub', async () => {
    renderAt('/atlas')
    expect(await screen.findByRole('heading', { level: 1, name: 'The Enchanted Atlas' })).toBeInTheDocument()
    expect(screen.queryByText(/Coming in Spec 3/)).not.toBeInTheDocument()
  })

  it('routes /realm/:realmId to the realm route, not the legacy stub', () => {
    renderAt('/realm/hollow-hearth')
    expect(screen.getByRole('status')).toHaveTextContent('Opening the kingdom')
    expect(screen.queryByText(/Coming in Spec 4/)).not.toBeInTheDocument()
  })

  it('mentions AtlasStub only in RouteStubs.tsx and test files', () => {
    const root = resolve(process.cwd(), 'src')
    const files: string[] = []
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.(ts|tsx)$/.test(name)) files.push(p)
      }
    }
    walk(root)
    const offenders = files
      .filter((f) => !/\.test\.(ts|tsx)$/.test(f))
      .filter((f) => !f.endsWith(`${sep}RouteStubs.tsx`))
      .filter((f) => readFileSync(f, 'utf8').includes('AtlasStub'))
      .map((f) => relative(root, f))
    expect(offenders).toEqual([])
  })

  it('keeps the legacy stub exported for the Spec 02 tests', async () => {
    const stubs = await import('./RouteStubs')
    expect(stubs).toHaveProperty('AtlasStub')
  })
})
