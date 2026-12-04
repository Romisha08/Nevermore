import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AmbientParticles } from '@ui/AmbientParticles'
import { Cuboid } from '@ui/Cuboid'
import { Extrusion } from '@ui/Extrusion'
import { LightingRig } from '@ui/LightingRig'
import { StageLayer } from '@ui/StageLayer'

import { ParallaxStage } from './ParallaxStage'
import { cameraVariables, coverScale } from './artboard'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const rig = {
  ambient: '#1A1430',
  ambientOpacity: 0.3,
  beams: [{ x: 600, y: 0, width: 200, length: 700, angle: 12, color: '#C9D3E6', opacity: 0.12 }],
  glows: [{ x: 800, y: 500, radius: 120, color: '#FFD98A', opacity: 0.5 }],
  rim: '#C9D3E6',
}

function stage(props: Partial<Parameters<typeof ParallaxStage>[0]> = {}) {
  return render(
    <ParallaxStage palette={{ 'forest-deep': '#0F2A24' }} detail="full" still={false} paused={false} {...props}>
      <StageLayer depth={0.3} name="l4" />
    </ParallaxStage>,
  )
}

describe('ParallaxStage (design §2.2)', () => {
  it('exposes detail, still and paused on the root, and the palette as --art-* variables', () => {
    const { container } = stage({ detail: 'lite', still: true, paused: true })
    const root = container.querySelector<HTMLElement>('[data-realm-stage]')
    expect(root?.dataset).toMatchObject({ detail: 'lite', still: 'true', paused: 'true' })
    expect(root?.style.getPropertyValue('--art-forest-deep')).toBe('#0F2A24')
    expect(root?.style.getPropertyValue('--art-silver-moon')).toBe('#C9D3E6')
  })

  it('never sets preserve-3d on the stage root or the artboard', () => {
    const { container } = stage()
    for (const sel of ['[data-realm-stage]', '[data-stage-artboard]']) {
      const el = container.querySelector<HTMLElement>(sel)
      expect(el?.style.transformStyle ?? '').not.toBe('preserve-3d')
      expect(el?.className ?? '').not.toMatch(/preserve-3d/)
    }
  })

  it('writes pointer parallax as CSS variables in a frame, and removes the listener on unmount', () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0)
      return 1
    })
    const { container, unmount } = stage()
    const root = container.querySelector<HTMLElement>('[data-realm-stage]')
    if (!root) throw new Error('no stage')
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 500 } as DOMRect)
    const remove = vi.spyOn(root, 'removeEventListener')
    // jsdom has no PointerEvent; a MouseEvent of the same type carries the coordinates.
    root.dispatchEvent(new MouseEvent('pointermove', { clientX: 1000, clientY: 0, bubbles: true }))
    expect(raf).toHaveBeenCalled()
    expect(root.style.getPropertyValue('--px')).toBe('1.000')
    expect(root.style.getPropertyValue('--py')).toBe('-1.000')
    unmount()
    expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function))
  })

  it('turns parallax off under Still scene and in lite', () => {
    for (const props of [{ still: true }, { detail: 'lite' as const }]) {
      const { container, unmount } = stage(props)
      const root = container.querySelector<HTMLElement>('[data-realm-stage]')
      if (!root) throw new Error('no stage')
      fireEvent.pointerMove(root, { clientX: 10, clientY: 10 })
      expect(root.style.getPropertyValue('--px')).toBe('0')
      unmount()
    }
  })

  it('places the camera with variables and clamps zoom to 1.35', () => {
    expect(cameraVariables({ x: 800, y: 450, zoom: 1 })).toEqual({ '--cam-x': '0.000', '--cam-y': '0.000', '--cam-zoom': '1.0000' })
    expect(cameraVariables({ x: 0, y: 0, zoom: 3 })['--cam-zoom']).toBe('1.3500')
    expect(coverScale(1600, 900)).toBe(1)
  })
})

