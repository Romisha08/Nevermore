import { RealmShell } from '@ui/RealmShell'

import { peculiarAtelierSpec } from './peculiarAtelierSpec'

// The lazy entry for this realm (design §3.4). Default export for React.lazy only.
// The shared shell plays the PA1 entrance (`AtelierEntrance`) over the real workshop, which is
// mounted underneath from the start and hidden by the entrance's black veil until the doorway
// opens.
export default function Scene() {
  return <RealmShell spec={peculiarAtelierSpec} />
}
