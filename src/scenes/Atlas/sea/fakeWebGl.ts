import { vi } from 'vitest'

// A minimal WebGL 1 context for tests (no GPU is used). Shared by the sea tests;
// it is not imported by any app code.

export interface FakeGlOptions {
  compiles?: boolean
  links?: boolean
  renderer?: string
  highp?: boolean
}

export function fakeGl(opts: FakeGlOptions = {}) {
  const { compiles = true, links = true, renderer = 'ANGLE (Intel UHD Graphics)', highp = true } = opts
  const loseContext = vi.fn()
  const sources: string[] = []
  const gl = {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    HIGH_FLOAT: 3,
    COMPILE_STATUS: 4,
    LINK_STATUS: 5,
    ARRAY_BUFFER: 6,
    STATIC_DRAW: 7,
    FLOAT: 8,
    TRIANGLES: 9,
    getExtension: vi.fn((name: string) => {
      if (name === 'WEBGL_lose_context') return { loseContext }
      if (name === 'WEBGL_debug_renderer_info') return { UNMASKED_RENDERER_WEBGL: 100 }
      return null
    }),
    getParameter: vi.fn((p: number) => (p === 100 ? renderer : null)),
    getShaderPrecisionFormat: vi.fn(() => ({ precision: highp ? 23 : 0 })),
    createShader: vi.fn(() => ({})),
    shaderSource: vi.fn((_s: unknown, src: string) => sources.push(src)),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => compiles),
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => ({})),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => links),
    useProgram: vi.fn(),
    deleteProgram: vi.fn(),
    createBuffer: vi.fn(() => ({})),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    getUniformLocation: vi.fn((_p: unknown, name: string) => name),
    uniform1f: vi.fn(),
    uniform2f: vi.fn(),
    uniform3f: vi.fn(),
    viewport: vi.fn(),
    drawArrays: vi.fn(),
  }
  return { gl, loseContext, sources }
}

/** A canvas whose getContext returns the given fake (or null). */
export function canvasWith(gl: unknown): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  Object.defineProperty(canvas, 'getContext', { value: vi.fn(() => gl) })
  return canvas
}

/** A manual requestAnimationFrame clock. */
export function fakeFrames() {
  let queue: ((now: number) => void)[] = []
  let now = 0
  return {
    requestFrame: (cb: (now: number) => void) => queue.push(cb),
    cancelFrame: () => {
      queue = []
    },
    /** Advance by `ms` in steps of `stepMs`, running each frame. */
    advance(ms: number, stepMs = 1000 / 60) {
      const end = now + ms
      while (now + stepMs <= end + 1e-9) {
        now += stepMs
        const run = queue
        queue = []
        for (const cb of run) cb(now)
      }
    },
    pending: () => queue.length,
  }
}