describe('particles obey the caps (REQ-R09-03)', () => {
  const count = (props: Partial<Parameters<typeof AmbientParticles>[0]>) => {
    const { container, unmount } = render(
      <AmbientParticles count={100} context="hub" kind="mote" color="#FFD98A" detail="full" still={false} seed={7} {...props} />,
    )
    const n = container.querySelectorAll('[data-particle]').length
    unmount()
    return n
  }

  it.each([
    ['hub, full', { context: 'hub' as const }, 24],
    ['activity, full', { context: 'activity' as const }, 12],
    ['lite', { detail: 'lite' as const }, 8],
    ['still', { still: true }, 0],
    ['fewer asked for', { count: 5 }, 5],
  ])('%s', (_name, props, expected) => {
    expect(count(props)).toBe(expected)
  })
})

describe('Cuboid and Extrusion (design §2.2)', () => {
  const faces = { front: '#2E2654', top: '#4B3F6B', side: '#1A1430' }

  it('a cuboid uses preserve-3d inside itself in full, and is flat in lite', () => {
    const { container, rerender } = render(<Cuboid width={60} height={60} depth={20} faces={faces} detail="full" still={false} />)
    expect(container.querySelector('[data-cuboid="3d"] [style*="preserve-3d"]')).not.toBeNull()
    rerender(<Cuboid width={60} height={60} depth={20} faces={faces} detail="lite" still={false} />)
    expect(container.querySelector('[data-cuboid="flat"]')).not.toBeNull()
    expect(container.innerHTML).not.toContain('preserve-3d')
  })

  it('ignores rotation under Still scene', () => {
    const { container } = render(<Cuboid width={60} height={60} depth={20} faces={faces} rotateY={140} detail="full" still />)
    expect(container.innerHTML).not.toContain('rotateY(140deg)')
  })

  it('warns in development when more than 12 cuboids are mounted', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const many = Array.from({ length: 13 }, (_, i) => <Cuboid key={i} width={10} height={10} depth={4} faces={faces} detail="full" still={false} />)
    render(<>{many}</>)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('13 cuboids'))
  })

  it('an extrusion stacks slices in full and is one flat face in lite', () => {
    const face = <svg aria-hidden="true" />
    const { container, rerender } = render(<Extrusion face={face} size={80} depth={12} slices={4} detail="full" still={false} />)
    expect(container.querySelectorAll('svg')).toHaveLength(4)
    rerender(<Extrusion face={face} size={80} depth={12} slices={4} detail="lite" still={false} />)
    expect(container.querySelectorAll('svg')).toHaveLength(1)
  })
})

describe('no primitive animates under Still scene or reduced motion', () => {
  it('renders no animate-* class anywhere', () => {
    const { container } = render(
      <ParallaxStage palette={{}} detail="full" still paused={false}>
        <StageLayer depth={0.5} name="l5" />
        <LightingRig config={rig} animate={false} />
        <AmbientParticles count={20} context="hub" kind="firefly" color="#FFD98A" detail="full" still seed={1} />
        <Cuboid width={40} height={40} depth={10} faces={{ front: '#000000', top: '#111111', side: '#222222' }} detail="full" still />
        <Extrusion face={<svg aria-hidden="true" />} size={40} depth={8} spin="run" detail="full" still />
      </ParallaxStage>,
    )
    expect(container.innerHTML).not.toMatch(/animate-/)
  })

  it('breathes the light beams only when allowed', () => {
    const { container } = render(<LightingRig config={rig} animate />)
    expect(container.querySelector('[data-beam]')?.className).toContain('animate-realm-beam-breathe')
  })

  it('pauses and resumes are driven only by the data attribute', () => {
    const { container, rerender } = stage({ paused: false })
    rerender(
      <ParallaxStage palette={{}} detail="full" still={false} paused>
        <span />
      </ParallaxStage>,
    )
    act(() => undefined)
    expect(container.querySelector<HTMLElement>('[data-realm-stage]')?.dataset.paused).toBe('true')
  })
})
