import { RealmShell } from "@ui/RealmShell";
import { clockworkCryptSpec } from "./clockworkCryptSpec";

// The lazy entry for this realm (design §3.4). Default export for React.lazy only.
export default function Scene() {
  return <RealmShell spec={clockworkCryptSpec} />;
}
