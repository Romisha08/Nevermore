import type { RealmId } from '@core/types/realm'

import { realmRegistry } from './realmRegistry'

export interface RealmLoadingProps {
  realmId: RealmId
}

/**
 * Shown while a realm chunk loads (REQ-R01-04). It starts on night-deep, the
 * colour the Atlas fades to, so there is no blank or white frame between them.
 */
export function RealmLoading({ realmId }: RealmLoadingProps) {
  const { primary } = realmRegistry[realmId].colorPalette
  return (
    <main
      data-realm-loading={realmId}
      className="flex h-dvh w-full flex-col items-center justify-center gap-space-5 bg-night-deep"
      style={{ backgroundImage: `radial-gradient(circle at 50% 50%, ${primary}55, transparent 60%)` }}
    >
      <div
        aria-hidden="true"
        className="h-[72px] w-[72px] rounded-full animate-glow-pulse"
        style={{
          background:
            'radial-gradient(closest-side, rgba(255, 207, 122, 0.95), rgba(244, 168, 50, 0.55) 45%, rgba(244, 168, 50, 0) 100%)',
        }}
      />
      <p role="status" className="font-ui text-body text-parchment-light">
        Opening the kingdom…
      </p>
    </main>
  )
}
