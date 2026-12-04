/** The largest each HUD block may be, in CSS px (REQ-R02-07). The RealmHud classes keep to them. */
export const HUD_MAX = {
  back: { width: 200, height: 44 },
  title: { width: 420, height: 40 },
  toolbar: { width: 400, height: 44 },
  lanterns: { width: 96, height: 32 },
  tray: { width: 720, height: 44 },
} as const

/** The share of the viewport the HUD can cover at most. */
export function chromeShare(viewport: { width: number; height: number }): number {
  const area = Object.values(HUD_MAX).reduce((sum, b) => sum + b.width * b.height, 0)
  return area / (viewport.width * viewport.height)
}
