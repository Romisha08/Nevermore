// ═══════════════════════════════════════════════════════════════════════════
// Spec 04 shared-utilities adapter (design §3.11, REQ-R10-09). No logic.
//
// Realms reach the existing detail level, frame monitor and seeded random
// through this one file. Nothing is copied, so a switch to lite made on the
// Atlas carries into a realm, and the Atlas and Opening stay untouched.
//
// Deep paths on purpose: the Atlas barrel exports the whole Atlas scene, which
// a realm chunk must never pull in (documented barrel-rule exception, C18).
// This is the only file in src/core allowed to import from src/scenes.
// ═══════════════════════════════════════════════════════════════════════════

export {
  downgradeToLite,
  getDetailLevel,
  resetDetailForTests,
  subscribeDetail,
} from '@/scenes/Atlas/detailLevel'
export type { DetailLevel } from '@/scenes/Atlas/detailLevel'
export { useFrameMonitor } from '@/scenes/Atlas/hooks/useFrameMonitor'
export type { FrameMonitorOptions } from '@/scenes/Atlas/hooks/useFrameMonitor'
export { seededRandom } from '@/scenes/Opening/seededRandom'
