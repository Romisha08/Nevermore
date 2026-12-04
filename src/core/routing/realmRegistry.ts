import type { RealmConfig, RealmId } from '@core/types/realm'
import { clockworkCryptConfig } from '@realms/ClockworkCrypt/realm.config'
import { hollowHearthConfig } from '@realms/HollowHearth/realm.config'
import { midnightAthenaeumConfig } from '@realms/MidnightAthenaeum/realm.config'
import { peculiarAtelierConfig } from '@realms/PeculiarAtelier/realm.config'
import { thornveilConservatoryConfig } from '@realms/ThornveilConservatory/realm.config'
import { whisperingWildsConfig } from '@realms/WhisperingWilds/realm.config'

/**
 * Central registry of all realm configurations.
 * This is the only place that maps RealmId to RealmConfig.
 * The Atlas and routing layer access realm metadata through this registry,
 * not by importing realm components or configs directly.
 */
export const realmRegistry: Record<RealmId, RealmConfig> = {
  'whispering-wilds': whisperingWildsConfig,
  'midnight-athenaeum': midnightAthenaeumConfig,
  'clockwork-crypt': clockworkCryptConfig,
  'thornveil-conservatory': thornveilConservatoryConfig,
  'peculiar-atelier': peculiarAtelierConfig,
  'hollow-hearth': hollowHearthConfig,
}

/**
 * Get the configuration for a realm by ID.
 * @throws Never — all RealmId values are guaranteed to have a config entry.
 */
export function getRealmConfig(id: RealmId): RealmConfig {
  return realmRegistry[id]
}
