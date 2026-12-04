import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";

import { useProgressStore } from "@core/progress";
import { realmRegistry } from "@core/routing/realmRegistry";
import type { RealmId } from "@core/types/realm";
import { useAudio } from "@/hooks/useAudio";

import { KINGDOM_SENTENCES, kingdomAnnouncement } from "../atlasContent";
import { KINGDOM_BY_ID } from "../atlasLayout";
import { useAtlasUiStore } from "../atlasUiStore";
import type { CameraApi } from "../camera/useCamera";
import type { ActivateSource } from "../components/markerStyle";

import { TRAVEL_MS, TRAVEL_ZOOM } from "./atlasTiming";
import type { MorrowGuide } from "./useMorrowGuide";

/** How long details stay after the pointer leaves, so it can travel to the panel. */
export const HIDE_DELAY_MS = 350;

type ShowSource = "mouse" | "focus" | "touch";

export interface AtlasInteractionOptions {
  camera: CameraApi;
  guide: MorrowGuide;
  /** No camera ease when travelling under reduced motion (design §8.4). */
  reducedMotion: boolean;
  panZoomAvailable: boolean;
}

/**
 * Everything the child can do on the Atlas.
 * - Point at a kingdom, or focus it: its island lifts and its details show.
 *   They stay while the pointer is over the kingdom or the panel.
 * - Click it, or press Enter or Space: it opens at once. No second step.
 * - Touch: the first tap shows details, a second tap on the same kingdom
 *   opens it. Tapping empty map, Close or Escape dismisses the details.
 * A kingdom is marked visited only when it is actually entered.
 */
