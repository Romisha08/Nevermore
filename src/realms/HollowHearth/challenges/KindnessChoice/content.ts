import type { ContentPool } from "@core/realm/contentPicker";

import type { VillagerId } from "../../characters/cast";

// The Kindness Choice (design §6.18): a small village problem. The child taps each character to
// hear how they feel, then picks one kind response and watches what happens. Every response is
// kind and every outcome is gentle; there is no best choice and no unkind option. At tier 3 the
// first idea helps a little and a second kind way completes it. Unreviewed (REQ-R19).

export type KindWay = "listen" | "ask" | "share" | "help" | "invite" | "turns";

export interface Friend {
  villager: VillagerId;
  /** How they feel, in their own words. */
  line: string;
}

export interface Response {
  way: KindWay;
  text: string;
  outcome: string;
}

export interface KindnessProblem {
  id: string;
  description: string;
  friends: readonly Friend[];
  responses: readonly Response[];
  /** Tier 3: the first idea helps a little, and a second kind way completes it. */
  needsTwo?: boolean;
}

const F = (villager: VillagerId, line: string): Friend => ({ villager, line });
const R = (way: KindWay, text: string, outcome: string): Response => ({
  way,
  text,
  outcome,
});

export const KINDNESS_PROBLEMS: ContentPool<KindnessProblem> = {
  1: [
    {
      id: "bridge-lantern",
      description: "The lantern on the bridge went out. Dame Hester can’t see.",
      friends: [
        F("hester", "I can’t see the path across the bridge."),
        F("tobias", "My lantern pole is at home."),
      ],
      responses: [
        R(
          "help",
          "Light the way with a lantern",
          "A warm light shows the path. Hester crosses safely.",
        ),
        R(
          "ask",
          "Ask what Hester needs",
          "Hester asks for an arm to hold. Off they walk.",
        ),
        R(
          "listen",
          "Listen to Hester first",
          "Hester explains. Now everyone knows how to help.",
        ),
      ],
    },
    {
      id: "last-roll",
      description: "There is one warm roll left, and two neighbours want it.",
      friends: [
        F("ferris", "I’m really hungry after playing."),
        F("wren", "I love these rolls the most."),
      ],
      responses: [
        R(
          "share",
          "Share the roll in half",
          "Two halves, two smiles, one warm roll.",
        ),
        R(
          "turns",
          "Take turns, today and tomorrow",
          "Ferris has it today. Wren gets one tomorrow.",
        ),
        R(
          "ask",
          "Ask Mabel to bake more",
          "Mabel laughs and brings a fresh tray.",
        ),
      ],
    },
    {
      id: "shy-at-fountain",
      description: "A new child stands shyly by the fountain.",
      friends: [
        F("wren", "I don’t know anyone here yet."),
        F("ferris", "I want to say hello, but how?"),
      ],
      responses: [
        R(
          "invite",
          "Invite Wren to play",
          "Wren joins the game, smiling shyly.",
        ),
        R("ask", "Ask Wren’s name", "Wren says her name, and Ferris says his."),
        R(
          "share",
          "Share a game you like",
          "They float leaf boats on the fountain.",
        ),
      ],
    },
    {
      id: "kite-in-tree",
      description: "A kite is stuck high in a tree.",
      friends: [
        F("ferris", "My kite is stuck up there!"),
        F("tobias", "My lantern pole is very long."),
      ],
      responses: [
        R(
          "help",
          "Help get the kite down",
          "Tobias reaches up and frees the kite.",
        ),
        R(
          "listen",
          "Listen to how Ferris feels",
          "Ferris feels calmer once someone listens.",
        ),
        R("ask", "Ask a tall friend for help", "Tobias is happy to help."),
      ],
    },
    {
      id: "heavy-basket",
      description: "Mabel carries a basket of flour that is very heavy.",
      friends: [
        F("mabel", "Oof, this basket is so heavy today."),
        F("wren", "I’m small, but I’m strong."),
      ],
      responses: [
        R("help", "Carry it together", "Two pairs of hands make it light."),
        R(
          "ask",
          "Ask Mabel how to help",
          "Mabel says, “Hold this side, please!”",
        ),
        R(
          "share",
          "Share the load in two bags",
          "Each carries a bag to the bakery.",
        ),
      ],
    },
    {
      id: "dropped-books",
      description: "Dame Hester drops a pile of books in the lane.",
      friends: [
        F("hester", "Oh dear, my books are everywhere."),
        F("ferris", "I see one under the bench!"),
      ],
      responses: [
        R("help", "Help pick up the books", "Soon the pile is neat again."),
        R(
          "ask",
          "Ask if Hester is okay",
          "Hester smiles. “I’m fine, thank you.”",
        ),
        R(
          "listen",
          "Listen to Hester",
          "Hester says which book she loves most.",
        ),
      ],
    },
  ],
  2: [
    {
      id: "two-want-swing",
      description: "Three friends all want the one swing.",
      friends: [
        F("ferris", "I want to swing really high!"),
        F("wren", "I’ve been waiting quietly."),
        F("mabel", "I just want a little rest."),
      ],
      responses: [
        R(
          "turns",
          "Take turns on the swing",
          "Each has a turn, and everyone smiles.",
        ),
        R(
          "listen",
          "Listen to each friend",
          "Each one feels heard, and they plan together.",
        ),
        R(
          "invite",
          "Invite all to play a new game",
          "They play hide and seek instead.",
        ),
        R(
          "ask",
          "Ask who has waited longest",
          "Wren goes first. Ferris pushes.",
        ),
      ],
    },
    {
      id: "spilled-milk",
      description: "Milk spills across the bakery floor.",
      friends: [
        F("ferris", "I bumped the jug by accident."),
        F("mabel", "Oh! The floor is all wet."),
        F("wren", "I can get a cloth."),
      ],
      responses: [
        R(
          "help",
          "Help mop it up",
          "Three cloths, and the floor shines again.",
        ),
        R("listen", "Listen to Ferris", "Ferris says sorry, and feels better."),
        R(
          "ask",
          "Ask what to do first",
          "Mabel says, “Cloths, please!” Everyone helps.",
        ),
      ],
    },
    {
      id: "missing-cat",
      description: "Dame Hester’s cat has not come home.",
      friends: [
        F("hester", "My cat is usually home by now."),
        F("tobias", "I walk every street at night."),
        F("ferris", "I know lots of hiding spots!"),
      ],
      responses: [
        R(
          "help",
          "Help look for the cat",
          "They find the cat asleep in a flower box.",
        ),
        R(
          "listen",
          "Listen to Hester",
          "Hester feels calmer once she shares her worry.",
        ),
        R(
          "ask",
          "Ask where the cat likes to nap",
          "Hester remembers the bakery window. There it is!",
        ),
      ],
    },
    {
      id: "game-rules",
      description: "Friends disagree about the rules of a game.",
      friends: [
        F("ferris", "We always play it this way."),
        F("wren", "I learned it a different way."),
        F("mabel", "Maybe both ways are fun."),
      ],
      responses: [
        R(
          "listen",
          "Listen to both ways",
          "Each explains, and they mix the rules.",
        ),
        R(
          "turns",
          "Take turns with each way",
          "One game Ferris’s way, one game Wren’s.",
        ),
        R(
          "ask",
          "Ask everyone what they like",
          "They vote, and everyone feels part of it.",
        ),
      ],
    },
    {
      id: "rainy-picnic",
      description: "Rain starts to fall on the village picnic.",
      friends: [
        F("wren", "My sandwich is getting soggy."),
        F("mabel", "The bakery has room for everyone."),
        F("ferris", "I wanted to play outside."),
      ],
      responses: [
        R(
          "invite",
          "Invite everyone inside",
          "The picnic moves into the warm bakery.",
        ),
        R(
          "share",
          "Share umbrellas",
          "Everyone huddles under umbrellas, laughing.",
        ),
        R(
          "listen",
          "Listen to Ferris",
          "Ferris feels better, and plans a sunny day.",
        ),
      ],
    },
    {
      id: "broken-sign",
      description: "The notice board sign has fallen down.",
      friends: [
        F("tobias", "Nobody can read the news now."),
        F("hester", "I wanted to share the fair news."),
        F("ferris", "I can hold it while you fix it."),
      ],
      responses: [
        R("help", "Help fix the sign", "The sign stands tall again."),
        R(
          "ask",
          "Ask what news to write",
          "Hester writes the fair news in big letters.",
        ),
        R(
          "share",
          "Share the news by word",
          "Ferris tells every friend about the fair.",
        ),
      ],
    },
  ],
  3: [
    {
      id: "too-loud",
      description: "Ferris plays a drum, and Dame Hester can’t rest.",
      friends: [
        F("ferris", "I love making music!"),
        F("hester", "I’m tired, and I need a little quiet."),
      ],
      responses: [
        R(
          "listen",
          "Listen to both of them",
          "Each understands the other a little more.",
        ),
        R(
          "ask",
          "Ask where Ferris could play",
          "Ferris could play in the square instead.",
        ),
        R(
          "turns",
          "Take turns: rest time, music time",
          "Quiet now, music after Hester’s nap.",
        ),
        R(
          "invite",
          "Invite Hester to hear a soft song",
          "Ferris plays softly, and Hester hums along.",
        ),
      ],
      needsTwo: true,
    },
    {
      id: "forgotten-friend",
      description: "Two friends planned a game but forgot to tell Wren.",
      friends: [
        F("wren", "I didn’t know about the game."),
        F("ferris", "Oh! We forgot to tell Wren."),
      ],
      responses: [
        R(
          "listen",
          "Listen to how Wren feels",
          "Wren feels heard. Ferris understands.",
        ),
        R(
          "invite",
          "Invite Wren to join now",
          "Wren joins in, and the game is better.",
        ),
        R(
          "ask",
          "Ask Wren to choose the next game",
          "Wren picks, and everyone has fun.",
        ),
      ],
      needsTwo: true,
    },
    {
      id: "lantern-colours",
      description:
        "Tobias and Mabel can’t agree on lantern colours for the fair.",
      friends: [
        F("tobias", "Blue lanterns look like the night sky."),
        F("mabel", "Rose lanterns feel warm and cosy."),
      ],
      responses: [
        R("listen", "Listen to both reasons", "Each explains, and they smile."),
        R(
          "share",
          "Share the lanterns: some of each",
          "Blue and rose glow side by side.",
        ),
        R(
          "ask",
          "Ask the village to help choose",
          "The village chooses a lovely mix.",
        ),
      ],
      needsTwo: true,
    },
    {
      id: "new-shoes-mud",
      description: "Wren’s new boots are muddy after Ferris splashed a puddle.",
      friends: [
        F("wren", "My new boots are all muddy."),
        F("ferris", "I didn’t see Wren behind me."),
      ],
      responses: [
        R(
          "listen",
          "Listen to Wren",
          "Wren shares how she feels. Ferris nods.",
        ),
        R(
          "help",
          "Help clean the boots",
          "Together they scrub the boots clean.",
        ),
        R(
          "ask",
          "Ask how to make it better",
          "Wren asks for help cleaning. Ferris helps.",
        ),
      ],
      needsTwo: true,
    },
    {
      id: "shy-singer",
      description: "Wren wants to sing at the fair, but feels nervous.",
      friends: [
        F("wren", "I want to sing, but my tummy flutters."),
        F("mabel", "Wren’s voice is lovely."),
      ],
      responses: [
        R(
          "listen",
          "Listen to Wren’s worry",
          "Wren feels lighter after talking.",
        ),
        R(
          "help",
          "Practise the song together",
          "They practise twice, and Wren feels ready.",
        ),
        R(
          "invite",
          "Invite a friend to sing too",
          "Mabel sings beside Wren. Their song fills the square.",
        ),
      ],
      needsTwo: true,
    },
    {
      id: "cold-hands",
      description: "Dame Hester has cold hands, and the fire has gone out.",
      friends: [
        F("hester", "Brr, my hands are so cold."),
        F("tobias", "I can light a new fire."),
      ],
      responses: [
        R("help", "Help light the fire", "The fire crackles, warm and bright."),
        R("share", "Share a warm scarf", "Hester wraps up, cosy at once."),
        R(
          "invite",
          "Invite Hester to the warm bakery",
          "Hester warms her hands by Mabel’s oven.",
        ),
      ],
      needsTwo: true,
    },
  ],
};
