import type { ContentPool } from '@core/realm/contentPicker'

// The Broken Storybook's stories (design §6.6). Each page is composed from
// the shared picture library on a small backdrop, and has a one-line text
// description. Content is unreviewed until an educator checks it (REQ-R19).

export type Backdrop = 'day' | 'night' | 'room' | 'garden' | 'snow'

/** One picture on a page: [library name, x, y, scale] on a 96×72 page. */
export type PagePart = readonly [string, number, number, number]

export interface StoryPage {
  id: string
  caption: string
  backdrop: Backdrop
  parts: readonly PagePart[]
}

export interface Story {
  id: string
  title: string
  /** In the authored order. */
  pages: readonly StoryPage[]
  /** Other orders the story also accepts (page ids). The authored order is always accepted. */
  alsoAccepts?: readonly (readonly string[])[]
}

const one = (name: string, s = 1): PagePart[] => [[name, 48, 40, s]]
const page = (id: string, caption: string, backdrop: Backdrop, parts: PagePart[]): StoryPage => ({ id, caption, backdrop, parts })

export const STORIES: ContentPool<Story> = {
  // Three pages, clearly cause and effect.
  1: [
    { id: 'seed', title: 'The little seed', pages: [page('seed-1', 'A seed in the soil', 'garden', one('seed')), page('seed-2', 'A little sprout grows', 'garden', one('sprout')), page('seed-3', 'A flower opens', 'garden', one('flower'))] },
    { id: 'egg', title: 'The egg', pages: [page('egg-1', 'An egg in a nest', 'day', one('egg')), page('egg-2', 'Crack! Something wiggles', 'day', one('eggCrack')), page('egg-3', 'A chick says hello', 'day', [['nest', 48, 48, 0.9], ['chick', 48, 30, 0.7]])] },
    { id: 'night', title: 'Night comes', pages: [page('night-1', 'The sun goes down', 'day', [['sun', 26, 44, 0.6], ['house', 62, 40, 0.8]]), page('night-2', 'The stars come out', 'night', [['star', 24, 22, 0.45], ['star', 74, 18, 0.35], ['house', 62, 44, 0.8]]), page('night-3', 'The moon is high', 'night', [['moon', 26, 22, 0.6], ['star', 76, 16, 0.35], ['houseLit', 62, 44, 0.8]])] },
    { id: 'snow', title: 'Snow day', pages: [page('snow-1', 'Snow is falling', 'snow', one('snow')), page('snow-2', 'Rolling a big snowball', 'snow', one('snowball')), page('snow-3', 'A snowman smiles', 'snow', one('snowman'))] },
    { id: 'butterfly', title: 'The caterpillar', pages: [page('bfly-1', 'A hungry caterpillar', 'garden', one('caterpillar')), page('bfly-2', 'A cosy cocoon', 'garden', one('cocoon')), page('bfly-3', 'A butterfly flies', 'day', one('butterfly'))] },
    { id: 'kite', title: 'The kite', pages: [page('kite-1', 'A kite on the grass', 'garden', [['kite', 48, 50, 0.6]]), page('kite-2', 'The wind starts to blow', 'day', [['cloud', 30, 22, 0.6], ['kite', 64, 40, 0.6]]), page('kite-3', 'The kite flies high', 'day', [['sun', 22, 20, 0.5], ['kite', 66, 22, 0.6]])] },
  ],
  // Four pages.
  2: [
    { id: 'treasure', title: 'The treasure', pages: [page('tr-1', 'A key under the rug', 'room', one('key', 0.8)), page('tr-2', 'The key opens a door', 'room', [['door', 40, 40, 0.9], ['key', 70, 46, 0.4]]), page('tr-3', 'A treasure chest!', 'room', one('chest')), page('tr-4', 'A big happy smile', 'room', one('smile'))] },
    { id: 'puppy', title: 'The muddy puppy', pages: [page('pup-1', 'A muddy puppy', 'garden', [['puddle', 48, 52, 0.9], ['dog', 48, 34, 0.7]]), page('pup-2', 'Into the bath', 'room', [['dog', 48, 28, 0.6], ['bath', 48, 44, 0.9]]), page('pup-3', 'Drying off with a towel', 'room', [['towel', 34, 38, 0.8], ['dog', 66, 42, 0.6]]), page('pup-4', 'A clean, happy puppy', 'room', [['dog', 40, 40, 0.8], ['smile', 74, 22, 0.4]])] },
    { id: 'boat', title: 'The paper boat', pages: [page('boat-1', 'Making a paper boat', 'room', one('boat', 0.7)), page('boat-2', 'Into the pond it goes', 'garden', [['pond', 48, 50, 1], ['boat', 40, 38, 0.5]]), page('boat-3', 'Floating far away', 'garden', [['pond', 48, 50, 1], ['boat', 74, 40, 0.3]]), page('boat-4', 'A duck finds the boat', 'garden', [['pond', 48, 50, 1], ['duck', 34, 38, 0.5], ['boat', 66, 40, 0.35]])] },
    { id: 'apple', title: 'The apple tree', pages: [page('ap-1', 'A tree in spring', 'garden', one('tree')), page('ap-2', 'A little apple grows', 'garden', [['tree', 48, 38, 1], ['apple', 60, 30, 0.25]]), page('ap-3', 'The apple is big and red', 'garden', one('apple', 0.9)), page('ap-4', 'A basket of apples', 'garden', one('basket'))] },
    { id: 'hat', title: 'The windy hat', pages: [page('hat-1', 'The wind takes the hat', 'day', [['cloud', 28, 24, 0.6], ['hat', 66, 32, 0.5]]), page('hat-2', 'The hat lands in a tree', 'garden', [['tree', 48, 40, 1], ['hat', 54, 22, 0.35]]), page('hat-3', 'The cat climbs up', 'garden', [['tree', 40, 40, 1], ['cat', 66, 44, 0.5]]), page('hat-4', 'The hat is back!', 'garden', [['cat', 48, 44, 0.7], ['hat', 48, 18, 0.45]])] },
    { id: 'market', title: 'Market day', pages: [page('mk-1', 'Reading the shopping list', 'room', one('book', 0.8)), page('mk-2', 'At the busy market', 'day', one('market')), page('mk-3', 'Apples in the basket', 'day', one('basket')), page('mk-4', 'Home for lunch', 'day', one('houseLit'))] },
  ],
  // Four pages with a less obvious order.
  3: [
    { id: 'bake', title: 'Baking a cake', pages: [page('bake-1', 'Mix it in a bowl', 'room', one('bowl')), page('bake-2', 'Bake it in the oven', 'room', one('oven')), page('bake-3', 'Let the cake cool', 'room', [['cake', 48, 40, 0.8], ['cloud', 76, 18, 0.35]]), page('bake-4', 'Time to eat!', 'room', [['cake', 36, 42, 0.7], ['smile', 72, 26, 0.45]])] },
    { id: 'rain', title: 'After the rain', pages: [page('rain-1', 'Grey clouds gather', 'day', one('cloud')), page('rain-2', 'Pitter-patter rain', 'day', one('rain')), page('rain-3', 'A big puddle', 'garden', one('puddle')), page('rain-4', 'A rainbow appears', 'day', [['rainbow', 48, 40, 1], ['sun', 82, 16, 0.35]])] },
    {
      id: 'bedtime',
      title: 'Bedtime',
      pages: [page('bed-1', 'A warm bubble bath', 'room', one('bath')), page('bed-2', 'Cosy pyjamas on', 'room', one('pyjamas')), page('bed-3', 'A bedtime story', 'room', one('book')), page('bed-4', 'Sleepy time', 'night', [['bed', 44, 44, 0.9], ['moon', 80, 16, 0.35]])],
      // Pyjamas before the bath reads fine too.
      alsoAccepts: [['bed-2', 'bed-1', 'bed-3', 'bed-4']],
    },
    { id: 'garden', title: 'The carrot', pages: [page('gd-1', 'Dig a little hole', 'garden', one('spade')), page('gd-2', 'Plant a seed', 'garden', one('seed')), page('gd-3', 'Water it every day', 'garden', [['wateringCan', 34, 36, 0.7], ['sprout', 70, 44, 0.6]]), page('gd-4', 'Pull up a carrot!', 'garden', one('carrot'))] },
    { id: 'house', title: 'A new house', pages: [page('hs-1', 'A pile of bricks', 'day', one('bricks')), page('hs-2', 'The walls go up', 'day', one('walls')), page('hs-3', 'A roof on top', 'day', one('house')), page('hs-4', 'Lights in the windows', 'night', [['houseLit', 48, 42, 1], ['moon', 82, 14, 0.3]])] },
    { id: 'dragon', title: 'The dragon egg', pages: [page('dr-1', 'A big spotted egg', 'day', one('egg')), page('dr-2', 'Crack, crack!', 'day', one('eggCrack')), page('dr-3', 'A baby dragon', 'day', one('dragon', 0.8)), page('dr-4', 'Its very first flight', 'day', [['cloud', 26, 46, 0.5], ['dragon', 62, 26, 0.55]])] },
  ],
}