export function useAtlasInteractions({
  camera,
  guide,
  reducedMotion,
}: AtlasInteractionOptions) {
  const navigate = useNavigate();
  const { playSfx } = useAudio();
  const markVisited = useProgressStore((s) => s.markVisited);
  const shownId = useAtlasUiStore((s) => s.selectedId);
  const storeSelect = useAtlasUiStore((s) => s.select);
  const clearSelection = useAtlasUiStore((s) => s.clearSelection);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [live, setLive] = useState("");
  const [travelling, setTravelling] = useState(false);
  const travellingRef = useRef(false);
  const travelTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const source = useRef<ShowSource | null>(null);
  /** The kingdom a touch user has peeked at: tapping it again enters. */
  const armed = useRef<RealmId | null>(null);
  const markers = useRef(new Map<RealmId, HTMLButtonElement>());
  const quietFocus = useRef(false);

  const registerMarker = useCallback(
    (id: RealmId, el: HTMLButtonElement | null) => {
      if (el) markers.current.set(id, el);
      else markers.current.delete(id);
    },
    [],
  );

  const cancelHide = useCallback(() => {
    clearTimeout(hideTimer.current);
  }, []);

  const hideNow = useCallback(() => {
    cancelHide();
    source.current = null;
    armed.current = null;
    clearSelection();
  }, [cancelHide, clearSelection]);

  const scheduleHide = useCallback(() => {
    cancelHide();
    hideTimer.current = setTimeout(hideNow, HIDE_DELAY_MS);
  }, [cancelHide, hideNow]);

  const show = useCallback(
    (id: RealmId, from: ShowSource) => {
      if (travellingRef.current) return;
      cancelHide();
      const changed = useAtlasUiStore.getState().selectedId !== id;
      source.current = from;
      if (from !== "touch") armed.current = null;
      if (!changed) return;
      guide.interrupt();
      storeSelect(id, from === "focus" ? "keyboard" : "pointer");
      // Sighted pointer users see the panel; keyboard, screen-reader and touch users also hear it.
      if (from !== "mouse") {
        const visited = useProgressStore.getState().realms[id].visited;
        setLive(
          kingdomAnnouncement(
            realmRegistry[id].name,
            visited ? "visited" : "unvisited",
            KINGDOM_SENTENCES[id],
          ),
        );
      }
    },
    [cancelHide, guide, storeSelect],
  );

  const enter = useCallback(
    (id: RealmId) => {
      if (travellingRef.current) return;
      travellingRef.current = true;
      cancelHide();
      playSfx("ui.realm-enter");
      markVisited(id);
      clearSelection();
      guide.enter();
      if (!reducedMotion) camera.travelTo(KINGDOM_BY_ID[id].hit, TRAVEL_ZOOM);
      setTravelling(true);
      travelTimer.current = setTimeout(() => {
        void navigate(`/realm/${id}`);
      }, TRAVEL_MS);
    },
    [
      cancelHide,
      playSfx,
      markVisited,
      clearSelection,
      guide,
      reducedMotion,
      camera,
      navigate,
    ],
  );

  const onHover = useCallback(
    (id: RealmId | null) => {
      if (id) show(id, "mouse");
      else if (source.current === "mouse") scheduleHide();
    },
    [show, scheduleHide],
  );

  const onFocusChange = useCallback(
    (id: RealmId, focused: boolean) => {
      if (focused) {
        if (quietFocus.current) quietFocus.current = false;
        else if (source.current !== "mouse" && source.current !== "touch")
          show(id, "focus");
      } else if (source.current === "focus") {
        scheduleHide();
      }
    },
    [show, scheduleHide],
  );

  const onActivate = useCallback(
    (id: RealmId, how: ActivateSource) => {
      if (how !== "touch" || armed.current === id) {
        enter(id);
        return;
      }
      armed.current = id;
      playSfx("ui.realm-select");
      show(id, "touch");
    },
    [enter, playSfx, show],
  );

  /** The pointer, or keyboard focus, is on the panel: keep it open. */
  const panelHandlers = {
    onPointerEnter: cancelHide,
    onPointerLeave: () => {
      if (source.current === "mouse") scheduleHide();
    },
    onFocus: cancelHide,
    onBlur: () => {
      if (source.current === "focus") scheduleHide();
    },
  };

  /** Close, or Escape: dismiss the details, and return focus to the kingdom without re-opening them. */
  const close = useCallback(() => {
    const id = useAtlasUiStore.getState().selectedId;
    const wasKeyboard = source.current === "focus";
    hideNow();
    const el = id ? markers.current.get(id) : undefined;
    // Only when focus really moves back: focusing the already-focused button fires no event.
    if (el && wasKeyboard && document.activeElement !== el) {
      quietFocus.current = true;
      el.focus();
    }
  }, [hideNow]);

  const choose = useCallback(
    (id: RealmId) => {
      // The kingdom list on small screens: peek at it and bring it into view; a tap on the island enters.
      setPickerOpen(false);
      armed.current = id;
      playSfx("ui.realm-select");
      show(id, "touch");
      camera.focusOn(KINGDOM_BY_ID[id].hit);
    },
    [playSfx, show, camera],
  );

  const castle = useCallback(() => {
    if (travellingRef.current) return;
    hideNow();
    guide.castle();
  }, [hideNow, guide]);

  const help = useCallback(
    (zoomShown: boolean) => {
      if (travellingRef.current) return;
      hideNow();
      guide.help(zoomShown);
    },
    [hideNow, guide],
  );

  /** Tapping empty map closes the picker and the details (design §5.9). */
  const onStageClick = useCallback(
    (e: MouseEvent) => {
      if ((e.target as Element).closest('button, a, [role="region"]')) return;
      setPickerOpen(false);
      if (useAtlasUiStore.getState().selectedId) hideNow();
    },
    [hideNow],
  );

  // Escape closes the picker first, then the details.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pickerOpen) setPickerOpen(false);
      else if (useAtlasUiStore.getState().selectedId) close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [pickerOpen, close]);

  // Nothing survives the Atlas: details are cleared and every timer stops on unmount.
  useEffect(
    () => () => {
      clearTimeout(travelTimer.current);
      clearTimeout(hideTimer.current);
      useAtlasUiStore.getState().reset();
    },
    [],
  );

  return {
    shownId,
    pickerOpen,
    live,
    travelling,
    onHover,
    onFocusChange,
    onActivate,
    panelHandlers,
    close,
    choose,
    castle,
    help,
    registerMarker,
    onStageClick,
    togglePicker: () => {
      setPickerOpen((o) => !o);
    },
  };
}
