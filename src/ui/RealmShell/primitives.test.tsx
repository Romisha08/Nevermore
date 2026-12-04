import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ActivityFrame } from '@ui/ActivityFrame'
import { ActivityTray } from '@ui/ActivityTray'
import { Hotspot } from '@ui/Hotspot'
import { PlacementBoard } from '@ui/PlacementBoard'
import { BackToAtlas, RealmToolbar } from '@ui/RealmToolbar'
import { SpeechBubble } from '@ui/SpeechBubble'

vi.mock('framer-motion', async () => (await import('@core/realm/testKit')).framerStub())

afterEach(() => {
  cleanup()
})

/** The Spec 04 interaction and shell primitives (tasks 1.8 to 1.10). */
const SPEC04_UI = [
  'ActivityFrame',
  'ActivityTray',
  'AmbientParticles',
  'Cuboid',
  'Extrusion',
  'FeedbackBurst',
  'FinaleLayer',
  'Hotspot',
  'LightingRig',
  'LiveAnnouncer',
  'ParallaxStage',
  'PlacementBoard',
  'ProgressLanterns',
  'RealmShell',
  'RealmToolbar',
  'RealmTransitionShell',
  'SpeechBubble',
  'StageLayer',
]

const UI_ROOT = resolve(import.meta.dirname, '..')

function sources(dir: string): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sources(path))
    else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) out.push({ path, text: readFileSync(path, 'utf8') })
  }
  return out
}

/** 44 px in both directions: a fixed or minimum touch-size class for height and width. */
function meetsTouchTarget(className: string): boolean {
  const h = /(^|\s)(min-)?h-touch-(min|comfortable)(\s|$)/.test(className)
  const w = /(^|\s)(min-)?w-touch-(min|comfortable)(\s|$)/.test(className)
  return h && w
}

describe('Spec 04 primitives: shared rules (task 1.9)', () => {
  it('every interactive element is at least 44 × 44 px', () => {
    render(
      <>
        <BackToAtlas onBack={() => undefined} />
        <RealmToolbar still={false} onToggleStill={() => undefined}>
          <button type="button" className="flex min-h-touch-min min-w-touch-min">
            Extra
          </button>
        </RealmToolbar>
        <ActivityTray items={[{ id: 'a', title: 'A', hook: 'Play.', state: 'dim' }]} onOpen={() => undefined} />
        <Hotspot id="h" label="Spot" x={10} y={10} kind="activity" still={false} outline="#FFCF7A" onActivate={() => undefined} />
        <ActivityFrame
          id="f"
          title="Frame"
          instruction="Play."
          round={0}
          totalRounds={4}
          canTryDifferent
          canFinishTogether
          onShowMe={() => undefined}
          onTryDifferent={() => undefined}
          onTogether={() => undefined}
          onExit={() => undefined}
        >
          <PlacementBoard
            pieces={[{ id: 'p', label: 'Piece', render: () => null }]}
            slots={[{ id: 's', label: 'Slot' }]}
            onPlace={() => true}
            announce={() => undefined}
            still={false}
            roundKey="r"
          />
        </ActivityFrame>
        <SpeechBubble
          speaker="Guide"
          text="Hello."
          placement={{ side: 'top', x: 0, y: 0, width: 300 }}
          size={{ width: 300, height: 112 }}
          accent="#FFCF7A"
          onDismiss={() => undefined}
        />
      </>,
    )
    const buttons = [...document.querySelectorAll('button')]
    expect(buttons.length).toBeGreaterThanOrEqual(10)
    for (const b of buttons) expect(meetsTouchTarget(b.className), b.outerHTML.slice(0, 120)).toBe(true)
  })

  it('no primitive uses DialogBox or a parchment-pale background', () => {
    const files = SPEC04_UI.flatMap((name) => sources(join(UI_ROOT, name)))
    expect(files.length).toBeGreaterThan(SPEC04_UI.length)
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/DialogBox/)
      expect(text, path).not.toMatch(/parchment-pale|#FBF7EE/i)
    }
  })
})
