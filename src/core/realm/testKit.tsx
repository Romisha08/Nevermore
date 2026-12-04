import { createElement } from 'react'
import type { ReactNode } from 'react'

// ═══════════════════════════════════════════════════════════════════════════
// Shared test set-up for realm code (Spec 04 task 1.12). Test-only: never
// imported by application code. It must not import howler or framer-motion
// itself, because tests mock those modules with the stubs below:
//
//   vi.mock('howler', async () => (await import('@core/realm/testKit')).howlerStub())
//   vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())
// ═══════════════════════════════════════════════════════════════════════════

/** Howler stand-in: no real audio. Counts live instances so leak tests can check them. */
export function howlerStub() {
  class Howl {
    static live = 0
    constructor() {
      Howl.live += 1
    }
    play() {
      return 1
    }
    stop() {}
    unload() {
      Howl.live -= 1
    }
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
  return { Howl, Howler: { volume: () => 1, mute: () => undefined } }
}

/** Reduced-motion answer used by the framer stub; tests flip it with setReducedMotion. */
const motionPref = { reduced: false }

export function setReducedMotion(reduced: boolean): void {
  motionPref.reduced = reduced
  mockMatchMedia(reduced)
}

interface AnimateOptions {
  onUpdate?: (value: number) => void
  onComplete?: () => void
}

/** Framer Motion stand-in: plain elements, and `animate()` that lands at once. */
export function framerStub() {
  const MOTION = new Set(['animate', 'initial', 'transition', 'exit', 'variants', 'onAnimationComplete', 'layout'])
  const cache = new Map<string, (p: Record<string, unknown>) => ReactNode>()
  const stubFor = (tag: string) => {
    let s = cache.get(tag)
    if (!s) {
      s = (props: Record<string, unknown>) => {
        const dom: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(props)) if (k !== 'children' && !MOTION.has(k)) dom[k] = v
        return createElement(tag, dom, props.children as ReactNode)
      }
      cache.set(tag, s)
    }
    return s
  }
  return {
    AnimatePresence: ({ children }: { children: ReactNode }) => children,
    motion: new Proxy({}, { get: (_t, tag: string) => stubFor(tag) }),
    useReducedMotion: () => motionPref.reduced,
    animate: (_from: unknown, to: unknown, options?: AnimateOptions) => {
      if (typeof to === 'number') options?.onUpdate?.(to)
      options?.onComplete?.()
      return { stop: () => undefined, then: (cb: () => void) => Promise.resolve().then(cb) }
    },
  }
}

/** matchMedia for prefers-reduced-motion and anything else (always false). */
export function mockMatchMedia(reduced = false): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? reduced : false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }),
  })
}

/** The three stages every realm layout is tested at (tasks.md, Rules). */
export const TEST_STAGES = [
  { name: 'laptop', width: 1366, height: 768 },
  { name: 'phone landscape', width: 568, height: 320 },
  { name: 'phone portrait', width: 390, height: 844 },
] as const

export function setWindow(width: number, height: number): void {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
}

/** Sets document.visibilityState and fires visibilitychange. */
export function setPageHidden(hidden: boolean): void {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: hidden ? 'hidden' : 'visible' })
  Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
  document.dispatchEvent(new Event('visibilitychange'))
}

/** A ResizeObserver that never fires, for components that only need it to exist. */
export function installResizeObserver(): void {
  class RO {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, 'ResizeObserver', { configurable: true, writable: true, value: RO })
}

/** Counts document and window listeners, so leak tests can compare before and after. */
export function trackListeners() {
  const counts = new Map<EventTarget, number>()
  const restore: (() => void)[] = []
  for (const target of [window, document] as EventTarget[]) {
    const add = target.addEventListener.bind(target)
    const remove = target.removeEventListener.bind(target)
    counts.set(target, 0)
    target.addEventListener = (...args: Parameters<EventTarget['addEventListener']>) => {
      counts.set(target, (counts.get(target) ?? 0) + 1)
      add(...args)
    }
    target.removeEventListener = (...args: Parameters<EventTarget['removeEventListener']>) => {
      counts.set(target, (counts.get(target) ?? 0) - 1)
      remove(...args)
    }
    restore.push(() => {
      target.addEventListener = add
      target.removeEventListener = remove
    })
  }
  return {
    net: () => [...counts.values()].reduce((a, b) => a + b, 0),
    restore: () => {
      for (const r of restore) r()
    },
  }
}
