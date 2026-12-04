import { animate } from "framer-motion";

import { ZOOM_UI_MAX_SCALE } from "../atlasLayout";
import type { Point } from "../atlasLayout";

import {
  OVERVIEW_CAMERA,
  cameraVars,
  clampCamera,
  fitScale,
  focusCamera,
  panBy,
  zoomBy,
} from "./cameraMath";
import type { Camera, Size } from "./cameraMath";

// ═══════════════════════════════════════════════════════════════════════════
// The Atlas camera (design §5.11, §9.4, §11.1). Plain class, no React: every
// move writes --cam-x, --cam-y and --cam-s on the stage element, so dragging
// and tweens never re-render the scene. The world container and the markers
// read the same variables.
// ═══════════════════════════════════════════════════════════════════════════

/** A pointer must move this far before a press becomes a drag (design §5.9). */
export const DRAG_THRESHOLD_PX = 8;
/** Zoom button step (design §5.10). */
export const ZOOM_STEP = 1.4;
/** Arrow-key pan distance in screen px. */
export const KEY_PAN_PX = 80;
/** Arrival settle: start this much closer, ease to the overview (design §5.11). */
export const SETTLE_START_ZOOM = 1.08;
export const SETTLE_SECONDS = 1.8;
export const FOCUS_ZOOM = 1.8;
export const FOCUS_SECONDS = 0.5;
export const TRAVEL_SECONDS = 0.6;

export interface CameraControllerOptions {
  reducedMotion: boolean;
  /** Paint scheduler; requestAnimationFrame by default (injected by tests). */
  requestFrame?: (cb: () => void) => number;
  cancelFrame?: (id: number) => void;
}

interface Tween {
  stop: () => void;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  dragging: boolean;
}

type Ease = "easeOut" | "easeInOut";

/**
 * The camera in viewport pixels: where world (0, 0) lands on the screen and how
 * many px one world unit spans. The sea canvas covers the whole viewport (dock
 * included), so it needs the stage's own offset added (design §1.3.1).
 */
