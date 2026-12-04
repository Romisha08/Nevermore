// The Grand Inventorium finale's beats (design §5.5), in ms from the start. Pure, for tests.
// FinaleLayer caps the finale at 8 s; the last beat starts well inside it.

export const FINALE_BEATS = {
  /** The camera lifts slightly (not drawn: the shell gives finales no camera control). */
  lift: 0,
  /** The Grand Inventorium shudders awake in the middle of the workshop. */
  shudder: 1000,
  /** Eight pieces fly in and assemble themselves with soft clicks. */
  assemble: 2500,
  /** Airships rise on their tethers, propellers spin. */
  airships: 4000,
  /** Colourful shapes float up, the observatory dome opens. */
  shapes: 5500,
  /** Barnaby throws his hat in the air. */
  hatToss: 6500,
} as const;

/** The eight pieces and the stagger between their clicks (each at least 150 ms apart). */
export const FINALE_PIECES = 8;
export const PIECE_GAP_MS = 180;

/** Where each piece flies in from (artboard units) and where it settles on the machine. */
export const PIECE_PATHS = Array.from({ length: FINALE_PIECES }, (_, k) => {
  const angle = (k / FINALE_PIECES) * Math.PI * 2;
  const to = { x: 800 + Math.cos(angle) * 62, y: 470 + Math.sin(angle) * 62 };
  return { from: { x: 800 + Math.cos(angle) * 520, y: 470 + Math.sin(angle) * 300 }, to };
});
