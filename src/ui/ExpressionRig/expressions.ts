// The shared ExpressionRig (Spec 04 design §6.16 and §7.6): the seven feelings the Hollow Hearth
// works with, plus a calm resting face, mapped to a few numbers that any code-drawn character can
// use. A tested table, so no feeling is ever shown by colour alone and every face is readable.

export const EMOTIONS = ['happy', 'sad', 'worried', 'excited', 'frustrated', 'surprised', 'lonely'] as const
export type Emotion = (typeof EMOTIONS)[number]
export type Expression = Emotion | 'calm'

export interface ExpressionParams {
  /** Eyebrow angle in degrees: positive lifts the inner ends (sad, worried), negative lowers them. */
  brow: number
  /** How high the eyebrows sit, in face radii (0 rests, positive is raised). */
  browLift: number
  /** Eyelid openness, 0.2 (heavy) to 1 (wide). */
  lid: number
  /** Mouth curve, -1 (turned down) to 1 (a big smile). */
  mouth: number
  /** How open the mouth is, 0 (closed) to 1. */
  mouthOpen: number
  /** Head tilt in degrees (positive leans right). */
  tilt: number
  /** Body lean in degrees: negative droops forward, positive lifts up and back. */
  lean: number
}

export const EXPRESSIONS: Readonly<Record<Expression, ExpressionParams>> = {
  calm: { brow: 0, browLift: 0, lid: 0.8, mouth: 0.25, mouthOpen: 0, tilt: 0, lean: 0 },
  happy: { brow: 0, browLift: 0.04, lid: 0.75, mouth: 0.9, mouthOpen: 0.2, tilt: 4, lean: 3 },
  sad: { brow: 16, browLift: 0.02, lid: 0.5, mouth: -0.7, mouthOpen: 0, tilt: -6, lean: -8 },
  worried: { brow: 20, browLift: 0.08, lid: 0.85, mouth: -0.35, mouthOpen: 0.1, tilt: -3, lean: -4 },
  excited: { brow: -4, browLift: 0.12, lid: 1, mouth: 1, mouthOpen: 0.7, tilt: 6, lean: 6 },
  frustrated: { brow: -18, browLift: -0.04, lid: 0.6, mouth: -0.45, mouthOpen: 0, tilt: 0, lean: -2 },
  surprised: { brow: 4, browLift: 0.16, lid: 1, mouth: 0, mouthOpen: 0.85, tilt: 0, lean: 4 },
  lonely: { brow: 12, browLift: 0, lid: 0.55, mouth: -0.4, mouthOpen: 0, tilt: -8, lean: -6 },
}

export function expressionFor(expression: Expression): ExpressionParams {
  return EXPRESSIONS[expression]
}

/** The path of a mouth of width `w` centred on (x, y), for the given curve and openness. */
export function mouthPath(x: number, y: number, w: number, curve: number, open: number): string {
  const half = w / 2
  const bend = curve * w * 0.45
  const left = `${String(x - half)} ${String(y)}`
  const right = `${String(x + half)} ${String(y)}`
  if (open <= 0.05) return `M${left} Q${String(x)} ${String(y + bend)} ${right}`
  const drop = Math.max(bend, 0) + open * w * 0.5
  return `M${left} Q${String(x)} ${String(y + bend)} ${right} Q${String(x)} ${String(y + drop)} ${left} Z`
}
