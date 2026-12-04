/** A gothic pointed arch outline (for the atrium and the rooms), open at its base. */
export function archPath(x: number, base: number, w: number, h: number): string {
  const l = x - w / 2
  const r = x + w / 2
  const spring = base - h * 0.55
  return `M${String(l)} ${String(base)} V${String(spring)} Q${String(l)} ${String(base - h)} ${String(x)} ${String(base - h)} Q${String(r)} ${String(base - h)} ${String(r)} ${String(spring)} V${String(base)}`
}