export interface ScreenCamera {
  x: number;
  y: number;
  s: number;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export class CameraController {
  private cam: Camera = { ...OVERVIEW_CAMERA };
  private size: Size = { width: 0, height: 0 };
  private available = false;
  private tween: Tween | null = null;
  private frame: number | null = null;
  private drag: DragState | null = null;
  private suppressClick = false;
  private settleCancel: (() => void) | null = null;
  private readonly listeners = new Set<() => void>();
  private readonly moveListeners = new Set<(cam: ScreenCamera) => void>();
  private stageLeft = 0;
  private stageTop = 0;
  private readonly requestFrame: (cb: () => void) => number;
  private readonly cancelFrame: (id: number) => void;

  constructor(
    private readonly stage: HTMLElement,
    private readonly world: HTMLElement | null,
    private readonly options: CameraControllerOptions,
  ) {
    this.requestFrame =
      options.requestFrame ?? ((cb) => window.requestAnimationFrame(cb));
    this.cancelFrame =
      options.cancelFrame ??
      ((id) => {
        window.cancelAnimationFrame(id);
      });
    stage.addEventListener("pointerdown", this.onPointerDown);
    stage.addEventListener("pointermove", this.onPointerMove);
    stage.addEventListener("pointerup", this.onPointerEnd);
    stage.addEventListener("pointercancel", this.onPointerEnd);
    stage.addEventListener("click", this.onClickCapture, true);
    stage.addEventListener("wheel", this.onWheel, { passive: false });
    stage.addEventListener("keydown", this.onKeyDown);
  }

  /** The current camera (a copy). */
  getCamera(): Camera {
    return { ...this.cam };
  }

  /** Whether the child may pan and zoom (small stages only, design §5.10). */
  isAvailable(): boolean {
    return this.available;
  }

  /** Called when pan-and-zoom availability changes. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Called on every camera write with the camera in viewport px (the sea follows it). */
  subscribeMove(listener: (cam: ScreenCamera) => void): () => void {
    this.moveListeners.add(listener);
    return () => {
      this.moveListeners.delete(listener);
    };
  }

  /** Resize keeps { cx, cy, f } and re-clamps (design §9.4). Large stages lock to the overview. */
  setStageSize(width: number, height: number): void {
    this.size = { width, height };
    // One layout read per resize (never per frame): the stage moves only when the dock resizes.
    // Layout offsets, not getBoundingClientRect: the page's entry fade translates the
    // scene for 0.4 s, and the sea must align with the settled layout.
    let left = 0;
    let top = 0;
    let el: HTMLElement | null = this.stage;
    while (el && !el.hasAttribute("data-atlas")) {
      left += el.offsetLeft;
      top += el.offsetTop;
      el = el.offsetParent as HTMLElement | null;
    }
    this.stageLeft = left;
    this.stageTop = top;
    const available =
      width > 0 && height > 0 && fitScale(this.size) < ZOOM_UI_MAX_SCALE;
    if (available !== this.available) {
      this.available = available;
      for (const l of this.listeners) l();
    }
    if (!this.tween)
      this.cam = available
        ? clampCamera(this.cam, this.size)
        : { ...OVERVIEW_CAMERA };
    this.write();
  }

  zoomIn(): void {
    if (this.available)
      this.moveTo(zoomBy(this.cam, ZOOM_STEP, this.size), 0.3, "easeOut");
  }

  zoomOut(): void {
    if (this.available)
      this.moveTo(zoomBy(this.cam, 1 / ZOOM_STEP, this.size), 0.3, "easeOut");
  }

  /** "Show the whole map": back to the overview in one press. */
  reset(): void {
    this.moveTo({ ...OVERVIEW_CAMERA }, FOCUS_SECONDS, "easeInOut");
  }

  /** Bring a kingdom into view (picker). Only where pan and zoom are offered. */
  focusOn(target: Point, f = FOCUS_ZOOM): void {
    if (this.available)
      this.moveTo(
        focusCamera(target, f, this.size),
        FOCUS_SECONDS,
        "easeInOut",
      );
  }

  /** The camera ease when entering a kingdom (design §5.4). Works on every screen size. */
  travelTo(target: Point, f = FOCUS_ZOOM): void {
    this.moveTo(
      clampCamera({ cx: target.x, cy: target.y, f }, this.size),
      TRAVEL_SECONDS,
      "easeInOut",
    );
  }

  /** Arrival settle: 8% closer, easing to the overview. The first pointer, key or wheel cancels it. */
  settle(): void {
    if (this.options.reducedMotion) return;
    this.cam = clampCamera(
      { ...OVERVIEW_CAMERA, f: SETTLE_START_ZOOM },
      this.size,
    );
    this.write();
    this.moveTo({ ...OVERVIEW_CAMERA }, SETTLE_SECONDS, "easeOut");
    const cancel = () => {
      this.endSettleListeners();
      this.stopTween();
      this.cam = this.available
        ? clampCamera(this.cam, this.size)
        : { ...OVERVIEW_CAMERA };
      this.write();
    };
    for (const type of ["pointerdown", "keydown", "wheel"] as const)
      window.addEventListener(type, cancel, { capture: true });
    this.settleCancel = () => {
      for (const type of ["pointerdown", "keydown", "wheel"] as const)
        window.removeEventListener(type, cancel, { capture: true });
    };
  }

  dispose(): void {
    this.stopTween();
    this.endSettleListeners();
    if (this.frame !== null) this.cancelFrame(this.frame);
    this.frame = null;
    this.listeners.clear();
    this.moveListeners.clear();
    const s = this.stage;
    s.removeEventListener("pointerdown", this.onPointerDown);
    s.removeEventListener("pointermove", this.onPointerMove);
    s.removeEventListener("pointerup", this.onPointerEnd);
    s.removeEventListener("pointercancel", this.onPointerEnd);
    s.removeEventListener("click", this.onClickCapture, true);
    s.removeEventListener("wheel", this.onWheel);
    s.removeEventListener("keydown", this.onKeyDown);
  }

  // ─── Internals ──────────────────────────────────────────────────────────────

  private write(): void {
    if (this.size.width <= 0 || this.size.height <= 0) return;
    const v = cameraVars(this.cam, this.size);
    this.stage.style.setProperty("--cam-x", `${v.x}px`);
    this.stage.style.setProperty("--cam-y", `${v.y}px`);
    this.stage.style.setProperty("--cam-s", String(v.s));
    if (this.moveListeners.size > 0) {
      const screen = {
        x: this.stageLeft + v.x,
        y: this.stageTop + v.y,
        s: v.s,
      };
      for (const l of this.moveListeners) l(screen);
    }
  }

  private scheduleWrite(): void {
    if (this.frame !== null) return;
    this.frame = this.requestFrame(() => {
      this.frame = null;
      this.write();
    });
  }

  /** will-change only while moving, so a zoomed map is never left as a blurry raster (design §11.1). */
  private setMoving(moving: boolean): void {
    // The world art loads lazily, so it may mount after the camera; look it up when needed.
    const world =
      this.world ?? this.stage.querySelector<HTMLElement>("[data-atlas-world]");
    if (world) world.style.willChange = moving ? "transform" : "";
  }

  private stopTween(): void {
    if (this.tween) this.tween.stop();
    this.tween = null;
    if (!this.drag?.dragging) this.setMoving(false);
  }

  private endSettleListeners(): void {
    if (this.settleCancel) this.settleCancel();
    this.settleCancel = null;
  }

  private moveTo(target: Camera, seconds: number, ease: Ease): void {
    this.stopTween();
    if (this.options.reducedMotion) {
      this.cam = target;
      this.write();
      return;
    }
    const from = { ...this.cam };
    this.setMoving(true);
    const controls = animate(0, 1, {
      duration: seconds,
      ease,
      onUpdate: (t: number) => {
        this.cam = {
          cx: lerp(from.cx, target.cx, t),
          cy: lerp(from.cy, target.cy, t),
          f: lerp(from.f, target.f, t),
        };
        this.write();
      },
      onComplete: () => {
        this.cam = target;
        this.write();
        this.tween = null;
        this.endSettleListeners();
        this.setMoving(false);
      },
    });
    this.tween = controls;
  }

  private readonly onPointerDown = (e: PointerEvent): void => {
    if (!this.available || !e.isPrimary || e.button !== 0) return;
    this.drag = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      dragging: false,
    };
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d || e.pointerId !== d.pointerId) return;
    if (!d.dragging) {
      if (
        Math.hypot(e.clientX - d.startX, e.clientY - d.startY) <
        DRAG_THRESHOLD_PX
      )
        return;
      d.dragging = true;
      this.stopTween();
      this.setMoving(true);
      // Capture is optional: jsdom and some older browsers do not support it.
      if (typeof this.stage.setPointerCapture === "function")
        this.stage.setPointerCapture(e.pointerId);
    }
    this.cam = panBy(
      this.cam,
      e.clientX - d.lastX,
      e.clientY - d.lastY,
      this.size,
    );
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    this.scheduleWrite();
  };

  private readonly onPointerEnd = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d || e.pointerId !== d.pointerId) return;
    if (d.dragging) {
      // The browser sends a click after a drag; it must not select a kingdom or close the panel.
      this.suppressClick = true;
      this.setMoving(false);
    }
    this.drag = null;
  };

  private readonly onClickCapture = (e: MouseEvent): void => {
    if (!this.suppressClick) return;
    this.suppressClick = false;
    e.stopPropagation();
    e.preventDefault();
  };

  private readonly onWheel = (e: WheelEvent): void => {
    // Ctrl + wheel is the browser's own zoom (and trackpad pinch): never intercepted.
    if (!this.available || e.ctrlKey || e.deltaY === 0) return;
    e.preventDefault();
    this.stopTween();
    this.cam = zoomBy(this.cam, e.deltaY < 0 ? 1.15 : 1 / 1.15, this.size);
    this.scheduleWrite();
  };

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (!this.available || e.ctrlKey || e.metaKey || e.altKey) return;
    const pans: Record<string, [number, number]> = {
      ArrowLeft: [KEY_PAN_PX, 0],
      ArrowRight: [-KEY_PAN_PX, 0],
      ArrowUp: [0, KEY_PAN_PX],
      ArrowDown: [0, -KEY_PAN_PX],
    };
    const pan = pans[e.key] as [number, number] | undefined;
    if (pan) {
      this.moveTo(panBy(this.cam, pan[0], pan[1], this.size), 0.2, "easeOut");
    } else if (e.key === "+" || e.key === "=") this.zoomIn();
    else if (e.key === "-") this.zoomOut();
    else if (e.key === "0") this.reset();
    else return;
    e.preventDefault();
  };
}
