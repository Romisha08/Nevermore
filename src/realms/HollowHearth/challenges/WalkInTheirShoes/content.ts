import type { ContentPool } from "@core/realm/contentPicker";
import type { Expression } from "@ui/ExpressionRig";

import type { VillagerId } from "../../characters/cast";

// Walk in Their Shoes (design §6.17): one small moment, seen from two sides, then a kind way to
// help. Every thought is welcome, and every response is kind; nothing is judged. Situations: being
// left out of a game, an accidental break, two children wanting the same thing, feeling nervous
// about something new. No fear, harm, bullying or family conflict. Unreviewed (REQ-R19).

export interface Thought {
  /** The face this thought goes with ("calm" for a steady, untroubled thought). */
  feeling: Expression;
  text: string;
}

export interface Side {
  villager: VillagerId;
  /** What this person sees and wants. */
  sees: string;
  /** Tier 1 offers two thoughts, tiers 2 and 3 offer three. All of them are welcome. */
  thoughts: readonly Thought[];
}

export interface KindResponse {
  id: string;
  text: string;
  /** The short warm scene that follows. */
  outcome: string;
}

export interface ShoesSituation {
  id: string;
  /** Three small pictures, described in words. */
  strip: readonly [string, string, string];
  a: Side;
  b: Side;
  responses: readonly [KindResponse, KindResponse, KindResponse];
}

const T = (feeling: Expression, text: string): Thought => ({ feeling, text });
const R = (id: string, text: string, outcome: string): KindResponse => ({
  id,
  text,
  outcome,
});

