// ═══════════════════════════════════════════════════════════════════════════
// Select-and-place, shared by every activity with movable pieces (design §3.8).
// Pure: pointer, touch and keyboard all drive the same events, so they cannot
// drift apart. Whether a placement *fits* is the activity's rule, not this
// module's: the activity then locks the slot or returns the piece.
// ═══════════════════════════════════════════════════════════════════════════

export interface PlacementState {
  slots: readonly string[];
  /** piece id -> slot id, or null when the piece is in the tray. */
  where: Readonly<Record<string, string | null>>;
  /** The piece the child is holding, or null. */
  held: string | null;
  /** Keyboard cursor over `slots`. */
  cursor: number;
  /** Slots whose piece is fixed in place (done). */
  locked: readonly string[];
  /** The piece that last went back to the tray, so the view can glide it home. */
  returned: string | null;
}

export type PlacementEvent =
  | { type: "pick"; piece: string }
  | { type: "place"; slot: string }
  | { type: "dropOutside" }
  | { type: "cancel" }
  | { type: "returnPiece"; piece: string }
  | { type: "returnAll" }
  | { type: "lock"; slot: string }
  | { type: "moveCursor"; delta: number };

export function createPlacement(
  pieces: readonly string[],
  slots: readonly string[],
  prefilled: Readonly<Record<string, string>> = {},
): PlacementState {
  const where: Record<string, string | null> = {};
  for (const p of pieces) where[p] = null;
  const locked: string[] = [];
  for (const [slot, piece] of Object.entries(prefilled)) {
    where[piece] = slot;
    locked.push(slot);
  }
  return { slots, where, held: null, cursor: 0, locked, returned: null };
}

export function pieceIn(state: PlacementState, slot: string): string | null {
  for (const [piece, at] of Object.entries(state.where))
    if (at === slot) return piece;
  return null;
}

export function trayPieces(state: PlacementState): string[] {
  return Object.keys(state.where).filter((p) => state.where[p] === null);
}

function isLockedPiece(state: PlacementState, piece: string): boolean {
  const at = state.where[piece];
  // An unknown piece reads as undefined at runtime; includes() then returns false.
  return at !== null && state.locked.includes(at);
}

export function placementReducer(
  state: PlacementState,
  event: PlacementEvent,
): PlacementState {
  switch (event.type) {
    case "pick":
      if (!(event.piece in state.where) || isLockedPiece(state, event.piece))
        return state;
      return { ...state, held: event.piece, returned: null };
    case "place": {
      const { held } = state;
      if (
        held === null ||
        !state.slots.includes(event.slot) ||
        state.locked.includes(event.slot)
      )
        return state;
      const where = { ...state.where };
      const occupant = pieceIn(state, event.slot);
      if (occupant !== null && occupant !== held) where[occupant] = null;
      where[held] = event.slot;
      return {
        ...state,
        where,
        held: null,
        returned: occupant !== held ? occupant : null,
      };
    }
    case "dropOutside":
      // The held piece glides back to wherever it already was.
      return state.held === null
        ? state
        : { ...state, held: null, returned: state.held };
    case "cancel":
      return { ...state, held: null };
    case "returnPiece":
      if (!(event.piece in state.where) || isLockedPiece(state, event.piece))
        return state;
      return {
        ...state,
        where: { ...state.where, [event.piece]: null },
        returned: event.piece,
      };
    case "returnAll": {
      const where = { ...state.where };
      for (const piece of Object.keys(where))
        if (!isLockedPiece(state, piece)) where[piece] = null;
      return { ...state, where, held: null };
    }
    case "lock":
      if (
        state.locked.includes(event.slot) ||
        pieceIn(state, event.slot) === null
      )
        return state;
      return { ...state, locked: [...state.locked, event.slot] };
    case "moveCursor": {
      const n = state.slots.length;
      if (n === 0) return state;
      return { ...state, cursor: (((state.cursor + event.delta) % n) + n) % n };
    }
  }
}
