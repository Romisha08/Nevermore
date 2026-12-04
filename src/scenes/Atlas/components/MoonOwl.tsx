import { COLOR_INK_BLACK, COLOR_LANTERN_AMBER, COLOR_MOON_PURPLE_LIGHT, COLOR_NIGHT_ELEVATED, COLOR_PARCHMENT_DARK } from '@core/tokens'

/**
 * A small, calm owl silhouette perched in the cradle of the crescent moon.
 * Drawn on the moon art's own 300 × 300 grid, so it lines up at every size:
 * its feet rest on the inner curve of the lower horn (about y 210), and it
 * sits against the moon's soft violet halo. Dark and elegant, never spooky:
 * its eyes are closed in sleepy arcs, its beak is a warm dot, and a faint
 * moonlit rim separates it from the night. Palette colours only; decorative.
 */
export function MoonOwl() {
  const body =
    'M160 128 Q168 136 178 137 Q188 136 196 128 Q203 142 202 156 Q208 172 204 190 Q198 208 178 210 Q158 208 152 190 Q148 172 154 156 Q153 142 160 128 Z'
  return (
    <svg data-frame="owl" viewBox="0 0 300 300" aria-hidden="true" className="absolute inset-0 h-full w-full">
      <path d="M172 207 L178 221 L184 207 Z" fill={COLOR_INK_BLACK} />
      <path d={body} fill={COLOR_INK_BLACK} stroke={COLOR_MOON_PURPLE_LIGHT} strokeOpacity={0.45} strokeWidth={1.6} />
      {/* Folded wings, a shade lighter than the body. */}
      <path d="M157 166 Q160 192 174 204" fill="none" stroke={COLOR_NIGHT_ELEVATED} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M199 166 Q196 192 182 204" fill="none" stroke={COLOR_NIGHT_ELEVATED} strokeWidth={2.4} strokeLinecap="round" />
      {/* Sleepy closed eyes and a small warm beak. */}
      <path d="M163 151 Q168.5 156 174 151 M182 151 Q187.5 156 193 151" fill="none" stroke={COLOR_PARCHMENT_DARK} strokeOpacity={0.75} strokeWidth={2} strokeLinecap="round" />
      <path d="M176 156 L178 162 L180 156 Z" fill={COLOR_LANTERN_AMBER} fillOpacity={0.7} />
      {/* Two tiny claws holding on to the moon. */}
      <path d="M169 209 v3 M174 210 v3 M182 210 v3 M187 209 v3" stroke={COLOR_PARCHMENT_DARK} strokeOpacity={0.6} strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  )
}
