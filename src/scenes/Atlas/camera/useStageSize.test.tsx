import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { gridStyle } from './gridStyle'
import { computeStageLayout } from './layoutMath'
import type { StageLayout } from './layoutMath'
import { useStageSize } from './useStageSize'

let renders = 0
let last: StageLayout | null = null

function Harness() {
  renders++
  last = useStageSize()
  return null
}

function setWindow(width: number, height: number) {
  act(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
    window.dispatchEvent(new Event('resize'))
  })
}

afterEach(() => {
  cleanup()
  renders = 0
})

describe('useStageSize (task C1)', () => {
  it('reports the layout for the window', () => {
    setWindow(1920, 1080)
    render(<Harness />)
    expect(last?.dockPosition).toBe('left')
    expect(last?.type.label).toBe(18)
  })

  it('does not re-render while a window edge is dragged within one layout', () => {
    setWindow(1280, 720)
    render(<Harness />)
    const start = renders
    for (let w = 1290; w < 1900; w += 10) setWindow(w, 720 + (w % 40))
    expect(renders).toBe(start)
  })

  it('re-renders when the type scale steps at 1920 px, or the dock moves', () => {
    setWindow(1800, 1000)
    render(<Harness />)
    const start = renders
    setWindow(1920, 1000)
    expect(renders).toBe(start + 1)
    setWindow(390, 844)
    expect(last?.dockPosition).toBe('bottom')
    expect(last?.panZoomAvailable).toBe(true)
  })

  it('builds the dock grid with CSS clamp sizes that match the layout maths', () => {
    // The CSS clamp mirrors dockFor (minimum 244 px as built), so CSS and the maths always agree.
    expect(gridStyle(computeStageLayout(1920, 1080)).gridTemplateColumns).toBe('clamp(244px, 30vw, 420px) minmax(0, 1fr)')
    expect(computeStageLayout(568, 320).dockSize).toBe(244)
    expect(gridStyle(computeStageLayout(390, 844)).gridTemplateRows).toBe('minmax(0, 1fr) clamp(300px, 42dvh, 380px)')
    expect(gridStyle(computeStageLayout(800, 1200)).gridTemplateRows).toBe('minmax(0, 1fr) clamp(232px, 30dvh, 300px)')
  })
})
