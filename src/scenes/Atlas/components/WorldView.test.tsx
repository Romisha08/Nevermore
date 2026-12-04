import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { useProgressStore } from '@core/progress'

import { KINGDOMS } from '../atlasLayout'
import type { AtlasMotion } from '../hooks/useAtlasMotion'

import { WorldView } from './WorldView'

afterEach(() => {
  cleanup()
  act(() => {
    useProgressStore.getState().resetProgress()
  })
})

function renderWorld(motion: AtlasMotion) {
  const { container } = render(<WorldView motion={motion} />)
  const world = container.querySelector('[data-atlas-world]') as HTMLElement
  const kingdom = (id: string, layer: string) =>
    world.querySelector(`[data-kingdom="${id}"] [data-layer="${layer}"]`) as HTMLElement
  const animated = () => [...world.querySelectorAll('[class*="animate-"]')]
  return { world, kingdom, animated }
}

describe('WorldView (task C2)', () => {
  it('is decorative: hidden from assistive technology, no pointer target, every image alt=""', () => {
    const { world } = renderWorld('full')
    expect(world).toHaveAttribute('aria-hidden', 'true')
    expect(world.className).toContain('pointer-events-none')
    const images = [...world.querySelectorAll('img')]
    expect(images.length).toBeGreaterThan(40)
    for (const img of images) expect(img).toHaveAttribute('alt', '')
    expect(world.querySelectorAll('button, a, [tabindex]')).toHaveLength(0)
  })

  it('draws the castle, all six kingdoms, roads, bridges, islets, four ships and fog', () => {
    const { world } = renderWorld('full')
    for (const layer of ['castle-island', 'castle-lights', 'roads', 'bridges', 'islets', 'islet-lights', 'lighthouse-lamp']) {
      expect(world.querySelectorAll(`[data-layer="${layer}"]`)).toHaveLength(1)
    }
    for (const layer of ['glow', 'land', 'lights', 'mist']) expect(world.querySelectorAll(`[data-layer="${layer}"]`)).toHaveLength(6)
    expect(world.querySelectorAll('[data-ship]')).toHaveLength(4)
    expect(world.querySelectorAll('[data-layer="fog"]')).toHaveLength(4)
  })

  it('keeps the roads above the land and the mist above the roads (approved layer order)', () => {
    const { world } = renderWorld('full')
    const layers = [...world.querySelectorAll('[data-layer]')].map((e) => e.getAttribute('data-layer'))
    expect(layers.lastIndexOf('land')).toBeLessThan(layers.indexOf('roads'))
    expect(layers.indexOf('roads')).toBeLessThan(layers.indexOf('mist'))
    expect(layers.indexOf('bridges')).toBeLessThan(layers.indexOf('land'))
    expect(layers.lastIndexOf('mist')).toBeLessThan(layers.indexOf('fog'))
  })

  it('shows unvisited kingdoms with a pulsing glow, full mist and dim windows', () => {
    const { kingdom } = renderWorld('full')
    expect(kingdom('hollow-hearth', 'glow').className).toContain('animate-glow-pulse')
    expect(kingdom('hollow-hearth', 'mist').style.opacity).toBe('1')
    expect(kingdom('hollow-hearth', 'lights').style.opacity).toBe('0.5')
    expect(kingdom('hollow-hearth', 'land').style.opacity).toBe('')
  })

  it('shows a visited kingdom with steady glow, thin mist and warm flickering windows, and no other kingdom changes', () => {
    act(() => {
      useProgressStore.getState().markVisited('clockwork-crypt')
    })
    const { kingdom } = renderWorld('full')
    expect(kingdom('clockwork-crypt', 'glow').className).not.toContain('animate-glow-pulse')
    expect(kingdom('clockwork-crypt', 'glow').style.opacity).toBe('0.55')
    expect(kingdom('clockwork-crypt', 'mist').style.opacity).toBe('0.35')
    expect(kingdom('clockwork-crypt', 'lights').className).toContain('animate-flicker')
    expect(kingdom('midnight-athenaeum', 'mist').style.opacity).toBe('1')
  })

  it('never dims or greys an unvisited landmark', () => {
    const { world } = renderWorld('full')
    for (const land of world.querySelectorAll('[data-layer="land"]')) {
      expect((land as HTMLElement).style.opacity).toBe('')
      expect((land as HTMLElement).style.filter).toBe('')
    }
  })

  it('stays within the animated-layer budget in full mode (about 50)', () => {
    const { animated } = renderWorld('full')
    expect(animated().length).toBeGreaterThan(30)
    expect(animated().length).toBeLessThanOrEqual(55)
  })

  it('mounts no looping classes in lite mode, hides steam and pages, and keeps one still fog band', () => {
    const { world, animated } = renderWorld('lite')
    expect(animated()).toHaveLength(0)
    expect(world.querySelectorAll('[data-layer="sprite-steam"], [data-layer="sprite-smoke"], [data-layer="sprite-page"]')).toHaveLength(0)
    expect(world.querySelectorAll('[data-layer="sprite-gear"]')).toHaveLength(2)
    expect(world.querySelectorAll('[data-layer="fog"]')).toHaveLength(1)
    expect(world.querySelectorAll('[data-ship]')).toHaveLength(4)
  })

  it('keeps all scenery still under reduced motion, with no fade-in', () => {
    const { world, animated } = renderWorld('static')
    expect(animated()).toHaveLength(0)
    const sprites = KINGDOMS.reduce((n, k) => n + k.sprites.length, 0)
    expect(world.querySelectorAll('[data-layer^="sprite-"]')).toHaveLength(sprites)
    expect(world.querySelectorAll('[data-layer="fog"]')).toHaveLength(4)
    for (const img of world.querySelectorAll('img')) expect(img.style.transition).toBe('')
  })

  it('parks the ships at the start of their tracks when not in full motion', () => {
    const { world } = renderWorld('lite')
    const ship = world.querySelector('[data-ship="ship-north"]') as HTMLElement
    expect(ship.className).not.toContain('animate-ship-sail')
    expect(ship.style.left).toBe('845px')
  })

  it("shows each realm's placeholder emblem until its land art loads", () => {
    const { world, kingdom } = renderWorld('full')
    expect(world.querySelectorAll('[data-layer="emblem"]')).toHaveLength(6)
    const land = kingdom('whispering-wilds', 'land').querySelector('img') as HTMLImageElement
    fireEvent.load(land)
    expect(world.querySelector('[data-kingdom="whispering-wilds"] [data-layer="emblem"]')).toBeNull()
    expect(world.querySelectorAll('[data-layer="emblem"]')).toHaveLength(5)
  })

  it('stays within the DOM budget (about 300 nodes)', () => {
    const { world } = renderWorld('full')
    expect(world.querySelectorAll('*').length).toBeLessThanOrEqual(300)
  })
})
