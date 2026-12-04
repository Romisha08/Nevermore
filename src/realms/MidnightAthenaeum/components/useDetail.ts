import { useSyncExternalStore } from 'react'

import { getDetailLevel, subscribeDetail } from '@core/realm/performance'
import type { DetailLevel } from '@core/realm/types'

/** The shared full or lite detail level, for activity views (which get only `still`). */
export function useDetail(): DetailLevel {
  return useSyncExternalStore(subscribeDetail, getDetailLevel, getDetailLevel)
}
