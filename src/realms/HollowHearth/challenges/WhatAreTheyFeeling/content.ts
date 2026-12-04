import type { ContentPool } from '@core/realm/contentPicker'
import type { Emotion } from '@ui/ExpressionRig'

import type { VillagerId } from '../../characters/cast'

// What Are They Feeling? (design §6.16): window-framed village moments. Each offers 3 or 4 feeling
// tokens and supports 1 to 3 of them, each with the villager's own short explanation. No moment
// involves fear, harm, bullying or family conflict. Unreviewed until an educator checks it (REQ-R19).

export interface FeelingScene {
  id: string
  villager: VillagerId
  /** A text description of the moment, read to screen readers. */
  description: string
  /** What each "look closer" spot shows. */
  looks: { face: string; body: string; situation: string }
  /** The face the villager makes (from the shared ExpressionRig). */
  expression: Emotion
  tokens: readonly Emotion[]
  /** The feelings this moment supports, with what the villager says. */
  plausible: Partial<Record<Emotion, string>>
  /** The token that leaves at hint step 3: offered, and not supported. */
  leastLikely: Emotion
}

export const FEELING_SCENES: ContentPool<FeelingScene> = {
  1: [
    {
      id: 'mabel-cake',
      villager: 'mabel',
      description: 'Mabel lifts a tall, golden cake out of the oven.',
      looks: { face: 'A big smile and bright eyes.', body: 'Arms lifted high, holding the cake.', situation: 'The cake rose up tall and golden.' },
      expression: 'happy',
      tokens: ['happy', 'sad', 'frustrated'],
      plausible: { happy: 'I feel happy! My cake rose up so tall.' },
      leastLikely: 'sad',
    },
    {
      id: 'ferris-rain',
      villager: 'ferris',
      description: 'Rain begins to fall on Ferris’s picnic blanket.',
      looks: { face: 'The corners of the mouth turn down.', body: 'Shoulders low, head tipped forward.', situation: 'Raindrops are falling on the picnic.' },
      expression: 'sad',
      tokens: ['sad', 'excited', 'happy'],
      plausible: { sad: 'I feel sad. We wanted a picnic in the sun.' },
      leastLikely: 'excited',
    },
    {
      id: 'hester-present',
      villager: 'hester',
      description: 'Dame Hester opens a little box and finds a music box.',
      looks: { face: 'Eyebrows high, and a round open mouth.', body: 'Hands lifted up near her face.', situation: 'A present she did not expect.' },
      expression: 'surprised',
      tokens: ['surprised', 'sad', 'frustrated'],
      plausible: { surprised: 'Oh! I am surprised. I didn’t expect a present!' },
      leastLikely: 'frustrated',
    },
    {
      id: 'tobias-knot',
      villager: 'tobias',
      description: 'Tobias tries to tie a knot on his lantern pole.',
      looks: { face: 'Eyebrows pulled down, lips pressed tight.', body: 'Tight hands tugging at the rope.', situation: 'The knot keeps slipping loose.' },
      expression: 'frustrated',
      tokens: ['frustrated', 'happy', 'surprised'],
      plausible: { frustrated: 'I feel frustrated. The knot keeps slipping!' },
      leastLikely: 'happy',
    },
    {
      id: 'wren-bridge',
      villager: 'wren',
      description: 'Wren stands at a little wobbly bridge over the stream.',
      looks: { face: 'Eyebrows lifted in the middle.', body: 'Arms hugged close, one foot back.', situation: 'The bridge sways a little in the breeze.' },
      expression: 'worried',
      tokens: ['worried', 'excited', 'happy'],
      plausible: { worried: 'I feel worried. The bridge looks wobbly.' },
      leastLikely: 'happy',
    },
    {
      id: 'ferris-fair',
      villager: 'ferris',
      description: 'Ferris reads a poster for tonight’s lantern fair.',
      looks: { face: 'Wide eyes and a big open smile.', body: 'Bouncing up on tiptoes.', situation: 'The lantern fair is tonight!' },
      expression: 'excited',
      tokens: ['excited', 'sad', 'worried'],
      plausible: { excited: 'I feel excited! The lantern fair is tonight!' },
      leastLikely: 'sad',
    },
  ],
  2: [
    {
      id: 'wren-kite',
      villager: 'wren',
      description: 'Wren stands by a fence holding a kite, watching others play.',
      looks: { face: 'Eyes looking down, a small frown.', body: 'Shoulders low, holding the kite close.', situation: 'The others are playing together over there.' },
      expression: 'lonely',
      tokens: ['lonely', 'happy', 'excited', 'frustrated'],
      plausible: { lonely: 'Maybe I feel lonely. They’re all playing and I’m watching.' },
      leastLikely: 'excited',
    },
    {
      id: 'tobias-bench',
      villager: 'tobias',
      description: 'Tobias sits alone on the bench, reading a letter.',
      looks: { face: 'A soft, quiet look and heavy eyes.', body: 'Leaning forward, elbows on his knees.', situation: 'A letter from friends who live far away.' },
      expression: 'lonely',
      tokens: ['lonely', 'surprised', 'excited', 'happy'],
      plausible: { lonely: 'I feel a bit lonely. My friends are far away.' },
      leastLikely: 'excited',
    },
    {
      id: 'hester-glasses',
      villager: 'hester',
      description: 'Dame Hester looks under cushions for her glasses.',
      looks: { face: 'Eyebrows up, eyes searching around.', body: 'Bending to look under every cushion.', situation: 'Her glasses are nowhere to be seen.' },
      expression: 'worried',
      tokens: ['worried', 'frustrated', 'happy', 'excited'],
      plausible: { worried: 'I feel worried. Where did I put my glasses?', frustrated: 'I feel a bit frustrated. I keep looking and looking.' },
      leastLikely: 'excited',
    },
    {
      id: 'ferris-sprout',
      villager: 'ferris',
      description: 'Ferris finds that a seed has sprouted overnight.',
      looks: { face: 'Eyebrows high and mouth wide open.', body: 'Leaning in close to the pot.', situation: 'A green sprout that was not there yesterday.' },
      expression: 'surprised',
      tokens: ['surprised', 'happy', 'sad', 'lonely'],
      plausible: { surprised: 'Oh! I’m surprised. It grew overnight!', happy: 'I feel happy. My little seed is growing!' },
      leastLikely: 'sad',
    },
    {
      id: 'mabel-oven',
      villager: 'mabel',
      description: 'Mabel pulls at the oven door, which is stuck again.',
      looks: { face: 'Eyebrows down, a tight little mouth.', body: 'Both hands pulling at the handle.', situation: 'The rolls are waiting inside the stuck oven.' },
      expression: 'frustrated',
      tokens: ['frustrated', 'excited', 'lonely', 'happy'],
      plausible: { frustrated: 'I feel frustrated. This oven door sticks every day.' },
      leastLikely: 'excited',
    },
    {
      id: 'wren-song',
      villager: 'wren',
      description: 'Wren holds a song sheet before singing for the village.',
      looks: { face: 'Eyebrows up, and a small, shy smile.', body: 'Holding the song sheet tightly.', situation: 'Everyone is gathering in the square to listen.' },
      expression: 'worried',
      tokens: ['worried', 'excited', 'sad', 'lonely'],
      plausible: { worried: 'I feel a little worried. Everyone will be listening.', excited: 'I feel excited too. I love this song!' },
      leastLikely: 'sad',
    },
  ],
  3: [
    {
      id: 'ferris-goodbye',
      villager: 'ferris',
      description: 'Ferris waves goodbye as a friend moves to the next village.',
      looks: { face: 'A small wobbly smile, eyes a little shiny.', body: 'One hand waving, the other hand still.', situation: 'A cart rolling away down the lane.' },
      expression: 'sad',
      tokens: ['sad', 'happy', 'lonely', 'frustrated'],
      plausible: { sad: 'I feel sad. I will miss my friend.', lonely: 'I might feel lonely without her nearby.', happy: 'I feel happy we can still send letters.' },
      leastLikely: 'frustrated',
    },
    {
      id: 'mabel-dawn',
      villager: 'mabel',
      description: 'At dawn, Mabel looks at trays of rolls for the fair.',
      looks: { face: 'Sleepy eyes and a gentle smile.', body: 'Hands on her hips, standing tall.', situation: 'Trays and trays of rolls, all ready.' },
      expression: 'happy',
      tokens: ['happy', 'excited', 'lonely', 'sad'],
      plausible: { happy: 'I feel happy. Look at all these rolls!', excited: 'I feel excited for the fair to start!' },
      leastLikely: 'lonely',
    },
    {
      id: 'hester-quiet',
      villager: 'hester',
      description: 'Dame Hester waves as her guests walk home at night.',
      looks: { face: 'A soft smile, and eyebrows lifted a little.', body: 'Standing in her doorway, one hand waving.', situation: 'The house behind her is very quiet now.' },
      expression: 'lonely',
      tokens: ['lonely', 'happy', 'sad', 'excited'],
      plausible: { lonely: 'The house feels quiet now. I feel a bit lonely.', happy: 'I feel happy. We had a lovely evening.' },
      leastLikely: 'excited',
    },
    {
      id: 'wren-swing',
      villager: 'wren',
      description: 'Wren waits beside the swing for a turn.',
      looks: { face: 'Lips pressed together, eyes on the swing.', body: 'Tapping one foot, arms folded.', situation: 'Two friends are swinging, and the swing is next.' },
      expression: 'frustrated',
      tokens: ['frustrated', 'worried', 'excited', 'surprised'],
      plausible: { frustrated: 'I feel frustrated. Waiting is hard.', excited: 'I feel excited. My turn is coming soon!' },
      leastLikely: 'surprised',
    },
    {
      id: 'tobias-windy',
      villager: 'tobias',
      description: 'On a windy night, Tobias finds a lantern that has gone out.',
      looks: { face: 'Eyebrows lifted, looking up at the lantern.', body: 'Reaching up with his lantern pole.', situation: 'The wind is blowing hard down the street.' },
      expression: 'worried',
      tokens: ['worried', 'frustrated', 'surprised', 'happy'],
      plausible: {
        worried: 'I feel worried. Someone might not see the path.',
        frustrated: 'I feel frustrated. The wind keeps blowing it out.',
        surprised: 'Oh! It was glowing a moment ago.',
      },
      leastLikely: 'happy',
    },
    {
      id: 'ferris-castle',
      villager: 'ferris',
      description: 'A wave washes away Ferris’s sandcastle, and a friend runs over.',
      looks: { face: 'Eyebrows up, a half smile starting.', body: 'Kneeling by the wet sand.', situation: 'A friend is bringing a bucket to help.' },
      expression: 'surprised',
      tokens: ['sad', 'happy', 'surprised', 'lonely'],
      plausible: { sad: 'I feel sad. My castle washed away.', happy: 'I feel happy too. My friend will help me build.', surprised: 'Oh! That wave surprised me.' },
      leastLikely: 'lonely',
    },
  ],
}
