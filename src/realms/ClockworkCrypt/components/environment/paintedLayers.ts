import { useEffect, useState } from "react";

import type { DetailLevel } from "@core/realm/types";

import { FIRST_FRAME_LAYER_IDS } from "../../content/intake";
import { CRYPT_LAYERS } from "../../content/layers";

// The painted-layer loader (task 4.2c; design 5.3.5, 5.3.7). Each painted layer shows its SVG
// placeholder until its WebP has decoded, then swaps to it at the same box (REQ-R06-08,
// R13-12). Nothing blocks input, and a missing or broken file silently keeps the placeholder.

/**
 * The delivered WebP layers, by manifest file name. Until you deliver art this is empty and the
 * hub is exactly the SVG baseline. A relative glob, so it resolves the same from any working
 * directory, and `eager` with `?url` bundles only the file URLs (nothing is fetched until used).
 */
const GLOB = import.meta.glob<string>(
  "../../../../assets/scenes/realms/clockwork-crypt/*.webp",
  { eager: true, query: "?url", import: "default" },
);
export const PAINTED_URLS: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(GLOB).map(([path, url]) => [
      path.slice(path.lastIndexOf("/") + 1),
      url,
    ]),
  );

export type Decode = (url: string) => Promise<void>;

/** Decodes off the main thread where the browser can (`img.decode()`), else waits for load. */
export const decodeImage: Decode = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.src = url;
    if (typeof img.decode === "function") {
      img.decode().then(resolve, reject);
      return;
    }
    img.onload = () => {
      resolve();
    };
    img.onerror = () => {
      reject(new Error(`could not load ${url}`));
    };
  });

/** Which painted layers have a delivered file, in load order: first frame, then the rest (none of the rest in lite). */
export function loadPlan(
  detail: DetailLevel,
  urls: Readonly<Record<string, string>> = PAINTED_URLS,
): { first: string[]; later: string[] } {
  const delivered = CRYPT_LAYERS.filter(
    (l) => l.kind === "painted" && l.webp !== "" && urls[l.webp],
  );
  const first = delivered
    .filter((l) => FIRST_FRAME_LAYER_IDS.includes(l.id))
    .map((l) => l.id);
  const later =
    detail === "lite"
      ? []
      : delivered
          .filter((l) => !FIRST_FRAME_LAYER_IDS.includes(l.id))
          .map((l) => l.id);
  return { first, later };
}

/**
 * The ids of painted layers whose WebP has decoded and may replace their placeholder. First-frame
 * layers decode together at once; the others start one by one after them (progressive). Detail
 * changes from full to lite stop further loading but never take a decoded layer away.
 */
export function usePaintedLayers(
  detail: DetailLevel,
  urls: Readonly<Record<string, string>> = PAINTED_URLS,
  decode: Decode = decodeImage,
): ReadonlySet<string> {
  const [ready, setReady] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    const plan = loadPlan(detail, urls);
    if (plan.first.length === 0 && plan.later.length === 0) return;
    // An object, so the cleanup below can flip it and the async loop sees the change.
    const run = { cancelled: false };
    const url = (id: string) =>
      urls[CRYPT_LAYERS.find((l) => l.id === id)?.webp ?? ""] ?? "";
    const show = (id: string) => {
      if (!run.cancelled)
        setReady((r) => {
          if (r.has(id)) return r;
          const next = new Set(r);
          next.add(id);
          return next;
        });
    };
    const attempt = (id: string) =>
      decode(url(id)).then(
        () => {
          show(id);
        },
        () => {
          // The placeholder stays: no error is shown to the child.
        },
      );
    void (async () => {
      await Promise.all(plan.first.map(attempt));
      for (const id of plan.later) {
        if (run.cancelled) return;
        await attempt(id);
      }
    })();
    return () => {
      run.cancelled = true;
    };
  }, [detail, urls, decode]);
  return ready;
}
