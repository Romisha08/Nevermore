import { useRef } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FIT_HEIGHT } from '../atlasLayout'

import { useCamera } from './useCamera'

vi.mock('framer-motion', () => ({ animate: () => ({ stop: () => undefined }) }))

type RoCallback = (entries: { contentRect: { width: number; height: number } }[]) => void
const observers: { cb: RoCallback; disconnect: ReturnType<typeof vi.fn> }[] = []

class FakeResizeObserver {
  disconnect = vi.fn()
  constructor(cb: RoCallback) {
    observers.push({ cb, disconnect: this.disconnect })
  }
  observe() {}
  unobserve() {}
}

let renders = 0
let lastAvailable = false

function Harness({ settle = false }: { settle?: boolean }) {
  renders++
  const stageRef = useRef<HTMLElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const { available } = useCamera(stageRef, worldRef, { reducedMotion: false, settle })
  lastAvailable = available
  return (
    <section ref={stageRef} data-testid="stage">
      <div ref={worldRef} />
    </section>
  )
}

const resize = (width: number, height: number) => {
  act(() => {
    for (const o of observers) o.cb([{ contentRect: { width, height } }])
  })
}

function pointer(type: string, x: number, target: EventTarget) {
  const e = new MouseEvent(type, { clientX: x, clientY: 100, bubbles: true, button: 0 })
  Object.defineProperties(e, { pointerId: { value: 1 }, isPrimary: { value: true } })
  target.dispatchEvent(e)
}

beforeEach(() => {
  observers.length = 0
  renders = 0
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    cb(0)
    return 1
  })
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('useCamera (task C1)', () => {
  it('writes the camera variables when the stage is measured', () => {
    const { getByTestId } = render(<Harness />)
    resize(1500, 1080)
    const stage = getByTestId('stage')
    expect(Number(stage.style.getPropertyValue('--cam-s'))).toBeCloseTo(1080 / FIT_HEIGHT, 5)
    expect(lastAvailable).toBe(false)
  })

  it('re-renders only when pan and zoom availability changes, never per drag frame or resize', () => {
    const { getByTestId } = render(<Harness />)
    resize(390, 489)
    expect(lastAvailable).toBe(true)
    const afterSwitch = renders
    const stage = getByTestId('stage')
    pointer('pointerdown', 100, stage)
    for (let x = 110; x < 300; x += 10) pointer('pointermove', x, stage)
    pointer('pointerup', 300, stage)
    resize(400, 500)
    resize(410, 520)
    expect(renders).toBe(afterSwitch)
    expect(stage.style.touchAction).toBe('none')
  })

  it('lets the page scroll on large stages (no touch-action lock)', () => {
    const { getByTestId } = render(<Harness />)
    resize(1500, 1080)
    expect(getByTestId('stage').style.touchAction).toBe('')
  })

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(<Harness settle />)
    unmount()
    expect(observers[0].disconnect).toHaveBeenCalled()
  })
})
