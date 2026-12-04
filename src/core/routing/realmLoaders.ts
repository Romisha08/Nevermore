import type { ComponentType } from 'react'

import type { RealmId } from '@core/types/realm'

// ═══════════════════════════════════════════════════════════════════════════
// The only place that reaches into a realm's scene code (design §3.4,
// REQ-R10-04). Each realm's `scene.tsx` is its own lazy chunk, so the Opening,
// the Society hall and the Atlas never download realm code. The loader imports
// `scene` directly, not the realm barrel, so the lazy boundary holds.
// ═══════════════════════════════════════════════════════════════════════════

export interface RealmSceneModule {
  default: ComponentType
}

export type RealmLoader = () => Promise<RealmSceneModule>

export const realmLoaders: Record<RealmId, RealmLoader> = {
  'whispering-wilds': () => import('@realms/WhisperingWilds/scene'),
  'midnight-athenaeum': () => import('@realms/MidnightAthenaeum/scene'),
  'clockwork-crypt': () => import('@realms/ClockworkCrypt/scene'),
  'thornveil-conservatory': () => import('@realms/ThornveilConservatory/scene'),
  'peculiar-atelier': () => import('@realms/PeculiarAtelier/scene'),
  'hollow-hearth': () => import('@realms/HollowHearth/scene'),
}
