// Which entry plays (REQ-R13-08, R13-09, R13-21, design 5.3.3 and 5.3.10). Pure and total, so
// every fallback is tested without a browser. Nothing here imports Three.js.

export type EntryMode =
  /** The Three.js watch cinematic, about 7 s. */
  | "cinematic"
  /** The approved 2.2 s CSS "Through the clockwork" transition. */
  | "css"
  /** The 0.4 s cross-fade (Still scene and reduced motion). */
  | "fade";

export type EntryReason =
  | "first-entry"
  | "replay"
  | "repeat-entry"
  | "still"
  | "lite"
  | "save-data"
  | "low-power"
  | "hidden"
  | "no-webgl2"
  | "software-renderer";

export interface EntryFacts {
  /** `entranceSeen` for the Crypt at the moment of entry. */
  seen: boolean;
  /** True when the child chose "Watch the entrance again". */
  replay?: boolean;
  /** Still scene on (this includes prefers-reduced-motion). */
  still: boolean;
  lite: boolean;
  saveData: boolean;
  lowPower: boolean;
  hidden: boolean;
  /** What a probe of the browser found. `unknown` is treated as available until the probe runs. */
  webgl: "ok" | "none" | "software" | "unknown";
}

export interface EntryDecision {
  mode: EntryMode;
  reason: EntryReason;
}

/**
 * The order follows REQ-R13-09: motion preferences first (they never create a context or
 * download Three.js), then device limits, then whether the child has seen it already.
 * A replay skips only the "seen" check.
 */
export function decideEntry(f: EntryFacts): EntryDecision {
  if (f.still) return { mode: "fade", reason: "still" };
  if (f.lite) return { mode: "css", reason: "lite" };
  if (f.saveData) return { mode: "css", reason: "save-data" };
  if (f.lowPower) return { mode: "css", reason: "low-power" };
  if (f.hidden) return { mode: "css", reason: "hidden" };
  if (f.webgl === "none") return { mode: "css", reason: "no-webgl2" };
  if (f.webgl === "software")
    return { mode: "css", reason: "software-renderer" };
  if (f.seen && !f.replay) return { mode: "css", reason: "repeat-entry" };
  return { mode: "cinematic", reason: f.replay ? "replay" : "first-entry" };
}

/**
 * Whether the cinematic's end writes `entranceSeen` (REQ-R13-21): only for a real first entry
 * that played, never for a replay and never when the CSS version played.
 */
export function shouldMarkSeen(
  decision: EntryDecision,
  shown: boolean,
  failed: boolean,
): boolean {
  return (
    decision.reason === "first-entry" &&
    decision.mode === "cinematic" &&
    shown &&
    !failed
  );
}

/**
 * The songbird crossing happens once, in the reveal after a first entry (the flag was false at
 * entry) and only when motion is allowed (REQ-R13-20). Replays and repeat entries never cross.
 */
export function birdsMayCross(
  seenAtEntry: boolean,
  replay: boolean,
  still: boolean,
): boolean {
  return !seenAtEntry && !replay && !still;
}

/** How many songbirds cross: six at full detail, three in lite. */
export function crossingBirdCount(lite: boolean): 3 | 6 {
  return lite ? 3 : 6;
}

/**
 * The decision with the real browser facts. WebGL is probed only when nothing earlier rules the
 * cinematic out, so the fallbacks of REQ-R13-09 never create even a throw-away context.
 */
export function decideCryptEntry(
  base: Pick<EntryFacts, "seen" | "replay" | "still" | "lite">,
): EntryDecision {
  const facts: EntryFacts = { ...base, ...readDeviceFacts(), webgl: "unknown" };
  const first = decideEntry(facts);
  if (first.mode !== "cinematic") return first;
  return decideEntry({ ...facts, webgl: probeWebgl() });
}

/** Browser facts that do not depend on React. Safe in tests (everything is feature-checked). */
export function readDeviceFacts(): Pick<
  EntryFacts,
  "saveData" | "lowPower" | "hidden"
> {
  const nav =
    typeof navigator === "undefined"
      ? undefined
      : (navigator as Navigator & {
          connection?: { saveData?: boolean };
          deviceMemory?: number;
        });
  return {
    saveData: nav?.connection?.saveData === true,
    // Under 4 GB of reported memory or two or fewer cores counts as low-powered (the Atlas rule of thumb).
    lowPower:
      (nav?.deviceMemory !== undefined && nav.deviceMemory < 4) ||
      (nav?.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2),
    hidden:
      typeof document !== "undefined" && document.visibilityState === "hidden",
  };
}

/**
 * Probes for a hardware WebGL2 context on a throw-away canvas, then releases it at once so the
 * entrance can be the only context. Software renderers (SwiftShader, llvmpipe, WARP) count as
 * unavailable.
 */
export function probeWebgl(): "ok" | "none" | "software" {
  if (
    typeof document === "undefined" ||
    typeof WebGL2RenderingContext === "undefined"
  )
    return "none";
  const canvas = document.createElement("canvas");
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl2");
  } catch {
    return "none";
  }
  if (!gl) return "none";
  let result: "ok" | "software" = "ok";
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  if (info) {
    const name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    if (/swiftshader|llvmpipe|software|warp|microsoft basic/i.test(name))
      result = "software";
  }
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return result;
}
