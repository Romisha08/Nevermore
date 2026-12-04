import { vi } from 'vitest'

import type { ActivityRun, CharacterApi, HintStep, Tier } from '@core/realm/types'

// Test-only helpers for the Athenaeum activity views (no realm code imports this).

export function fakeRun(overrides: Partial<ActivityRun> & { tier?: Tier; seed?: number; hintStep?: HintStep } = {}): ActivityRun {
  return {
    phase: 'playing',
    round: 0,
    totalRounds: 4,
    tier: 1,
    hintStep: 0,
    seed: 1,
    tried: false,
    fit: vi.fn(),
    notYet: vi.fn(),
    skipRound: vi.fn(),
    finishTogether: vi.fn(),
    ...overrides,
  }
}

export function fakeCharacter(): CharacterApi {
  return { say: vi.fn(), react: vi.fn(), look: vi.fn() }
}
