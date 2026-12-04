import { RealmShell } from '@ui/RealmShell'

import { thornveilConservatorySpec } from './thornveilConservatorySpec'

// The lazy entry for this realm (design §3.4). Default export for React.lazy only.
export default function Scene() {
  return <RealmShell spec={thornveilConservatorySpec} />
}
