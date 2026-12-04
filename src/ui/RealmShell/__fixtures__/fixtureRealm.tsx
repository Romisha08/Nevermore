import { lazy, useEffect } from 'react'

import type {
  ActivityDefinition,
  ActivityViewProps,
  CharacterProps,
  EnvironmentProps,
  FinaleProps,
  RealmSceneSpec,
  RealmTransitionProps,
} from '@core/realm/types'
import { realmRegistry } from '@core/routing/realmRegistry'

// A test-only realm for the shell tests (Spec 04 task 1.10). Never imported
// by application code. It uses the Whispering Wilds config and activity ids,
// but none of the Wilds' design: plain elements that expose their props.
/* eslint-disable react-refresh/only-export-components -- test fixture, never hot-reloaded */

export const FIXTURE_TRANSITION_MS = 2000

function Environment({ completed, level, focusId, revealing, poke, detail, still }: EnvironmentProps) {
  return (
    <div
      data-env=""
      data-level={level}
      data-completed={[...completed].sort().join(',')}
      data-focus={focusId ?? ''}
      data-revealing={revealing ?? ''}
      data-poke={poke ? `${poke.id}:${String(poke.n)}` : ''}
      data-detail={detail}
      data-still={String(still)}
    />
  )
}

function Character({ pose }: CharacterProps) {
  return <div data-character-pose={pose} />
}

function Transition({ still, onDone }: RealmTransitionProps) {
  useEffect(() => {
    const t = setTimeout(onDone, still ? 400 : FIXTURE_TRANSITION_MS)
    return () => {
      clearTimeout(t)
    }
  }, [still, onDone])
  return <div data-fixture-transition="" />
}

function Finale({ still }: FinaleProps) {
  return <div data-fixture-finale={String(still)} />
}

/** A minimal activity: two buttons drive the shared run. */
function FixtureActivity({ run, demoRequest }: ActivityViewProps) {
  return (
    <div data-fixture-activity="" data-round={run.round} data-hint={run.hintStep} data-tier={run.tier} data-demo={demoRequest}>
      <button type="button" onClick={run.fit}>
        Place it here
      </button>
      <button type="button" onClick={run.notYet}>
        Try this one
      </button>
    </div>
  )
}

const view = lazy(() => Promise.resolve({ default: FixtureActivity }))

const def = (id: string, x: number, title: string): ActivityDefinition => ({
  id,
  realmId: 'whispering-wilds',
  title,
  hook: 'A small test game.',
  instruction: 'Tap the button to play.',
  requiredRounds: 4,
  hotspot: { x, y: 600, label: title },
  focus: { x, y: 600, zoom: 1.3 },
  revealId: `reveal-${id}`,
  revealCaption: `${title} is glowing!`,
})

export const fixtureSpec: RealmSceneSpec = {
  config: realmRegistry['whispering-wilds'],
  activities: [
    def('lost-forest-paths', 680, 'Paths'),
    def('firefly-sequence', 800, 'Fireflies'),
    def('ancient-tree-riddles', 920, 'Riddles'),
  ],
  characterName: 'Guide',
  characterAt: { x: 800, y: 420 },
  greeting: 'Hello! Welcome to the test realm.',
  Environment,
  Character,
  Transition,
  Finale,
  finaleCaptions: [
    { atMs: 0, text: 'The test realm is waking.' },
    { atMs: 3000, text: 'Thank you, little tester!' },
  ],
  views: { 'lost-forest-paths': view, 'firefly-sequence': view, 'ancient-tree-riddles': view },
  lighting: { ambient: '#1A1430', ambientOpacity: 0.2, beams: [], glows: [], rim: '#C9D3E6' },
  palette: { 'forest-deep': '#0F2A24' },
  discoverables: [{ id: 'owl', label: 'Sleepy owl', x: 1180, y: 250, reaction: 'The owl blinks at you.' }],
}
