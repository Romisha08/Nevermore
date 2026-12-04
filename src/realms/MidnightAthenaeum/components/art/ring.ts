// We stand inside a tall round room, so every horizontal ring of shelving
// curves: rings above eye level bow upward toward the sides, rings below it
// bow downward (visual direction update). The shelves, rails and the dais
// all follow this curve.

export const HORIZON = 470;

/** The height of a ring of the room at `x`, for a ring that crosses the centre at `y`. */
export function ringY(x: number, y: number, bow = 0.45): number {
  const t = (x - 800) / 800;
  return y + (y - HORIZON) * bow * t * t;
}

/** An SVG path following a ring from x1 to x2. */
export function ringPath(x1: number, x2: number, y: number, bow = 0.45, step = 20): string {
  const pts: string[] = [];
  for (let x = x1; x <= x2; x += step) pts.push(`${String(x)} ${ringY(x, y, bow).toFixed(1)}`);
  pts.push(`${String(x2)} ${ringY(x2, y, bow).toFixed(1)}`);
  return `M${pts.join(" L")}`;
}

/** A closed band between two rings (for a bay's back panel or a balcony). */
export function ringBand(x1: number, x2: number, top: number, bottom: number, bow = 0.45): string {
  const upper = ringPath(x1, x2, top, bow);
  const lower: string[] = [];
  for (let x = x2; x >= x1; x -= 20) lower.push(`${String(x)} ${ringY(x, bottom, bow).toFixed(1)}`);
  lower.push(`${String(x1)} ${ringY(x1, bottom, bow).toFixed(1)}`);
  return `${upper} L${lower.join(" L")} Z`;
}
