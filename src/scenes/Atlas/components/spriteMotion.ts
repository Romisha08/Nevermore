import type { SpriteMotion, SpritePlacement } from '../atlasLayout'

/** The keyframe class for each sprite motion (design §8.2). */
export const SPRITE_MOTION_CLASS: Record<SpriteMotion, string> = {
  float: 'animate-float',
  'gear-turn': 'animate-gear-turn',
  'steam-rise': 'animate-steam-rise',
  sway: 'animate-sway',
  drift: 'animate-drift',
  'ship-bob': 'animate-ship-bob',
  'glow-pulse': 'animate-glow-pulse',
}

/** Lite mode hides rising steam and smoke and the floating pages (design §8.5). */
export function hiddenInLite(sprite: SpritePlacement): boolean {
  return sprite.motion === 'steam-rise' || sprite.kind === 'page'
}
