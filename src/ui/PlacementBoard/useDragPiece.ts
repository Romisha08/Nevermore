import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { animate } from "framer-motion";

/** A drag shorter than this is a tap (select), not a drag. */
export const DRAG_THRESHOLD_PX = 6;
export const GLIDE_BACK_MS = 250;

export interface DragPieceOptions {
  /** Called when a drag starts (the piece becomes held). */
  onStart: () => void;
  /** Called on release with the slot under the pointer, or null for empty space. */
  onDrop: (slotId: string | null) => void;
  /** Glide back instantly under Still scene and reduced motion. */
  still: boolean;
}

/** The slot under a viewport point: the nearest element with data-drop-slot. */
export function slotAt(x: number, y: number): string | null {
  // jsdom (tests) has no elementsFromPoint; browsers always do.
  if (!("elementsFromPoint" in document)) return null;
  for (const el of document.elementsFromPoint(x, y)) {
    const slot = (el as HTMLElement).closest<HTMLElement>("[data-drop-slot]");
    if (slot?.dataset.dropSlot) return slot.dataset.dropSlot;
  }
  return null;
}

/**
 * Drag one piece with one pointer (design §3.8, A2 rejected: no Framer drag).
 * The transform is written in requestAnimationFrame, with no React state, so
 * a drag never re-renders the board. A tap falls through to the button's own
 * click (select-then-place). A release outside a slot glides the piece home.
 */
export function useDragPiece({ onStart, onDrop, still }: DragPieceOptions) {
  const el = useRef<HTMLElement | null>(null);
  const drag = useRef<{
    id: number;
    x0: number;
    y0: number;
    dx: number;
    dy: number;
    moved: boolean;
  } | null>(null);
  const frame = useRef<number | null>(null);
  const glide = useRef<{ stop: () => void } | null>(null);
  const suppressClick = useRef(false);

  const paint = useCallback(() => {
    frame.current = null;
    const d = drag.current;
    if (el.current && d)
      el.current.style.transform = `translate(${String(d.dx)}px, ${String(d.dy)}px)`;
  }, []);

  const reset = useCallback(
    (from: { dx: number; dy: number }) => {
      const node = el.current;
      if (!node) return;
      if (still) {
        node.style.transform = "";
        return;
      }
      glide.current?.stop();
      glide.current = animate(1, 0, {
        duration: GLIDE_BACK_MS / 1000,
        ease: "easeOut",
        onUpdate: (t: number) => {
          node.style.transform =
            t === 0
              ? ""
              : `translate(${String(from.dx * t)}px, ${String(from.dy * t)}px)`;
        },
      });
    },
    [still],
  );

  useEffect(
    () => () => {
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
      glide.current?.stop();
    },
    [],
  );

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (!e.isPrimary || drag.current) return;
    el.current = e.currentTarget;
    drag.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      dx: 0,
      dy: 0,
      moved: false,
    };
  }, []);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (d?.id !== e.pointerId) return;
      d.dx = e.clientX - d.x0;
      d.dy = e.clientY - d.y0;
      if (!d.moved && Math.hypot(d.dx, d.dy) >= DRAG_THRESHOLD_PX) {
        d.moved = true;
        // jsdom (tests) has no pointer capture; browsers always do.
        if ("setPointerCapture" in e.currentTarget)
          e.currentTarget.setPointerCapture(e.pointerId);
        onStart();
      }
      if (d.moved) frame.current ??= window.requestAnimationFrame(paint);
    },
    [onStart, paint],
  );

  const finish = useCallback(
    (e: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
      const d = drag.current;
      if (d?.id !== e.pointerId) return;
      drag.current = null;
      if (!d.moved) return;
      suppressClick.current = true;
      const slot = cancelled ? null : slotAt(e.clientX, e.clientY);
      onDrop(slot);
      // A dropped piece re-renders in its slot or tray; either way it leaves the drag offset.
      reset(d);
    },
    [onDrop, reset],
  );

  /** Swallows the click that follows a real drag, so it is not also a "select". */
  const consumeClick = useCallback(() => {
    const was = suppressClick.current;
    suppressClick.current = false;
    return was;
  }, []);

  return {
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
        finish(e, false);
      },
      onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => {
        finish(e, true);
      },
    },
    consumeClick,
  };
}
