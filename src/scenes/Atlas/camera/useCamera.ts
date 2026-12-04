import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";

import type { Point } from "../atlasLayout";

import { CameraController } from "./cameraController";
import type { ScreenCamera } from "./cameraController";
import type { Camera } from "./cameraMath";

export interface UseCameraOptions {
  reducedMotion: boolean;
  /** Play the arrival settle once on mount (full detail, normal motion only). */
  settle: boolean;
}

/** Stable camera commands. Safe to call before the stage mounts (they do nothing). */
export interface CameraApi {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  focusOn: (target: Point, f?: number) => void;
  travelTo: (target: Point, f?: number) => void;
  getCamera: () => Camera | null;
  /**
   * Follow the camera in viewport px (for the sea). The listener gets the latest
   * value at once, then every move. Survives the controller being recreated.
   */
  onMove: (listener: (cam: ScreenCamera) => void) => () => void;
}

export interface CameraHandle {
  /** Pan and zoom are offered (the only camera value that re-renders React). */
  available: boolean;
  api: CameraApi;
}

function measure(el: HTMLElement): { width: number; height: number } {
  const r = el.getBoundingClientRect();
  return { width: r.width, height: r.height };
}

/**
 * Connects a CameraController to the stage element. The controller writes CSS
 * variables directly; React only hears about pan-and-zoom availability.
 */
export function useCamera(
  stageRef: RefObject<HTMLElement | null>,
  worldRef: RefObject<HTMLElement | null>,
  { reducedMotion, settle }: UseCameraOptions,
): CameraHandle {
  const controllerRef = useRef<CameraController | null>(null);
  const [available, setAvailable] = useState(false);
  const settleRef = useRef(settle);
  const moveListeners = useRef(new Set<(cam: ScreenCamera) => void>());
  const lastMove = useRef<ScreenCamera | null>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const controller = new CameraController(stage, worldRef.current, {
      reducedMotion,
    });
    controllerRef.current = controller;
    const listeners = moveListeners.current;
    const unsubscribeMove = controller.subscribeMove((cam) => {
      lastMove.current = cam;
      for (const l of listeners) l(cam);
    });
    const unsubscribe = controller.subscribe(() => {
      setAvailable(controller.isAvailable());
    });
    const first = measure(stage);
    controller.setStageSize(first.width, first.height);
    setAvailable(controller.isAvailable());

    let observer: ResizeObserver | null = null;
    const onWindowResize = () => {
      const s = measure(stage);
      controller.setStageSize(s.width, s.height);
    };
    if (typeof ResizeObserver === "function") {
      observer = new ResizeObserver((entries) => {
        // One stage is observed; if entries queue up, the last one wins.
        for (const entry of entries) {
          controller.setStageSize(
            entry.contentRect.width,
            entry.contentRect.height,
          );
        }
      });
      observer.observe(stage);
    } else {
      window.addEventListener("resize", onWindowResize);
    }
    if (settleRef.current) controller.settle();
    // Played on the first mount only; a later remount within the scene does not replay it.
    settleRef.current = false;

    return () => {
      unsubscribe();
      unsubscribeMove();
      observer?.disconnect();
      window.removeEventListener("resize", onWindowResize);
      controller.dispose();
      controllerRef.current = null;
    };
  }, [stageRef, worldRef, reducedMotion]);

  // Touch dragging must not scroll the page, but only where the map can pan (design §10).
  useEffect(() => {
    const stage = stageRef.current;
    if (stage) stage.style.touchAction = available ? "none" : "";
  }, [stageRef, available]);

  const api = useMemo<CameraApi>(
    () => ({
      zoomIn: () => controllerRef.current?.zoomIn(),
      zoomOut: () => controllerRef.current?.zoomOut(),
      reset: () => controllerRef.current?.reset(),
      focusOn: (target, f) => controllerRef.current?.focusOn(target, f),
      travelTo: (target, f) => controllerRef.current?.travelTo(target, f),
      getCamera: () => controllerRef.current?.getCamera() ?? null,
      onMove: (listener) => {
        const listeners = moveListeners.current;
        listeners.add(listener);
        if (lastMove.current) listener(lastMove.current);
        return () => {
          listeners.delete(listener);
        };
      },
    }),
    [],
  );

  return { available, api };
}
