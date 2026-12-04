import { createElement } from 'react'
import type { ReactNode } from 'react'
import { act, render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { vi } from 'vitest'

// Shared set-up for the Atlas scene tests (not imported by app code).
/* eslint-disable react-refresh/only-export-components -- test helpers, never hot-reloaded */

export class FakeHowl {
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
  state() {
    return 'loaded'
  }
}

/** A Framer Motion stand-in: plain elements, no animation. */
export function framerStub(reduced = false) {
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
    useReducedMotion: () => reduced,
    animate: () => ({ stop: () => undefined }),
  }
}

export function setWindow(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
}

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

export function renderAtlas(Scene: () => ReactNode) {
  return render(
    <MemoryRouter initialEntries={['/atlas']}>
      <Routes>
        <Route path="/atlas" element={<Scene />} />
        <Route path="/realm/:realmId" element={<p>Realm page</p>} />
      </Routes>
      <Where />
    </MemoryRouter>,
  )
}

/** Let the lazy world chunk and effects settle. */
export async function settle() {
  await act(async () => {
    await vi.dynamicImportSettled()
  })
}
