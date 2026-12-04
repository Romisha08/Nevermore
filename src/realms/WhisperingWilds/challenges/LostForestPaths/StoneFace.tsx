import { Glyph } from '../../components/glyphs'
import { WILDS_INK } from '../../content/palette'
import type { Clue, Shape, Token } from './rules'

const OUTLINE: Record<Shape, string> = {
  round: 'M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40z',
  triangle: 'M24 4 44 42H4z',
  square: 'M6 6h36v36H6z',
  drop: 'M24 3c11 14 17 22 17 29a17 17 0 0 1-34 0c0-7 6-15 17-29z',
}

const SCALE = { small: 0.72, medium: 0.88, large: 1 } as const

export interface StoneFaceProps {
  token: Token
  /** A fitted stone glows icy cyan. */
  settled?: boolean
}

/**
 * A moonlit carved stone: a darker side for depth, a steel-blue face with a
 * pale highlight, and its glowing mark, sized by `token.size`. Decorative.
 */
export function StoneFace({ token, settled = false }: StoneFaceProps) {
  const scale = SCALE[token.size]
  const outline = OUTLINE[token.shape]
  return (
    <svg aria-hidden="true" data-stone={`${token.size}-${token.shape}-${token.mark}`} viewBox="-2 -2 52 54" width={46 * scale} height={46 * scale}>
      {settled ? <circle cx="24" cy="26" r="26" fill={WILDS_INK.cyan} opacity="0.22" /> : null}
      <path d={outline} transform="translate(0 4)" fill={WILDS_INK.midnight} />
      <path d={outline} fill={WILDS_INK.steel} stroke={settled ? WILDS_INK.cyan : WILDS_INK.mistLight} strokeWidth={settled ? 3 : 1.6} />
      <path d={outline} fill={WILDS_INK.nightBlue} opacity="0.45" transform="translate(4 4) scale(0.84)" />
      <path d="M12 14 Q20 8 30 10" fill="none" stroke={WILDS_INK.ghost} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      <MarkInset mark={token.mark} />
    </svg>
  )
}

/** The mark, centred in the stone (an inner svg, so the glyph keeps its own box). */
function MarkInset({ mark }: { mark: Token['mark'] }) {
  return (
    <svg x="12" y="12" width="24" height="24" viewBox="0 0 24 24" overflow="visible">
      <Glyph name={mark} size={24} colour={WILDS_INK.cyan} />
    </svg>
  )
}

/** What an empty gap shows: a dark socket, or the clue it carries (footprints, an outline). */
export function GapFace({ clue }: { clue?: Clue }) {
  return (
    <svg aria-hidden="true" data-gap="" viewBox="0 0 48 48" width={44} height={44}>
      {clue && 'outline' in clue ? (
        <path d={OUTLINE[clue.outline]} fill={WILDS_INK.midnight} stroke={WILDS_INK.cyan} strokeOpacity="0.7" strokeWidth="2" strokeDasharray="4 3" />
      ) : (
        <ellipse cx="24" cy="26" rx="18" ry="14" fill={WILDS_INK.midnight} stroke={WILDS_INK.cyan} strokeOpacity="0.7" strokeWidth="2" strokeDasharray="4 3" />
      )}
      {clue && 'footprint' in clue ? (
        <svg x="12" y="12" width="24" height="24" viewBox="0 0 24 24">
          <Glyph name={clue.footprint} size={24} colour={WILDS_INK.mistLight} />
        </svg>
      ) : null}
    </svg>
  )
}
