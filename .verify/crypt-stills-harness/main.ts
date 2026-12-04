// Task 4.5s: still-render harness page. Renders the real entrance stage
// (src/realms/ClockworkCrypt/entrance/stage.ts) at the named Checkpoint 4a poses.
import { FACE, STILL_POSES } from "@realms/ClockworkCrypt/entrance";
import type { EntranceStage, StillId } from "@realms/ClockworkCrypt/entrance";

let stage: EntranceStage | null = null;

const api = {
  async render(id: StillId) {
    if (!stage) {
      const { createEntranceStage } = await import("@realms/ClockworkCrypt/entrance/stage");
      const canvas = document.getElementById("c") as HTMLCanvasElement;
      stage = createEntranceStage(canvas, innerWidth, innerHeight);
    }
    stage.resize(innerWidth, innerHeight);
    const stats = stage.render(STILL_POSES[id]);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return stats;
  },
  ids: () => Object.keys(STILL_POSES),
  face: () => FACE,
  dispose() {
    stage?.dispose();
    stage = null;
  },
};
(window as unknown as { __stills: typeof api }).__stills = api;
document.documentElement.dataset.ready = "";
