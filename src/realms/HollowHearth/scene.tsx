import { RealmShell } from '@ui/RealmShell'

import { hollowHearthSpec } from './hollowHearthSpec'

// The lazy entry for this realm (design §3.4). Default export for React.lazy only.
export default function Scene() {
  return <RealmShell spec={hollowHearthSpec} />
}
