// Clockwork Crypt first-entry cinematic (Spec 04, amendment A8).
// The barrel exports only the pure modules and types. The Three.js stage (./stage) is loaded
// with a dynamic import by the entrance engine (task 4.5a), so `three` stays in its own chunk.
export { FACE, clampEyeOpening, eyelidAngle } from "./faceParams";
export { LID_OPEN_DEG, PORTAL_Z, STILL_POSES, ringZ } from "./pose";
export type { EntrancePose, StillId, Vec3 } from "./pose";
export type { EntranceStage, StageStats } from "./stage";
