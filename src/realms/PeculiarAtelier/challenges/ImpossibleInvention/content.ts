import type { ContentPool } from "@core/realm/contentPicker";

// The Impossible Invention's playful prompts (design §6.13). The child may follow or ignore
// them; they get more open from tier 1 to 3. At least 6 per tier.

export interface InventionPrompt {
  id: string;
  text: string;
}

export const INVENTION_PROMPTS: ContentPool<InventionPrompt> = {
  1: [
    { id: "sky", text: "Make something that could cross the sky." },
    { id: "roll", text: "Make something that rolls along the floor." },
    { id: "glow", text: "Make something that glows in the dark." },
    { id: "bounce", text: "Make something that bounces like a ball." },
    { id: "friend", text: "Make something to carry a tiny friend." },
    { id: "zoom", text: "Make something that goes zoom!" },
  ],
  2: [
    { id: "moon", text: "Make something that could visit the moon." },
    { id: "rain", text: "Make a machine for a rainy day." },
    { id: "kitchen", text: "Make a helper for the kitchen." },
    { id: "race", text: "Make the speediest racing machine." },
    { id: "sleepy", text: "Make a machine for sleepy time." },
    { id: "garden", text: "Make a helper for the garden." },
  ],
  3: [
    { id: "anything", text: "Make anything you like." },
    { id: "silly", text: "Make the silliest machine ever." },
    { id: "unseen", text: "Make something nobody has ever seen." },
    { id: "dream", text: "Make a machine from a dream." },
    { id: "surprise", text: "Make a surprise for Barnaby." },
    { id: "own", text: "Make your very own idea." },
  ],
};
