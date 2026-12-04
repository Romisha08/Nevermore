import type { ContentPool } from '@core/realm/contentPicker'

// Words Come Alive (design §6.5). Each round is one sleepy word and the
// pictures on the desk. Eighteen words, each with its own way of waking.
// Content is unreviewed until an educator checks it (REQ-R19).

/** How a woken picture moves: each uses an existing realm keyframe. */
export type AliveKind = 'shine' | 'float' | 'glow' | 'sway' | 'swim' | 'hop' | 'open'

export interface WordRound {
  id: string
  /** Capital letters, shown as real text. */
  word: string
  /** The picture that the word names. */
  picture: string
  /** Every picture on the desk, the right one included. */
  options: readonly string[]
  alive: AliveKind
  /** The caption when it wakes, for example "STAR! It's shining!" */
  line: string
}

const r = (word: string, options: string, alive: AliveKind, line: string): WordRound => ({
  id: word.toLowerCase(),
  word,
  picture: word.toLowerCase(),
  options: options.split(' '),
  alive,
  line: `${word}! ${line}`,
})

export const WORD_ROUNDS: ContentPool<WordRound> = {
  // Four-letter words, three very different pictures.
  1: [
    r('STAR', 'star boat tree', 'shine', 'It’s shining!'),
    r('BOAT', 'moon boat cake', 'float', 'It’s floating!'),
    r('MOON', 'fish tree moon', 'glow', 'It’s glowing!'),
    r('TREE', 'tree star boat', 'sway', 'It’s swaying in the breeze!'),
    r('FISH', 'cake fish moon', 'swim', 'It’s swimming!'),
    r('CAKE', 'star fish cake', 'shine', 'The candle is lit!'),
  ],
  // Four animals at once, four- and five-letter words.
  2: [
    r('FROG', 'frog swan horse sheep', 'hop', 'Hop, hop!'),
    r('SWAN', 'mouse swan snail frog', 'float', 'It’s gliding!'),
    r('HORSE', 'sheep frog horse mouse', 'hop', 'It’s trotting!'),
    r('SHEEP', 'horse sheep snail swan', 'sway', 'It’s waking up!'),
    r('MOUSE', 'snail sheep frog mouse', 'hop', 'It’s scurrying!'),
    r('SNAIL', 'snail mouse swan horse', 'sway', 'It’s sliding along!'),
  ],
  // Five pictures, with close neighbours.
  3: [
    r('FLOWER', 'garden flower tree apple star', 'open', 'It’s opening!'),
    r('CASTLE', 'house market castle bridge candle', 'glow', 'Its windows are glowing!'),
    r('DRAGON', 'frog snail swan dragon castle', 'float', 'It’s flying!'),
    r('MARKET', 'castle house basket market garden', 'sway', 'Everyone is busy!'),
    r('BRIDGE', 'boat bridge castle market house', 'glow', 'Its lanterns light up!'),
    r('CANDLE', 'cake castle candle star moon', 'shine', 'Its flame is dancing!'),
  ],
}

/** The realm keyframe class for each way of waking. */
export const ALIVE_CLASS: Record<AliveKind, string> = {
  shine: 'animate-realm-glint',
  float: 'animate-realm-bob-slow',
  glow: 'animate-realm-glint',
  sway: 'animate-realm-sway',
  swim: 'animate-realm-leaf-drift',
  hop: 'animate-realm-bob',
  open: 'animate-realm-plant-sway',
}