export const SHOES_SITUATIONS: ContentPool<ShoesSituation> = {
  1: [
    {
      id: "last-kite",
      strip: [
        "One kite is left on the hook.",
        "Ferris and Wren both reach for it.",
        "They both hold the string.",
      ],
      a: {
        villager: "ferris",
        sees: "I really want to fly the kite today.",
        thoughts: [
          T("excited", "I can’t wait to fly it!"),
          T("frustrated", "I reached for it first."),
        ],
      },
      b: {
        villager: "wren",
        sees: "I have been waiting all morning for a turn.",
        thoughts: [
          T("sad", "I might not get a turn."),
          T("worried", "Will Ferris let me try?"),
        ],
      },
      responses: [
        R(
          "play-together",
          "Fly the kite together",
          "They hold the string together and laugh.",
        ),
        R(
          "take-turns",
          "Take turns",
          "Ferris flies it first, then Wren. Both smile.",
        ),
        R(
          "ask-wren",
          "Ask Wren what she would like",
          "Wren says she would love a turn. Ferris shares.",
        ),
      ],
    },
    {
      id: "left-out-tag",
      strip: [
        "Children play a game of tag.",
        "Wren watches from the fence.",
        "Nobody has asked Wren to play.",
      ],
      a: {
        villager: "wren",
        sees: "I want to play, but I don’t know how to ask.",
        thoughts: [
          T("lonely", "I wish someone would ask me."),
          T("worried", "What if I don’t know the rules?"),
        ],
      },
      b: {
        villager: "ferris",
        sees: "We are running so much, I didn’t notice Wren.",
        thoughts: [
          T("excited", "This game is so much fun!"),
          T("surprised", "Oh! Wren is standing there."),
        ],
      },
      responses: [
        R(
          "invite",
          "Invite Wren to play",
          "Ferris waves Wren over. Now they play together.",
        ),
        R(
          "explain",
          "Explain the rules",
          "Ferris shows Wren the rules. Wren joins in.",
        ),
        R(
          "new-game",
          "Choose a game together",
          "They pick a new game that both enjoy.",
        ),
      ],
    },
    {
      id: "cracked-cup",
      strip: [
        "Ferris carries Mabel’s teacups.",
        "One cup slips and cracks.",
        "Mabel comes to see.",
      ],
      a: {
        villager: "ferris",
        sees: "It slipped. I didn’t mean it to.",
        thoughts: [
          T("worried", "Will Mabel be upset with me?"),
          T("sad", "I liked that little cup."),
        ],
      },
      b: {
        villager: "mabel",
        sees: "My favourite cup has a crack in it.",
        thoughts: [
          T("sad", "That was my favourite cup."),
          T("surprised", "Oh! I heard a clink."),
        ],
      },
      responses: [
        R(
          "sorry-help",
          "Say sorry and help fix it",
          "They mend the cup with care, side by side.",
        ),
        R(
          "listen",
          "Listen to how Mabel feels",
          "Mabel says it’s okay. Accidents happen.",
        ),
        R(
          "new-use",
          "Find a new use for the cup",
          "The cracked cup becomes a flower pot.",
        ),
      ],
    },
    {
      id: "new-bread",
      strip: [
        "Mabel shows Wren how to knead bread.",
        "Wren has never baked before.",
        "Wren’s hands are covered in dough.",
      ],
      a: {
        villager: "wren",
        sees: "I want to try, but it looks tricky.",
        thoughts: [
          T("worried", "What if it doesn’t turn out?"),
          T("excited", "I get to bake today!"),
        ],
      },
      b: {
        villager: "mabel",
        sees: "I remember my first loaf. It was lumpy.",
        thoughts: [
          T("happy", "I love sharing baking."),
          T("worried", "I hope Wren feels okay."),
        ],
      },
      responses: [
        R(
          "show-me",
          "Show Wren slowly",
          "Mabel kneads slowly. Wren copies, and smiles.",
        ),
        R(
          "cheer",
          "Cheer Wren on",
          "Mabel says, “You’re doing it!” Wren beams.",
        ),
        R(
          "together",
          "Knead it together",
          "Four hands make one big, soft loaf.",
        ),
      ],
    },
    {
      id: "one-swing",
      strip: [
        "There is one swing in the garden.",
        "Tobias and Ferris arrive at once.",
        "They both look at the swing.",
      ],
      a: {
        villager: "tobias",
        sees: "I wanted a little rest on the swing.",
        thoughts: [
          T("happy", "What a lovely evening."),
          T("surprised", "Oh, Ferris is here too!"),
        ],
      },
      b: {
        villager: "ferris",
        sees: "I love swinging really high.",
        thoughts: [
          T("excited", "I want to swing high!"),
          T("frustrated", "I hope I don’t have to wait."),
        ],
      },
      responses: [
        R(
          "turns",
          "Take turns on the swing",
          "Ferris swings first, then Tobias rests.",
        ),
        R(
          "push",
          "Tobias gives a push",
          "Tobias pushes, and Ferris swings up high.",
        ),
        R(
          "talk",
          "Talk about who goes first",
          "They agree, and both feel happy.",
        ),
      ],
    },
    {
      id: "first-lamp",
      strip: [
        "Tobias asks Wren to light a lamp.",
        "Wren holds the long lantern pole.",
        "The lamp is very high up.",
      ],
      a: {
        villager: "wren",
        sees: "The lamp is so high. I have never done this.",
        thoughts: [
          T("worried", "What if I can’t reach?"),
          T("excited", "I get to light a real lamp!"),
        ],
      },
      b: {
        villager: "tobias",
        sees: "I think Wren can do this with a little help.",
        thoughts: [
          T("happy", "I’m glad Wren wants to try."),
          T("calm", "There’s no rush at all."),
        ],
      },
      responses: [
        R(
          "steady",
          "Hold the pole together",
          "Together they lift it. The lamp glows!",
        ),
        R(
          "encourage",
          "Say “Take your time”",
          "Wren breathes slowly, and lights the lamp.",
        ),
        R(
          "practice",
          "Practise on a low lamp first",
          "Wren lights a low lamp, then a high one.",
        ),
      ],
    },
  ],
  2: [
    {
      id: "spilled-paint",
      strip: [
        "Wren paints a picture for Hester.",
        "Ferris bumps the table.",
        "Paint splashes across the picture.",
      ],
      a: {
        villager: "wren",
        sees: "I worked on this picture all afternoon.",
        thoughts: [
          T("sad", "My picture has a big splash."),
          T("frustrated", "I was nearly done."),
          T("surprised", "Oh! The table wobbled."),
        ],
      },
      b: {
        villager: "ferris",
        sees: "I bumped the table by accident.",
        thoughts: [
          T("worried", "Is Wren upset with me?"),
          T("sad", "I didn’t want to spoil it."),
          T("surprised", "I didn’t see the table!"),
        ],
      },
      responses: [
        R(
          "sorry-help",
          "Say sorry and help fix it",
          "They turn the splash into a sunset.",
        ),
        R(
          "listen",
          "Listen to Wren first",
          "Wren says how she feels. Ferris nods.",
        ),
        R(
          "paint-new",
          "Paint a new one together",
          "Two friends paint one bright new picture.",
        ),
      ],
    },
    {
      id: "shy-newcomer",
      strip: [
        "A new child arrives in the village.",
        "Mabel’s bakery is full of chatter.",
        "The new child stands by the door.",
      ],
      a: {
        villager: "mabel",
        sees: "The bakery is busy, and there is someone new.",
        thoughts: [
          T("happy", "I love meeting new faces."),
          T("worried", "I hope they feel welcome."),
          T("excited", "Maybe they will like my rolls!"),
        ],
      },
      b: {
        villager: "wren",
        sees: "I remember being new here once.",
        thoughts: [
          T("lonely", "Being new can feel lonely."),
          T("worried", "Will they find a friend?"),
          T("happy", "Maybe I could be their friend."),
        ],
      },
      responses: [
        R(
          "welcome",
          "Say hello and welcome",
          "The new child smiles and waves back.",
        ),
        R(
          "invite",
          "Invite them to sit with you",
          "They share a table and a warm roll.",
        ),
        R(
          "show-around",
          "Show them the village",
          "Wren shows them the fountain and the lamps.",
        ),
      ],
    },
    {
      id: "tall-tower",
      strip: [
        "Ferris builds a tall block tower.",
        "Wren adds another block.",
        "The tower tumbles down.",
      ],
      a: {
        villager: "ferris",
        sees: "I built it so tall, all by myself.",
        thoughts: [
          T("frustrated", "My tower fell down!"),
          T("surprised", "Whoa, that was fast."),
          T("sad", "It was the tallest ever."),
        ],
      },
      b: {
        villager: "wren",
        sees: "I only wanted to help make it taller.",
        thoughts: [
          T("worried", "Is Ferris upset with me?"),
          T("sad", "I wanted to help, not tumble it."),
          T("surprised", "Oh! It wobbled so much."),
        ],
      },
      responses: [
        R(
          "build-together",
          "Build a new tower together",
          "Their new tower is even taller.",
        ),
        R(
          "ask-first",
          "Ask before adding a block",
          "Wren asks. Ferris says, “Yes, please!”",
        ),
        R(
          "sorry",
          "Say sorry and listen",
          "Ferris feels better. They start again.",
        ),
      ],
    },
    {
      id: "lost-glove",
      strip: [
        "Dame Hester drops a glove in the lane.",
        "Ferris finds it and runs off to play.",
        "Hester looks for her glove.",
      ],
      a: {
        villager: "hester",
        sees: "My hand is cold, and my glove is gone.",
        thoughts: [
          T("worried", "Where could my glove be?"),
          T("sad", "It was a gift from a friend."),
          T("frustrated", "I keep looking and looking."),
        ],
      },
      b: {
        villager: "ferris",
        sees: "I found a glove! I wonder whose it is.",
        thoughts: [
          T("excited", "I found something special!"),
          T("surprised", "Is this Dame Hester’s glove?"),
          T("happy", "Maybe I can help someone."),
        ],
      },
      responses: [
        R(
          "return",
          "Give the glove back",
          "Hester smiles. “Thank you, Ferris!”",
        ),
        R(
          "ask-around",
          "Ask who lost a glove",
          "Everyone helps find who owns it.",
        ),
        R(
          "walk-together",
          "Walk with Hester to look",
          "They find it together and share a laugh.",
        ),
      ],
    },
    {
      id: "muddy-boots",
      strip: [
        "Tobias mops the mansion steps.",
        "Ferris runs up in muddy boots.",
        "Muddy prints cover the clean steps.",
      ],
      a: {
        villager: "tobias",
        sees: "I just made these steps shiny and clean.",
        thoughts: [
          T("frustrated", "I just cleaned these steps."),
          T("surprised", "Oh! Look at those footprints."),
          T("calm", "Mud can be mopped again."),
        ],
      },
      b: {
        villager: "ferris",
        sees: "I ran so fast, I forgot my boots.",
        thoughts: [
          T("worried", "Oh no, I made a mess."),
          T("sad", "I didn’t mean to."),
          T("excited", "I had big news to share!"),
        ],
      },
      responses: [
        R(
          "help-mop",
          "Help mop the steps",
          "They mop together, and the steps shine.",
        ),
        R("sorry", "Say sorry", "Tobias smiles. “Thank you for saying sorry.”"),
        R(
          "boots-off",
          "Take boots off at the door",
          "Ferris leaves his boots by the mat.",
        ),
      ],
    },
    {
      id: "first-song",
      strip: [
        "Wren is asked to sing in the square.",
        "A crowd gathers to listen.",
        "Wren holds the song sheet tightly.",
      ],
      a: {
        villager: "wren",
        sees: "So many people are looking at me.",
        thoughts: [
          T("worried", "What if my voice shakes?"),
          T("excited", "I love this song!"),
          T("surprised", "So many people came!"),
        ],
      },
      b: {
        villager: "mabel",
        sees: "Wren has such a lovely voice.",
        thoughts: [
          T("happy", "I can’t wait to hear Wren."),
          T("worried", "I hope Wren feels brave."),
          T("excited", "This will be wonderful!"),
        ],
      },
      responses: [
        R(
          "sing-along",
          "Sing along softly",
          "Mabel hums along. Wren’s voice grows strong.",
        ),
        R(
          "smile",
          "Smile and give a thumbs up",
          "Wren sees the smile and starts to sing.",
        ),
        R(
          "practice",
          "Practise together first",
          "They practise once, and Wren feels ready.",
        ),
      ],
    },
  ],
  3: [
    {
      id: "quiet-friend",
      strip: [
        "Ferris tells a long, exciting story.",
        "Wren tries to speak, but stops.",
        "Ferris keeps on talking.",
      ],
      a: {
        villager: "ferris",
        sees: "I have a wonderful story to tell!",
        thoughts: [
          T("excited", "This story is so exciting!"),
          T("happy", "I love telling stories."),
          T("surprised", "Did Wren want to say something?"),
        ],
      },
      b: {
        villager: "wren",
        sees: "I have a story too, but it’s hard to start.",
        thoughts: [
          T("lonely", "I feel like nobody hears me."),
          T("frustrated", "I keep trying to speak."),
          T("worried", "Maybe my story isn’t interesting."),
        ],
      },
      responses: [
        R(
          "pause",
          "Pause and ask Wren",
          "Ferris asks. Wren tells a wonderful story.",
        ),
        R(
          "listen",
          "Take turns telling stories",
          "They swap stories, one each, then laugh.",
        ),
        R(
          "notice",
          "Notice Wren’s face",
          "Ferris sees Wren’s face and stops to listen.",
        ),
      ],
    },
    {
      id: "surprise-party",
      strip: [
        "Friends plan a surprise for Hester.",
        "Hester sees them whispering.",
        "Hester walks away quietly.",
      ],
      a: {
        villager: "hester",
        sees: "Everyone is whispering, and nobody tells me why.",
        thoughts: [
          T("lonely", "I feel left outside the secret."),
          T("worried", "Have I done something odd?"),
          T("sad", "I wish I could join in."),
        ],
      },
      b: {
        villager: "mabel",
        sees: "We want Hester’s surprise to be perfect.",
        thoughts: [
          T("excited", "Hester will love the surprise!"),
          T("worried", "Did Hester see us whispering?"),
          T("happy", "Planning this is so much fun."),
        ],
      },
      responses: [
        R(
          "reassure",
          "Tell Hester something nice is coming",
          "Hester smiles. “I can’t wait!”",
        ),
        R(
          "include",
          "Ask Hester to help with another task",
          "Hester helps hang lanterns, happy to belong.",
        ),
        R(
          "listen",
          "Listen to how Hester feels",
          "Mabel listens, and Hester feels better.",
        ),
      ],
    },
    {
      id: "helping-too-much",
      strip: [
        "Wren tries to button a coat.",
        "Mabel buttons it for her.",
        "Wren frowns and folds her arms.",
      ],
      a: {
        villager: "wren",
        sees: "I wanted to do the buttons by myself.",
        thoughts: [
          T("frustrated", "I wanted to do it myself."),
          T("sad", "I was nearly able to."),
          T("lonely", "Nobody asked what I wanted."),
        ],
      },
      b: {
        villager: "mabel",
        sees: "I thought I was being helpful.",
        thoughts: [
          T("surprised", "Oh! Wren looks unhappy."),
          T("worried", "Did I do something unkind?"),
          T("happy", "I like helping my friends."),
        ],
      },
      responses: [
        R(
          "ask-first",
          "Ask before helping",
          "Next time Mabel asks. Wren says, “I’ll try!”",
        ),
        R(
          "undo",
          "Let Wren try again",
          "Wren does every button herself, beaming.",
        ),
        R("cheer", "Cheer Wren on", "Mabel cheers. Wren does the last button."),
      ],
    },
    {
      id: "late-for-play",
      strip: [
        "Friends meet to play at the fountain.",
        "Ferris arrives very late.",
        "Wren has waited a long time.",
      ],
      a: {
        villager: "wren",
        sees: "I waited and waited at the fountain.",
        thoughts: [
          T("frustrated", "I waited such a long time."),
          T("worried", "Was Ferris okay?"),
          T("lonely", "Waiting alone was not fun."),
        ],
      },
      b: {
        villager: "ferris",
        sees: "I stopped to help Mabel carry flour.",
        thoughts: [
          T("worried", "Is Wren cross with me?"),
          T("happy", "Helping Mabel felt nice."),
          T("sad", "I missed our playtime."),
        ],
      },
      responses: [
        R(
          "explain",
          "Explain what happened",
          "Wren understands. “That was kind of you.”",
        ),
        R(
          "sorry",
          "Say sorry for being late",
          "Wren nods. They start to play.",
        ),
        R(
          "plan",
          "Plan how to tell next time",
          "They agree to send a note next time.",
        ),
      ],
    },
    {
      id: "different-ideas",
      strip: [
        "Tobias and Mabel decorate the square.",
        "Tobias wants blue lanterns.",
        "Mabel wants rose lanterns.",
      ],
      a: {
        villager: "tobias",
        sees: "Blue lanterns look like the night sky.",
        thoughts: [
          T("excited", "Blue would look magical!"),
          T("frustrated", "Why doesn’t Mabel like blue?"),
          T("worried", "Will we ever decide?"),
        ],
      },
      b: {
        villager: "mabel",
        sees: "Rose lanterns feel warm and cosy.",
        thoughts: [
          T("happy", "Rose feels so warm."),
          T("frustrated", "We can’t seem to agree."),
          T("surprised", "Tobias likes blue so much!"),
        ],
      },
      responses: [
        R(
          "both",
          "Use both colours",
          "Blue and rose lanterns glow side by side.",
        ),
        R(
          "listen",
          "Listen to each other’s reasons",
          "Each explains, and they both understand.",
        ),
        R(
          "ask-others",
          "Ask the village to choose",
          "The village picks a mix. Everyone smiles.",
        ),
      ],
    },
    {
      id: "broken-promise",
      strip: [
        "Ferris promised to show Wren a bird nest.",
        "Ferris forgot and went fishing.",
        "Wren waits by the tree.",
      ],
      a: {
        villager: "wren",
        sees: "Ferris said we would see the nest today.",
        thoughts: [
          T("sad", "I was looking forward to it."),
          T("lonely", "I came, but nobody was here."),
          T("frustrated", "Ferris forgot our plan."),
        ],
      },
      b: {
        villager: "ferris",
        sees: "I remembered the nest when I saw Wren.",
        thoughts: [
          T("surprised", "Oh! Our plan was today!"),
          T("sad", "I didn’t mean to forget."),
          T("worried", "Will Wren still be my friend?"),
        ],
      },
      responses: [
        R(
          "sorry-plan",
          "Say sorry and make a new plan",
          "They visit the nest the very next morning.",
        ),
        R(
          "listen",
          "Listen to Wren",
          "Wren shares her feelings. Ferris understands.",
        ),
        R(
          "reminder",
          "Make a reminder together",
          "They tie a ribbon to remember plans.",
        ),
      ],
    },
  ],
};
