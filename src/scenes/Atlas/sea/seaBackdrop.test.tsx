import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { ScreenCamera } from '../camera/cameraController'

import { activeSeaContexts } from './createSeaRenderer'
import { fakeFrames, fakeGl } from './fakeWebGl'
import { SEA_FADE_MS, SeaBackdrop } from './SeaBackdrop'

/** Runs the start-up step at once instead of after first paint. */
const now = (start: () => void) => {
  start()
  return () => undefined
}

function camera(initial: ScreenCamera = { x: 10, y: 20, s: 0.5 }) {
  const listeners = new Set<(c: ScreenCamera) => void>()
  return {
    onMove: (l: (c: ScreenCamera) => void) => {
      listeners.add(l)
      l(initial)
      return () => listeners.delete(l)
    },
    move: (c: ScreenCamera) => {
      for (const l of listeners) l(c)
    },
  }
}

function stubContext(gl: unknown) {
  // jsdom has no layout; give the canvas the size of a laptop window so it can draw.
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1280, 720))
  return vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => gl as RenderingContext)
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('SeaBackdrop and the CSS sea (tasks D1, D2)', () => {
  it('always mounts the CSS sea, and it is decorative only', () => {
    stubContext(null)
    const { container } = render(<SeaBackdrop motion="full" camera={camera()} defer={now} />)
    const root = container.querySelector('[data-sea]') as HTMLElement
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root.className).toContain('pointer-events-none')
    expect(container.querySelector('[data-sea-css]')).not.toBeNull()
  })

  it('drifts two shimmer layers in full motion and keeps one still layer in lite and reduced motion', () => {
    stubContext(null)
    const full = render(<SeaBackdrop motion="full" camera={camera()} defer={now} />)
    expect(full.container.querySelectorAll('[data-sea-layer="shimmer"]')).toHaveLength(2)
    expect(full.container.querySelectorAll('.animate-sea-shimmer-a, .animate-sea-shimmer-b')).toHaveLength(2)
    cleanup()
    for (const motion of ['lite', 'static'] as const) {
      const { container } = render(<SeaBackdrop motion={motion} camera={camera()} defer={now} />)
      expect(container.querySelectorAll('[data-sea-layer="shimmer"]')).toHaveLength(1)
      expect(container.querySelectorAll('[class*="animate-"]')).toHaveLength(0)
      cleanup()
    }
  })

  it('never creates a canvas or a WebGL context in lite mode', () => {
    const spy = stubContext(fakeGl().gl)
    const { container } = render(<SeaBackdrop motion="lite" camera={camera()} defer={now} />)
    expect(container.querySelector('canvas')).toBeNull()
    expect(spy).not.toHaveBeenCalled()
    expect(container.querySelector('[data-sea]')).toHaveAttribute('data-sea', 'css')
  })

  it('removes the canvas and keeps the CSS sea when WebGL is unavailable', () => {
    stubContext(null)
    const { container } = render(<SeaBackdrop motion="full" camera={camera()} defer={now} />)
    expect(container.querySelector('canvas')).toBeNull()
    expect(container.querySelector('[data-sea-css]')).not.toBeNull()
  })

  it('fades the canvas in over the CSS sea after its first frame, following the camera', () => {
    const { gl } = fakeGl()
    stubContext(gl)
    const frames = fakeFrames()
    const cam = camera()
    const { container } = render(<SeaBackdrop motion="full" camera={cam} defer={now} rendererOptions={frames} />)
    const canvas = container.querySelector('canvas') as HTMLCanvasElement
    expect(canvas).toHaveAttribute('data-sea-canvas')
    expect(canvas.className).toContain('pointer-events-none')
    expect(canvas.style.opacity).toBe('0')
    act(() => {
      frames.advance(100)
    })
    expect(canvas.style.opacity).toBe('1')
    expect(container.querySelector('[data-sea-css]')).not.toBeNull()
    act(() => {
      cam.move({ x: 300, y: 40, s: 1 })
      frames.advance(100)
    })
    expect(gl.uniform1f).toHaveBeenCalledWith('uCameraScale', 0.5)
  })

  it('draws one still frame under reduced motion and redraws only when the map moves', () => {
    const { gl } = fakeGl()
    stubContext(gl)
    const frames = fakeFrames()
    const cam = camera()
    render(<SeaBackdrop motion="static" camera={cam} defer={now} rendererOptions={frames} />)
    const draws = gl.drawArrays.mock.calls.length
    expect(draws).toBeGreaterThanOrEqual(1)
    act(() => {
      frames.advance(2000)
    })
    expect(gl.drawArrays.mock.calls.length).toBe(draws)
    expect(frames.pending()).toBe(0)
    act(() => {
      cam.move({ x: 0, y: 0, s: 0.6 })
    })
    expect(gl.drawArrays.mock.calls.length).toBe(draws + 1)
  })

  it('fades the canvas out and removes it when the context is lost; the CSS sea stays', () => {
    vi.useFakeTimers()
    stubContext(fakeGl().gl)
    const frames = fakeFrames()
    const { container } = render(<SeaBackdrop motion="full" camera={camera()} defer={now} rendererOptions={frames} />)
    act(() => {
      frames.advance(100)
    })
    const canvas = container.querySelector('canvas') as HTMLCanvasElement
    act(() => {
      canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    })
    expect(canvas.style.opacity).toBe('0')
    act(() => {
      vi.advanceTimersByTime(SEA_FADE_MS)
    })
    expect(container.querySelector('canvas')).toBeNull()
    expect(container.querySelector('[data-sea-css]')).not.toBeNull()
  })

  it('releases the WebGL context on unmount, and when the device drops to lite', () => {
    const { gl, loseContext } = fakeGl()
    stubContext(gl)
    const { rerender, unmount } = render(<SeaBackdrop motion="full" camera={camera()} defer={now} rendererOptions={fakeFrames()} />)
    expect(activeSeaContexts()).toBe(1)
    rerender(<SeaBackdrop motion="lite" camera={camera()} defer={now} rendererOptions={fakeFrames()} />)
    expect(activeSeaContexts()).toBe(0)
    expect(loseContext).toHaveBeenCalledTimes(1)
    unmount()
    expect(activeSeaContexts()).toBe(0)
  })
})
